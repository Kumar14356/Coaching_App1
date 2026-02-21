const UserModel = require('../models/UserModel');

// Get top students (leaderboard)
exports.getTopStudents = async(req, res) => {
    try {
        const limit = req.query.limit || 5;
        const students = await UserModel.getTopStudents(parseInt(limit));

        // Format response
        const formattedStudents = students.map((student) => ({
            id: student.id,
            name: student.name,
            profile_image: student.profile_image,
            completed_courses_count: student.completed_courses_count || 0,
        }));

        return res.status(200).json({
            success: true,
            message: 'Top students retrieved successfully',
            data: formattedStudents,
        });
    } catch (error) {
        console.error('Get top students error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};