const pool = require('../config/database');

class CourseModel {
    // Create new course
    static async create(title, description, price, isFree, thumbnail, createdBy) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `INSERT INTO courses (title, description, price, isFree, thumbnail, created_by) 
         VALUES (?, ?, ?, ?, ?, ?)`, [title, description, price, isFree, thumbnail, createdBy]
            );
            return result.insertId;
        } finally {
            connection.release();
        }
    }

    // Get course by ID with videos and notes
    static async getById(id) {
        const connection = await pool.getConnection();
        try {
            const [course] = await connection.execute(
                `SELECT c.*, u.name as created_by_name 
         FROM courses c
         LEFT JOIN users u ON c.created_by = u.id
         WHERE c.id = ?`, [id]
            );

            if (course.length === 0) return null;

            const courseData = course[0];

            // Get videos
            const [videos] = await connection.execute(
                'SELECT id, title, description, video_url, duration FROM videos WHERE course_id = ? ORDER BY id', [id]
            );

            // Get notes
            const [notes] = await connection.execute(
                'SELECT id, title, file_url FROM notes WHERE course_id = ? ORDER BY id', [id]
            );

            // Get enrollment count
            const [enrollments] = await connection.execute(
                'SELECT COUNT(*) as count FROM enrollments WHERE course_id = ?', [id]
            );

            courseData.videos = videos;
            courseData.notes = notes;
            courseData.enroll_count = enrollments[0].count;

            return courseData;
        } finally {
            connection.release();
        }
    }

    // Get all courses
    static async getAll() {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT id, title, description, price, isFree, thumbnail, rating, enroll_count, created_at
         FROM courses
         ORDER BY created_at DESC`
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Get carousel courses (top 5 by rating or enroll_count)
    static async getCarouselCourses(limit = 5) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT id, title, description, thumbnail, rating, enroll_count, price, isFree
         FROM courses
         ORDER BY enroll_count DESC, rating DESC
         LIMIT ?`, [limit]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Get top courses
    static async getTopCourses(limit = 5) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT id, title, thumbnail, rating, price, isFree, enroll_count
         FROM courses
         ORDER BY enroll_count DESC
         LIMIT ?`, [limit]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Update course
    static async update(id, title, description, price, isFree, thumbnail) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE courses 
         SET title = ?, description = ?, price = ?, isFree = ?, thumbnail = ? 
         WHERE id = ?`, [title, description, price, isFree, thumbnail, id]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Delete course
    static async delete(id) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                'DELETE FROM courses WHERE id = ?', [id]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Increase enroll count
    static async increaseEnrollCount(id) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                'UPDATE courses SET enroll_count = enroll_count + 1 WHERE id = ?', [id]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Get course by ID simple (without videos/notes)
    static async getByIdSimple(id) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM courses WHERE id = ?', [id]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }

    // Get enrolled students for a course
    static async getEnrolledStudents(courseId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT u.id, u.name, u.email, u.profile_image, e.enrolled_at, e.completed
         FROM users u
         JOIN enrollments e ON u.id = e.user_id
         WHERE e.course_id = ? AND u.role = 'student'
         ORDER BY e.enrolled_at DESC`, [courseId]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Update course rating
    static async updateRating(id, rating) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                'UPDATE courses SET rating = ? WHERE id = ?', [rating, id]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }
}

module.exports = CourseModel;