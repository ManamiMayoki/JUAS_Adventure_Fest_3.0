const express = require('express');
const router = express.Router();
const segmentController = require('../controllers/segmentController');

router.get('/', segmentController.getAllSegments);
router.get('/:id', segmentController.getSegmentById);
router.post('/', segmentController.createSegment);
router.put('/:id', segmentController.updateSegment);

module.exports = router;
