const pool = require('../config/database');

class NotesModel {
    // Upload notes
    static async create(courseId, title, fileUrl) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `INSERT INTO notes (course_id, title, file_url) 
         VALUES (?, ?, ?)`, [courseId, title, fileUrl]
            );
            return result.insertId;
        } finally {
            connection.release();
        }
    }

    // Get all notes for a course
    static async getNotesByCourse(courseId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM notes WHERE course_id = ? ORDER BY id ASC', [courseId]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Get notes by ID
    static async getById(id) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM notes WHERE id = ?', [id]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }

    // Update notes
    static async update(id, title) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                'UPDATE notes SET title = ? WHERE id = ?', [title, id]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Delete notes
    static async delete(id) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                'DELETE FROM notes WHERE id = ?', [id]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Get total notes for a course
    static async getNotesCount(courseId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT COUNT(*) as count FROM notes WHERE course_id = ?', [courseId]
            );
            return rows[0].count;
        } finally {
            connection.release();
        }
    }
}

module.exports = NotesModel;