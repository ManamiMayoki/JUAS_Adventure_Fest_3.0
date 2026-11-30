const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const { registrationLimiter } = require('../middleware/rateLimiter');
const { validate, registrationSchema } = require('../middleware/validationMiddleware');

// Public Open Registration
router.post(
  '/',
  registrationLimiter,
  validate(registrationSchema),
  registrationController.createRegistration
);

// Participant lookup by Registration ID, Email, or Transaction ID
router.get('/lookup', registrationController.lookupRegistration);

// Public list of registrations
router.get('/', registrationController.getAllRegistrations);

// Open payment confirmation trigger (sends confirmation email)
router.patch('/:id/confirm-payment', registrationController.confirmPayment);

// Admin / Internal Google Sheets Dual-Sync & Backfill
router.post('/sync-sheets', registrationController.syncSheets);

module.exports = router;
