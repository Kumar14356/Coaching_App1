const pool = require('../config/database');

class SupportModel {
    // Create support ticket
    static async create(userId, title, description, category = 'other', priority = 'medium') {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `INSERT INTO support_tickets (user_id, title, description, category, priority, status)
                 VALUES (?, ?, ?, ?, ?, 'open')`, [userId, title, description, category, priority]
            );
            return result.insertId;
        } finally {
            connection.release();
        }
    }

    // Get ticket by ID
    static async getById(ticketId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM support_tickets WHERE id = ?', [ticketId]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }

    // Get all tickets for a user
    static async getByUserId(userId) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC', [userId]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Update ticket status
    static async updateStatus(ticketId, status) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE support_tickets 
                 SET status = ?, updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?`, [status, ticketId]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Update ticket with admin response
    static async updateResponse(ticketId, response, status = 'in_progress') {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE support_tickets 
                 SET response = ?, status = ?, updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?`, [response, status, ticketId]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Delete ticket (soft delete by closing)
    static async closeTicket(ticketId) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE support_tickets 
                 SET status = 'closed', resolved_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?`, [ticketId]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Get all tickets (admin)
    static async getAll(limit = 50, offset = 0) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT st.*, u.name, u.email 
                 FROM support_tickets st
                 LEFT JOIN users u ON st.user_id = u.id
                 ORDER BY st.priority DESC, st.created_at DESC
                 LIMIT ? OFFSET ?`, [limit, offset]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Count total tickets
    static async countAll() {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT COUNT(*) as total FROM support_tickets'
            );
            return rows[0].total;
        } finally {
            connection.release();
        }
    }
}

module.exports = SupportModel;