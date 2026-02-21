const pool = require('../config/database');

class SliderModel {
    static async create({ title, description, image, link, order_index = 0, active = 1 }) {
        const connection = await pool.getConnection();
        try {
            const toDb = (v) => (v === undefined ? null : v);
            const params = [toDb(title), toDb(description), toDb(image), toDb(link), toDb(order_index), toDb(active)];
            const [result] = await connection.execute(
                'INSERT INTO sliders (title, description, image, link, order_index, active) VALUES (?, ?, ?, ?, ?, ?)',
                params
            );
            return result.insertId;
        } finally {
            connection.release();
        }
    }

    static async getAll() {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM sliders ORDER BY order_index ASC, id DESC');
            return rows;
        } finally {
            connection.release();
        }
    }

    static async getById(id) {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM sliders WHERE id = ?', [id]);
            return rows[0];
        } finally {
            connection.release();
        }
    }

    static async update(id, updateData) {
        const connection = await pool.getConnection();
        try {
            // Build dynamic SQL - only update provided fields
            const fields = [];
            const values = [];

            if (updateData.title !== undefined) {
                fields.push('title = ?');
                values.push(updateData.title);
            }
            if (updateData.description !== undefined) {
                fields.push('description = ?');
                values.push(updateData.description);
            }
            if (updateData.image !== undefined) {
                fields.push('image = ?');
                values.push(updateData.image);
            }
            if (updateData.link !== undefined) {
                fields.push('link = ?');
                values.push(updateData.link);
            }
            if (updateData.order_index !== undefined) {
                fields.push('order_index = ?');
                values.push(updateData.order_index);
            }
            if (updateData.active !== undefined) {
                fields.push('active = ?');
                values.push(updateData.active);
            }

            if (fields.length === 0) {
                console.log('⚠️ No fields to update');
                return true; // Nothing to update
            }

            values.push(id); // Add id for WHERE clause

            const sql = `UPDATE sliders SET ${fields.join(', ')} WHERE id = ?`;
            console.log('📝 SQL Query:', sql);
            console.log('📊 Update Values:', values);

            const [result] = await connection.execute(sql, values);
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }

    static async delete(id) {
        const connection = await pool.getConnection();
        try {
            const [result] = await connection.execute('DELETE FROM sliders WHERE id = ?', [id]);
            return result.affectedRows > 0;
        } finally {
            connection.release();
        }
    }
}

module.exports = SliderModel;