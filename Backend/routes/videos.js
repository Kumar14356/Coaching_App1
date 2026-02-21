const express = require('express');
const router = express.Router();
const VideoController = require('../controllers/VideoController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { uploadVideo } = require('../config/multer');
const {
    handleValidationErrors,
    validateUploadVideo,
} = require('../middleware/validation');

// Delete video (Admin only) - MUST come before GET /:courseId
router.delete('/:videoId', verifyToken, isAdmin, VideoController.deleteVideo);

// Update video (Admin only) - JSON body, no file upload
router.put(
    '/edit/:videoId',
    verifyToken,
    isAdmin,
    VideoController.updateVideo
);

// Upload video (Admin only)
router.post(
    '/:courseId',
    verifyToken,
    isAdmin,
    uploadVideo.single('video'),
    validateUploadVideo,
    handleValidationErrors,
    VideoController.uploadVideo
);

// Get course videos - MUST come last
router.get('/:courseId', VideoController.getCourseVideos);

module.exports = router;