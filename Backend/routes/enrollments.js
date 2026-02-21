const express = require('express');
const router = express.Router();
const EnrollmentController = require('../controllers/EnrollmentController');
const { verifyToken, isStudent } = require('../middleware/auth');
const {
    handleValidationErrors,
    validateEnroll,
} = require('../middleware/validation');

// Enroll in course
router.post(
    '/:courseId',
    verifyToken,
    isStudent,
    validateEnroll,
    handleValidationErrors,
    EnrollmentController.enrollCourse
);

// Get student's enrolled courses
router.get('/my-courses', verifyToken, isStudent, EnrollmentController.getStudentCourses);

// Get enrollment status
router.get('/:courseId/status', verifyToken, isStudent, EnrollmentController.getEnrollmentStatus);

// Mark course as completed
router.put(
    '/:courseId/complete',
    verifyToken,
    isStudent,
    EnrollmentController.markCourseCompleted
);

module.exports = router;