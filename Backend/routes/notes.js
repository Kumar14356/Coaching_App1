const express = require('express');
const router = express.Router();
const NotesController = require('../controllers/NotesController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { uploadNotes } = require('../config/multer');
const {
    handleValidationErrors,
    validateUploadNotes,
} = require('../middleware/validation');

// Delete notes (creator or admin) - MUST come before GET /:courseId
router.delete('/:notesId', verifyToken, NotesController.deleteNotes);

// Update notes (creator or admin) - JSON body, no file validation on PUT for title-only updates
router.put(
    '/edit/:notesId',
    verifyToken,
    NotesController.updateNotes
);

// Upload notes (Admin only)
router.post(
    '/:courseId',
    verifyToken,
    isAdmin,
    uploadNotes.single('file'),
    validateUploadNotes,
    handleValidationErrors,
    NotesController.uploadNotes
);

// Get course notes - MUST come last
router.get('/:courseId', NotesController.getCourseNotes);

module.exports = router;