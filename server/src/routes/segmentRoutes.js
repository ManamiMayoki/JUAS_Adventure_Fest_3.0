const express = require('express');
const router = express.Router();
const segmentController = require('../controllers/segmentController');
const { requireAdminAccess } = require('../middleware/authMiddleware');

router.get('/', segmentController.getAllSegments);
router.get('/:id', segmentController.getSegmentById);
router.post('/', requireAdminAccess, segmentController.createSegment);
router.put('/:id', requireAdminAccess, segmentController.updateSegment);

module.exports = router;
