const pool = require('../config/database');

class VideoModel {
    // Upload video
    static async create(courseId, title, description, videoUrl, duration = 0) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `INSERT INTO videos (course_id, title, description, video_url, duration) 
         VALUES (?, ?, ?, ?, ?)`, [courseId, title, description, videoUrl, duration]
            );
            return result.insertId;
        } finally {
            connection.release();
        }
    }

    // Get all videos for a course
    static async getVideoByCourse(courseId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM videos WHERE course_id = ? ORDER BY id ASC', [courseId]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Get video by ID
    static async getById(id) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM videos WHERE id = ?', [id]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }

    // Update video
    static async update(id, title, description, duration) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE videos 
         SET title = ?, description = ?, duration = ? 
         WHERE id = ?`, [title, description, duration, id]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Delete video
    static async delete(id) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                'DELETE FROM videos WHERE id = ?', [id]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Get total videos for a course
    static async getVideoCount(courseId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT COUNT(*) as count FROM videos WHERE course_id = ?', [courseId]
            );
            return rows[0].count;
        } finally {
            connection.release();
        }
    }
}

module.exports = VideoModel;