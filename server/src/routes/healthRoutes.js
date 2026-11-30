const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { getClient } = require('../config/redis');
const { isSheetsConfigured } = require('../services/googleSheetService');

router.get('/', async (req, res) => {
  const mongoReady = mongoose.connection.readyState === 1;
  const sheetsConfigured = Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL || isSheetsConfigured());
  const redis = getClient();
  const redisStatus = redis?.status === 'ready' ? 'connected' : (redis?.isReady ? 'in-memory-fallback' : 'disconnected');

  res.status(200).json({
    status: 'ok',
    mongoReady,
    sheetsConfigured,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      mongodb: mongoReady ? 'connected' : 'disconnected',
      sheets: sheetsConfigured ? 'configured' : 'not_configured',
      cache: redisStatus,
    },
    system: {
      memoryUsageMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
      nodeVersion: process.version,
    },
  });
});

module.exports = router;
