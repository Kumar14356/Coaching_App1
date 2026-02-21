const pool = require('../config/database');

class NotificationModel {
    // Create notification
    static async create(userId, title, message, type = 'info', relatedId = null, relatedType = null) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `INSERT INTO notifications (user_id, title, message, type, related_id, related_type, is_read)
                 VALUES (?, ?, ?, ?, ?, ?, 0)`, [userId, title, message, type, relatedId, relatedType]
            );
            return result.insertId;
        } finally {
            connection.release();
        }
    }

    // Get unread notifications for user
    static async getUnreadByUserId(userId, limit = 10) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT id, title, message, type, related_id, related_type, is_read, created_at
                 FROM notifications
                 WHERE user_id = ? AND is_read = 0
                 ORDER BY created_at DESC
                 LIMIT ?`, [userId, limit]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Get all notifications for user
    static async getByUserId(userId, limit = 50, offset = 0) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT id, title, message, type, related_id, related_type, is_read, created_at
                 FROM notifications
                 WHERE user_id = ?
                 ORDER BY created_at DESC
                 LIMIT ? OFFSET ?`, [userId, limit, offset]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Mark as read
    static async markAsRead(notificationId) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE notifications SET is_read = 1 WHERE id = ?`, [notificationId]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Mark all as read for user
    static async markAllAsRead(userId) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0`, [userId]
            );
            return result.affectedRows;
        } finally {
            connection.release();
        }
    }

    // Get unread count
    static async getUnreadCount(userId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0`, [userId]
            );
            return rows[0] && rows[0].count ? rows[0].count : 0;
        } finally {
            connection.release();
        }
    }

    // Delete notification
    static async delete(notificationId) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `DELETE FROM notifications WHERE id = ?`, [notificationId]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Delete all read notifications for user
    static async deleteReadByUserId(userId) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `DELETE FROM notifications WHERE user_id = ? AND is_read = 1`, [userId]
            );
            return result.affectedRows;
        } finally {
            connection.release();
        }
    }
}

module.exports = NotificationModel;