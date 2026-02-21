const VideoModel = require('../models/VideoModel');
const CourseModel = require('../models/CourseModel');
const fs = require('fs');
const path = require('path');

// Upload video
exports.uploadVideo = async(req, res) => {
    try {
        const { courseId } = req.params;
        const { title, description } = req.body;

        console.log('🎥 Video upload initiated:', { courseId, title, file: req.file && req.file.filename });

        // Check if course exists
        const course = await CourseModel.getByIdSimple(courseId);
        if (!course) {
            console.log('❌ Course not found:', courseId);
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        // Authorization: isAdmin middleware already verified user is admin
        console.log('✅ Admin authorized:', req.user && req.user.id);

        if (!req.file) {
            console.log('❌ No file received in request');
            return res.status(400).json({
                success: false,
                message: 'Video file is required',
            });
        }

        // Build the public URL/path for saved video
        const videoUrl = `/uploads/videos/${req.file.filename}`;
        console.log('📝 Video URL created:', videoUrl);
        console.log('📦 File saved at:', req.file.path);

        const videoId = await VideoModel.create(courseId, title, description || '', videoUrl);

        console.log('✅ Video saved to database with ID:', videoId);

        return res.status(201).json({
            success: true,
            message: 'Video uploaded successfully',
            data: {
                id: videoId,
                title,
                description,
                video_url: videoUrl,
                file_path: req.file.path,
            },
        });
    } catch (error) {
        console.error('❌ Upload video error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get course videos
exports.getCourseVideos = async(req, res) => {
    try {
        const { courseId } = req.params;

        console.log('🎬 Fetching videos for course:', courseId);

        // Check if course exists
        const course = await CourseModel.getByIdSimple(courseId);
        if (!course) {
            console.log('❌ Course not found:', courseId);
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        const videos = await VideoModel.getVideoByCourse(courseId);
        console.log('✅ Videos fetched:', videos.length, 'videos');
        videos.forEach((v) => console.log('  - Video:', v.title, 'URL:', v.video_url));

        return res.status(200).json({
            success: true,
            message: 'Videos retrieved successfully',
            data: videos,
        });
    } catch (error) {
        console.error('❌ Get course videos error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Update video
exports.updateVideo = async(req, res) => {
    try {
        const { videoId } = req.params;
        const { title, description, duration } = req.body;

        console.log('📝 Update video request - videoId:', videoId, 'user:', req.user && req.user.id, 'body:', { title, description, duration });

        // Check if video exists
        const video = await VideoModel.getById(videoId);
        if (!video) {
            console.log('❌ Video not found:', videoId);
            return res.status(404).json({
                success: false,
                message: 'Video not found',
            });
        }

        console.log('🎥 Video found:', video.title, 'course_id:', video.course_id);

        // Authorization: isAdmin middleware already verified user is admin
        console.log('✅ Admin authorized for video update:', req.user && req.user.id);

        await VideoModel.update(
            videoId,
            title || video.title,
            description !== undefined ? description : video.description,
            duration || video.duration
        );

        console.log('✅ Video updated successfully:', videoId);

        return res.status(200).json({
            success: true,
            message: 'Video updated successfully',
        });
    } catch (error) {
        console.error('❌ Update video error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Delete video
exports.deleteVideo = async(req, res) => {
    try {
        const { videoId } = req.params;
        console.log('🗑️ Delete video request - videoId:', videoId, 'user:', req.user && req.user.id);

        // Check if video exists
        const video = await VideoModel.getById(videoId);
        if (!video) {
            console.log('❌ Video not found:', videoId);
            return res.status(404).json({
                success: false,
                message: 'Video not found',
            });
        }

        console.log('📹 Video found:', video.title, 'course_id:', video.course_id);

        // Authorization: isAdmin middleware already verified user is admin
        console.log('✅ Admin authorized for video delete:', req.user && req.user.id);

        // Delete file
        const filePath = path.join(__dirname, '..', video.video_url);
        console.log('🗑️ Attempting to delete file at:', filePath);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log('✅ File deleted:', filePath);
        } else {
            console.log('⚠️ File not found at:', filePath);
        }

        await VideoModel.delete(videoId);
        console.log('✅ Video deleted from database:', videoId);

        return res.status(200).json({
            success: true,
            message: 'Video deleted successfully',
        });
    } catch (error) {
        console.error('❌ Delete video error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};