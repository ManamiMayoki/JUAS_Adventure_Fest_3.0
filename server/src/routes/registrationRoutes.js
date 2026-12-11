const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const { registrationLimiter, lookupLimiter } = require('../middleware/rateLimiter');
const { requireAdminAccess } = require('../middleware/authMiddleware');
const { validate, registrationSchema } = require('../middleware/validationMiddleware');

// Public Open Registration
router.post(
  '/',
  registrationLimiter,
  validate(registrationSchema),
  registrationController.createRegistration
);

// Rate-limited participant pass lookup (returns sanitized pass fields only)
router.get('/lookup', lookupLimiter, registrationController.lookupRegistration);

// Restricted Admin / Organizer endpoints
router.get('/', requireAdminAccess, registrationController.getAllRegistrations);
router.patch('/:id/confirm-payment', requireAdminAccess, registrationController.confirmPayment);
router.post('/sync-sheets', requireAdminAccess, registrationController.syncSheets);

module.exports = router;
