const EnrollmentModel = require('../models/EnrollmentModel');
const CourseModel = require('../models/CourseModel');

// Enroll in course
exports.enrollCourse = async(req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id;
        const { payment_status } = req.body;

        // Check if course exists
        const course = await CourseModel.getByIdSimple(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        // Check if already enrolled
        const isEnrolled = await EnrollmentModel.isEnrolled(userId, courseId);
        if (isEnrolled) {
            // Allow free→paid upgrade
            if (!course.isFree && !isEnrolled.is_paid && payment_status) {
                console.log('Upgrading free enrollment to paid:', { userId, courseId });
                await EnrollmentModel.updateToPaid(userId, courseId);
                return res.status(200).json({
                    success: true,
                    message: 'Upgraded to paid enrollment',
                    data: {
                        enrollment_id: isEnrolled.id,
                        course_id: courseId,
                        upgraded: true,
                    },
                });
            }
            return res.status(400).json({
                success: false,
                message: 'Already enrolled in this course',
            });
        }

        // Check payment status for paid courses
        if (!course.isFree && !payment_status) {
            return res.status(400).json({
                success: false,
                message: 'Payment is required for this course',
            });
        }

        // Enroll student
        const enrollmentId = await EnrollmentModel.create(
            userId,
            courseId,
            course.isFree ? true : payment_status
        );

        // Increase enrollment count
        await CourseModel.increaseEnrollCount(courseId);

        return res.status(201).json({
            success: true,
            message: 'Enrolled successfully',
            data: {
                enrollment_id: enrollmentId,
                course_id: courseId,
            },
        });
    } catch (error) {
        console.error('Enroll course error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get student's enrolled courses
exports.getStudentCourses = async(req, res) => {
    try {
        const userId = req.user.id;
        const courses = await EnrollmentModel.getStudentCourses(userId);

        return res.status(200).json({
            success: true,
            message: 'Student courses retrieved successfully',
            data: courses,
        });
    } catch (error) {
        console.error('Get student courses error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Mark course as completed
exports.markCourseCompleted = async(req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id;

        // Check if enrolled
        const enrollment = await EnrollmentModel.getEnrollment(userId, courseId);
        if (!enrollment) {
            return res.status(400).json({
                success: false,
                message: 'Not enrolled in this course',
            });
        }

        // Mark as completed
        await EnrollmentModel.markCompleted(userId, courseId);

        return res.status(200).json({
            success: true,
            message: 'Course marked as completed',
        });
    } catch (error) {
        console.error('Mark course completed error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get enrollment status
exports.getEnrollmentStatus = async(req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id;

        const enrollment = await EnrollmentModel.getEnrollment(userId, courseId);
        if (!enrollment) {
            return res.status(200).json({
                success: true,
                data: {
                    enrolled: false,
                },
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                enrolled: true,
                completed: enrollment.completed,
                payment_status: enrollment.payment_status,
                enrolled_at: enrollment.enrolled_at,
            },
        });
    } catch (error) {
        console.error('Get enrollment status error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};