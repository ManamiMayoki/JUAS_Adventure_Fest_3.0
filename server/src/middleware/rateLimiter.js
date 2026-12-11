const rateLimit = require('express-rate-limit');
const config = require('../config/env');

// Standard API rate limiter
const apiLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'High traffic alert: Too many requests from this IP. Please wait a few moments.',
  },
});

// Stricter limiter for registration & payment submission (max 10 attempts per 15 min per IP)
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Max 10 attempts per IP per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Registration rate limit exceeded (max 10 attempts per 15 minutes). Please wait and try again.',
  },
});

// Auth login attempts limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

// Stricter limiter for pass lookup to prevent automated enumeration
const lookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many pass lookup requests. Please wait 15 minutes and try again.',
  },
});

module.exports = {
  apiLimiter,
  registrationLimiter,
  authLimiter,
  lookupLimiter,
};
