const express = require('express');
const router = express.Router();
const CourseController = require('../controllers/CourseController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { uploadThumbnail } = require('../config/multer');
const {
    handleValidationErrors,
    validateCreateCourse,
    validateUpdateCourse,
} = require('../middleware/validation');

// Get carousel courses
router.get('/carousel', CourseController.getCarouselCourses);

// Get top courses
router.get('/top', CourseController.getTopCourses);

// Get all courses
router.get('/', CourseController.getAllCourses);

// Get single course details
router.get('/:id', CourseController.getCourseDetails);

// Create course (Admin only)
router.post(
    '/',
    verifyToken,
    isAdmin,
    uploadThumbnail.single('thumbnail'),
    validateCreateCourse,
    handleValidationErrors,
    CourseController.createCourse
);

// Update course (Admin only)
router.put(
    '/:id',
    verifyToken,
    isAdmin,
    uploadThumbnail.single('thumbnail'),
    validateUpdateCourse,
    handleValidationErrors,
    CourseController.updateCourse
);

// Delete course (Admin only)
router.delete('/:id', verifyToken, isAdmin, CourseController.deleteCourse);

// Get enrolled students (Admin only)
router.get('/:id/students', verifyToken, isAdmin, CourseController.getEnrolledStudents);

module.exports = router;