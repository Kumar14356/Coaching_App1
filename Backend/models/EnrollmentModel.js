const pool = require('../config/database');

class EnrollmentModel {
    // Enroll student in course
    static async create(userId, courseId, paymentStatus) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `INSERT INTO enrollments (user_id, course_id, payment_status) 
         VALUES (?, ?, ?)`, [userId, courseId, paymentStatus || true]
            );
            return result.insertId;
        } finally {
            connection.release();
        }
    }

    // Check if student already enrolled (returns full enrollment record)
    static async isEnrolled(userId, courseId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT id, payment_status as is_paid FROM enrollments WHERE user_id = ? AND course_id = ?', [userId, courseId]
            );
            return rows[0] || null;
        } finally {
            connection.release();
        }
    }

    // Get student's enrolled courses
    static async getStudentCourses(userId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT 
          c.id,
          c.title,
          c.description,
          c.thumbnail,
          c.rating,
          c.price,
          c.isFree,
          e.completed,
          e.enrolled_at,
          COUNT(v.id) as total_videos,
          COUNT(DISTINCT n.id) as total_notes
        FROM courses c
        JOIN enrollments e ON c.id = e.course_id
        LEFT JOIN videos v ON c.id = v.course_id
        LEFT JOIN notes n ON c.id = n.course_id
        WHERE e.user_id = ?
        GROUP BY c.id
        ORDER BY e.enrolled_at DESC`, [userId]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Mark course as completed
    static async markCompleted(userId, courseId) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE enrollments 
         SET completed = 1, completed_at = CURRENT_TIMESTAMP 
         WHERE user_id = ? AND course_id = ?`, [userId, courseId]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Get enrollment by user and course
    static async getEnrollment(userId, courseId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?', [userId, courseId]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }

    // Get completed courses count for a student
    static async getCompletedCoursesCount(userId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT COUNT(*) as count FROM enrollments WHERE user_id = ? AND completed = 1', [userId]
            );
            return rows[0].count;
        } finally {
            connection.release();
        }
    }

    // Update enrollment to mark as paid (upgrade from free)
    static async updateToPaid(userId, courseId) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE enrollments 
                 SET payment_status = 1
                 WHERE user_id = ? AND course_id = ?`, [userId, courseId]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Get enrollment statistics
    static async getEnrollmentStats(courseId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT 
          COUNT(*) as total_enrollments,
          SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed_count,
          SUM(CASE WHEN payment_status = 1 THEN 1 ELSE 0 END) as paid_count
        FROM enrollments 
        WHERE course_id = ?`, [courseId]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }
}

module.exports = EnrollmentModel;