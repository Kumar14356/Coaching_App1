const mysql = require('mysql2/promise');
require('dotenv').config();

async function addRefundColumn() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'coaching_app',
        });

        console.log('🔄 Adding refund_reason column to payments table...');

        // Add refund_reason column if it doesn't exist
        await connection.execute(`
      ALTER TABLE payments ADD COLUMN IF NOT EXISTS refund_reason VARCHAR(500) NULL
    `);

        console.log('✅ refund_reason column added');

        // Update ENUM to include 'refunded' status if needed
        console.log('🔄 Updating payment_status ENUM to include "refunded"...');

        try {
            await connection.execute(`
        ALTER TABLE payments MODIFY payment_status ENUM('pending', 'completed', 'failed', 'refunded', 'PAID', 'PENDING', 'FAILED') DEFAULT 'pending'
      `);
            console.log('✅ payment_status ENUM updated');
        } catch (err) {
            // Column may already have the values
            console.log('ℹ️  payment_status ENUM may already be updated:', err.message);
        }

        await connection.end();
        console.log('✅ Migration completed successfully');
    } catch (error) {
        console.error('❌ Migration error:', error);
        process.exit(1);
    }
}

addRefundColumn();