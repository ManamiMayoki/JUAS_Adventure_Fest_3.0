const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/env');
const AuditLog = require('../models/AuditLog');

const signToken = (id, role) => {
  return jwt.sign({ id, role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id, user.role);

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
  };

  res.cookie('token', token, cookieOptions);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      university: user.university,
      avatarClass: user.avatarClass,
    },
  });
};

exports.login = async (req, res, next) => {
  try {
    if (!config.jwtSecret) {
      return res.status(503).json({
        success: false,
        message: 'Authentication service is not configured.',
      });
    }

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Access restricted to authorized personnel.',
      });
    }

    // Record login audit log
    await AuditLog.create({
      action: 'ORGANIZER_LOGIN',
      targetId: user._id.toString(),
      performerEmail: user.email,
      performerRole: user.role,
      details: `Organizer logged in from IP ${req.ip || 'unknown'}`,
    });

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};
