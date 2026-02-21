const pool = require('../config/database');

// Admin dashboard: return counts for key entities
exports.dashboard = async(req, res) => {
    try {
        const connection = await pool.getConnection();
        try {
            const queries = {
                users: 'SELECT COUNT(*) AS count FROM users',
                courses: 'SELECT COUNT(*) AS count FROM courses',
                enrollments: 'SELECT COUNT(*) AS count FROM enrollments',
                videos: 'SELECT COUNT(*) AS count FROM videos',
                notes: 'SELECT COUNT(*) AS count FROM notes',
                sliders: 'SELECT COUNT(*) AS count FROM sliders',
            };

            const results = {};
            for (const key of Object.keys(queries)) {
                const [rows] = await connection.execute(queries[key]);
                results[key] = rows[0].count || 0;
            }

            return res.status(200).json({
                success: true,
                data: results,
            });
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Admin dashboard error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Get all payments with user and course details
exports.getAllPayments = async(req, res) => {
    try {
        const connection = await pool.getConnection();
        try {
            const query = `
                SELECT p.id, p.user_id, u.name, u.email, p.course_id, c.title AS course_title,
                       p.amount, p.payment_status, p.payment_method,
                       p.created_at, p.updated_at
                FROM payments p
                JOIN users u ON p.user_id = u.id
                JOIN courses c ON p.course_id = c.id
                ORDER BY p.created_at DESC
            `;

            const [payments] = await connection.execute(query);

            return res.status(200).json({
                success: true,
                count: payments.length,
                data: payments,
            });
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Get all payments error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = exports;