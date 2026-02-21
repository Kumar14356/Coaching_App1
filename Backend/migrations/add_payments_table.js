const mysql = require('mysql2/promise');
require('dotenv').config();

async function addPaymentsTable() {
    let connection;
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
        });

        console.log('✓ Connected to database');

        // Create payments table
        await connection.execute(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(100) UNIQUE NOT NULL,
        user_id INT,
        amount DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'PENDING',
        customer_email VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(20),
        customer_name VARCHAR(255),
        course_id INT,
        payment_method VARCHAR(50),
        transaction_id VARCHAR(255),
        payment_time DATETIME,
        payment_session_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL,
        INDEX idx_order_id (order_id),
        INDEX idx_user_id (user_id),
        INDEX idx_status (status),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

        console.log('✓ payments table created/verified');

        // Verify table structure
        const [columns] = await connection.execute(`DESCRIBE payments`);
        console.log('✨ Payments table columns:');
        columns.forEach((col, i) => {
            console.log(`   ${i + 1}. ${col.Field} (${col.Type})`);
        });

        console.log('\n✅ Migration completed successfully!');
    } catch (error) {
        console.error('❌ Migration error:', error.message);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

addPaymentsTable();