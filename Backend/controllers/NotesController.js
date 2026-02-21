const NotesModel = require('../models/NotesModel');
const CourseModel = require('../models/CourseModel');
const fs = require('fs');
const path = require('path');

// Upload notes
exports.uploadNotes = async(req, res) => {
    try {
        const { courseId } = req.params;
        const { title } = req.body;

        console.log('📚 Notes upload initiated:', { courseId, title, file: req.file && req.file.filename });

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
                message: 'PDF file is required',
            });
        }

        const fileUrl = `/uploads/notes/${req.file.filename}`;
        console.log('📝 Notes URL created:', fileUrl);
        console.log('📦 File saved at:', req.file.path);

        const notesId = await NotesModel.create(courseId, title, fileUrl);

        console.log('✅ Notes saved to database with ID:', notesId);

        return res.status(201).json({
            success: true,
            message: 'Notes uploaded successfully',
            data: {
                id: notesId,
                title,
                file_url: fileUrl,
                file_path: req.file.path,
            },
        });
    } catch (error) {
        console.error('❌ Upload notes error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get course notes
exports.getCourseNotes = async(req, res) => {
    try {
        const { courseId } = req.params;

        console.log('📚 Fetching notes for course:', courseId);

        // Check if course exists
        const course = await CourseModel.getByIdSimple(courseId);
        if (!course) {
            console.log('❌ Course not found:', courseId);
            return res.status(404).json({
                success: false,
                message: 'Course not found',
            });
        }

        const notes = await NotesModel.getNotesByCourse(courseId);
        console.log('✅ Notes fetched:', notes.length, 'notes');
        notes.forEach(n => console.log('  - Notes:', n.title, 'URL:', n.file_url));

        return res.status(200).json({
            success: true,
            message: 'Notes retrieved successfully',
            data: notes,
        });
    } catch (error) {
        console.error('❌ Get course notes error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Update notes
exports.updateNotes = async(req, res) => {
    try {
        const { notesId } = req.params;
        const { title } = req.body;

        console.log('📝 Update notes request - notesId:', notesId, 'user:', req.user && req.user.id, 'title:', title);

        // Check if notes exist
        const notes = await NotesModel.getById(notesId);
        if (!notes) {
            console.log('❌ Notes not found:', notesId);
            return res.status(404).json({
                success: false,
                message: 'Notes not found',
            });
        }

        console.log('📄 Notes found:', notes.title, 'course_id:', notes.course_id);

        // Authorization: allow course creator or admin
        const course = await CourseModel.getByIdSimple(notes.course_id);
        const userId = String(req.user && req.user.id);
        const creatorId = String(course.created_by);
        if (creatorId !== userId && req.user.role !== 'admin') {
            console.log('❌ Not authorized to update - creator:', creatorId, 'user:', userId, 'role:', req.user.role);
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update these notes',
            });
        }

        // Perform update (title only for now)
        if (title !== undefined) {
            const updated = await NotesModel.update(notesId, title);
            if (!updated) {
                console.log('❌ Failed to update notes in DB:', notesId);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to update notes',
                });
            }
        }

        console.log('✅ Notes updated successfully:', notesId);

        return res.status(200).json({
            success: true,
            message: 'Notes updated successfully',
        });
    } catch (error) {
        console.error('❌ Update notes error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Delete notes
exports.deleteNotes = async(req, res) => {
    try {
        const { notesId } = req.params;
        console.log('🗑️ Delete notes request - notesId:', notesId, 'user:', req.user && req.user.id);

        // Check if notes exist
        const notes = await NotesModel.getById(notesId);
        if (!notes) {
            console.log('❌ Notes not found:', notesId);
            return res.status(404).json({
                success: false,
                message: 'Notes not found',
            });
        }

        console.log('📄 Notes found:', notes.title, 'course_id:', notes.course_id);

        // Check if user is authorized (creator or admin)
        const course = await CourseModel.getByIdSimple(notes.course_id);
        const userIdDel = String(req.user && req.user.id);
        const creatorIdDel = String(course.created_by);
        if (creatorIdDel !== userIdDel && req.user.role !== 'admin') {
            console.log('❌ Not authorized - creator:', creatorIdDel, 'user:', userIdDel, 'role:', req.user.role);
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete these notes',
            });
        }

        // Delete file
        const filePath = path.join(__dirname, '..', notes.file_url);
        console.log('🗑️ Attempting to delete file at:', filePath);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log('✅ File deleted:', filePath);
        } else {
            console.log('⚠️ File not found at:', filePath);
        }

        await NotesModel.delete(notesId);
        console.log('✅ Notes deleted from database:', notesId);

        return res.status(200).json({
            success: true,
            message: 'Notes deleted successfully',
        });
    } catch (error) {
        console.error('❌ Delete notes error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};