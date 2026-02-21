const CourseModel = require('../models/CourseModel');
const VideoModel = require('../models/VideoModel');
const NotesModel = require('../models/NotesModel');
const { generatePlaceholderThumbnail, getThumbnailUrl } = require('../utils/thumbnailHelper');
const fs = require('fs');
const path = require('path');

// Get carousel courses
exports.getCarouselCourses = async(req, res) => {
    try {
        const courses = await CourseModel.getCarouselCourses(5);
        // Add placeholder thumbnails if not provided
        const coursesWithThumbnails = courses.map(course => ({
            ...course,
            thumbnail: getThumbnailUrl(course.thumbnail, course.title),
        }));
        return res.status(200).json({
            success: true,
            message: 'Carousel courses retrieved successfully',
            data: coursesWithThumbnails,
        });
    } catch (error) {
        console.error('Get carousel courses error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get top courses
exports.getTopCourses = async(req, res) => {
    try {
        const limit = req.query.limit || 5;
        const courses = await CourseModel.getTopCourses(parseInt(limit));
        // Add placeholder thumbnails if not provided
        const coursesWithThumbnails = courses.map(course => ({
            ...course,
            thumbnail: getThumbnailUrl(course.thumbnail, course.title),
        }));
        return res.status(200).json({
            success: true,
            message: 'Top courses retrieved successfully',
            data: coursesWithThumbnails,
        });
    } catch (error) {
        console.error('Get top courses error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get all courses
exports.getAllCourses = async(req, res) => {
    try {
        const courses = await CourseModel.getAll();
        // Add placeholder thumbnails if not provided
        const coursesWithThumbnails = courses.map(course => ({
            ...course,
            thumbnail: getThumbnailUrl(course.thumbnail, course.title),
        }));
        return res.status(200).json({
            success: true,
            message: 'All courses retrieved successfully',
            data: coursesWithThumbnails,
        });
    } catch (error) {
        console.error('Get all courses error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get single course details
exports.getCourseDetails = async(req, res) => {
    try {
        const { id } = req.params;
        const course = await CourseModel.getById(id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        // Add placeholder thumbnail if not provided
        course.thumbnail = getThumbnailUrl(course.thumbnail, course.title);

        return res.status(200).json({
            success: true,
            message: 'Course details retrieved successfully',
            data: course,
        });
    } catch (error) {
        console.error('Get course details error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Create course (Admin only)
exports.createCourse = async(req, res) => {
    try {
        const { title, description, price, isFree } = req.body;
        const userId = req.user.id;

        let thumbnailUrl = null;
        if (req.file) {
            thumbnailUrl = `/uploads/thumbnails/${req.file.filename}`;
        } else {
            // Generate placeholder thumbnail if no file uploaded
            thumbnailUrl = generatePlaceholderThumbnail(title);
        }

        const courseId = await CourseModel.create(
            title,
            description,
            price || 0,
            isFree,
            thumbnailUrl,
            userId
        );

        return res.status(201).json({
            success: true,
            message: 'Course created successfully',
            data: {
                id: courseId,
                title,
                description,
                price,
                isFree,
                thumbnail: thumbnailUrl,
                created_by: userId,
            },
        });
    } catch (error) {
        console.error('Create course error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Update course (Admin only)
exports.updateCourse = async(req, res) => {
    try {
        const { id } = req.params;
        const { title, description, price, isFree } = req.body;

        // Check if course exists
        const course = await CourseModel.getByIdSimple(id);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        let thumbnailUrl = course.thumbnail;
        if (req.file) {
            // Delete old thumbnail
            if (course.thumbnail) {
                const oldPath = path.join(__dirname, '..', course.thumbnail);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            thumbnailUrl = `/uploads/thumbnails/${req.file.filename}`;
        }

        await CourseModel.update(
            id,
            title || course.title,
            description || course.description,
            price !== undefined ? price : course.price,
            isFree !== undefined ? isFree : course.isFree,
            thumbnailUrl
        );

        return res.status(200).json({
            success: true,
            message: 'Course updated successfully',
            data: {
                id,
                title: title || course.title,
                description: description || course.description,
                price: price !== undefined ? price : course.price,
                isFree: isFree !== undefined ? isFree : course.isFree,
                thumbnail: thumbnailUrl,
            },
        });
    } catch (error) {
        console.error('Update course error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Delete course (Admin only)
exports.deleteCourse = async(req, res) => {
    try {
        const { id } = req.params;

        // Check if course exists
        const course = await CourseModel.getByIdSimple(id);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        // Delete thumbnail
        if (course.thumbnail) {
            const filePath = path.join(__dirname, '..', course.thumbnail);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        await CourseModel.delete(id);

        return res.status(200).json({
            success: true,
            message: 'Course deleted successfully',
        });
    } catch (error) {
        console.error('Delete course error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get enrolled students
exports.getEnrolledStudents = async(req, res) => {
    try {
        const { id } = req.params;

        // Check if course exists
        const course = await CourseModel.getByIdSimple(id);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        const students = await CourseModel.getEnrolledStudents(id);

        return res.status(200).json({
            success: true,
            message: 'Enrolled students retrieved successfully',
            data: students,
        });
    } catch (error) {
        console.error('Get enrolled students error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};