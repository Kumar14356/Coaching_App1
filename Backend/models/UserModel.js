const pool = require('../config/database');

class UserModel {
    // Create new user
    static async create(name, email, hashedPassword, role) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashedPassword, role]
            );
            return result.insertId;
        } finally {
            connection.release();
        }
    }

    // Get user by email
    static async getByEmail(email) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT * FROM users WHERE email = ?', [email]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }

    // Get user by ID
    static async getById(id) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT id, name, email, role, profile_image, father_name, phone, address, college, education, created_at
                 FROM users WHERE id = ?`, [id]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }

    // Get all students with course completion count
    static async getTopStudents(limit = 5) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT 
          u.id,
          u.name,
          u.profile_image,
          COUNT(e.id) as completed_courses_count
        FROM users u
        LEFT JOIN enrollments e ON u.id = e.user_id AND e.completed = 1
        WHERE u.role = 'student'
        GROUP BY u.id
        ORDER BY completed_courses_count DESC
        LIMIT ?`, [limit]
            );
            return rows;
        } finally {
            connection.release();
        }
    }

    // Update user profile (accepts all profile fields)
    static async updateProfile(id, { name, father_name, phone, address, college, education, profile_image }) {
        const connection = await pool.getConnection();
        try {
            const toDb = (v) => (v === undefined ? null : v);
            const params = [toDb(name), toDb(father_name), toDb(phone), toDb(address), toDb(college), toDb(education), toDb(profile_image), id];

            const [result] = await connection.execute(
                `UPDATE users SET name = ?, father_name = ?, phone = ?, address = ?, college = ?, education = ?, profile_image = ? WHERE id = ?`,
                params
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Check if email exists
    static async emailExists(email) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                'SELECT id FROM users WHERE email = ?', [email]
            );
            return rows.length > 0;
        } finally {
            connection.release();
        }
    }

    // Set password reset token
    static async setPasswordResetToken(email, token, expiresAt) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE users SET password_reset_token = ?, password_reset_expires = ? WHERE email = ?`, [token, expiresAt, email]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Get user by password reset token
    static async getByResetToken(token) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT id, name, email, password_reset_token, password_reset_expires 
                 FROM users WHERE password_reset_token = ? AND password_reset_expires > NOW()`, [token]
            );
            return rows[0];
        } finally {
            connection.release();
        }
    }

    // Update password and clear reset token
    static async updatePasswordAndClearToken(userId, hashedPassword) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE users SET password = ?, password_reset_token = NULL, password_reset_expires = NULL 
                 WHERE id = ?`, [hashedPassword, userId]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Clear expired reset tokens (cleanup)
    static async clearExpiredTokens() {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE users SET password_reset_token = NULL, password_reset_expires = NULL 
                 WHERE password_reset_expires IS NOT NULL AND password_reset_expires < NOW()`
            );
            return result.affectedRows;
        } finally {
            connection.release();
        }
    }

    // Set OTP for password reset
    static async setPasswordResetOTP(email, otp, expiresAt) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE users SET password_reset_otp = ?, password_reset_otp_expires = ?, otp_attempts = 0 WHERE email = ?`, [otp, expiresAt, email]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Verify OTP
    static async verifyOTP(email, otp) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute(
                `SELECT id, email, password_reset_otp, password_reset_otp_expires, otp_attempts 
                 FROM users WHERE email = ? AND password_reset_otp = ? AND password_reset_otp_expires > NOW()`, [email, otp]
            );
            return rows[0] || null;
        } finally {
            connection.release();
        }
    }

    // Increment OTP attempts
    static async incrementOTPAttempts(email) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE users SET otp_attempts = otp_attempts + 1 WHERE email = ?`, [email]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Clear OTP and reset attempts
    static async clearOTP(email) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE users SET password_reset_otp = NULL, password_reset_otp_expires = NULL, otp_attempts = 0 WHERE email = ?`, [email]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    // Get OTP attempts
    static async getOTPAttempts(email) {
            const connection = await pool.getConnection();
            try {
                const [rows] = await connection.execute(
                    `SELECT otp_attempts FROM users WHERE email = ?`, [email]
                );
                return rows[0]?.otp_attempts || 0;
            } finally {
                connection.release();
            }
        }
        // Update password directly
    static async updatePassword(email, hashedPassword) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute(
                `UPDATE users SET password = ? WHERE email = ?`, [hashedPassword, email]
            );
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }
}

module.exports = UserModel;
