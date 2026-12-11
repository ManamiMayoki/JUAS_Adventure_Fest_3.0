const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');

const constantTimeEqual = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const extractToken = (req) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  return null;
};

const protect = async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied: Authentication token required.',
    });
  }

  if (!config.jwtSecret) {
    return res.status(503).json({
      success: false,
      message: 'Authentication service is not configured on this server.',
    });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token. Please log in again.',
    });
  }
};

/**
 * Protect sensitive admin/organizer endpoints via either:
 * 1) X-Admin-Key header matching ADMIN_API_KEY (constant-time)
 * 2) Verified Organizer / Super Admin JWT token
 * Always fails closed when unconfigured or invalid.
 */
const requireAdminAccess = async (req, res, next) => {
  const providedKey = typeof req.headers['x-admin-key'] === 'string'
    ? req.headers['x-admin-key'].trim()
    : '';

  if (config.adminApiKey && providedKey && constantTimeEqual(providedKey, config.adminApiKey)) {
    req.adminAuthorized = true;
    return next();
  }

  const token = extractToken(req);
  if (token && config.jwtSecret) {
    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      const user = await User.findById(decoded.id).select('-password');
      if (user && ['super_admin', 'organizer'].includes(user.role)) {
        req.user = user;
        req.adminAuthorized = true;
        return next();
      }
    } catch (err) {
      // Fall through to 401 below
    }
  }

  return res.status(401).json({
    success: false,
    message: 'Unauthorized: Valid organizer credentials or admin key required.',
  });
};

module.exports = { protect, requireAdminAccess };
