const pool = require('../config/database');

async function runMigration() {
    const connection = await pool.getConnection();
    try {
        console.log('🔄 Running migration to add OTP fields...');

        // Add OTP columns to users table if they don't exist
        await connection.execute(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS password_reset_otp VARCHAR(6) NULL,
            ADD COLUMN IF NOT EXISTS password_reset_otp_expires DATETIME NULL,
            ADD COLUMN IF NOT EXISTS otp_attempts INT DEFAULT 0
        `);

        // Create index for faster lookups
        await connection.execute(`
            ALTER TABLE users 
            ADD INDEX IF NOT EXISTS idx_password_reset_otp (password_reset_otp)
        `);

        console.log('✅ Migration completed successfully!');
        console.log('✨ Added OTP fields to users table:');
        console.log('  - password_reset_otp (6-digit OTP)');
        console.log('  - password_reset_otp_expires (Expiry time)');
        console.log('  - otp_attempts (Failed attempts counter)');

        // Show table structure
        const [columns] = await connection.execute(`
            DESCRIBE users
        `);
        console.log('\n📋 OTP-related columns:');
        columns.forEach(col => {
            if (['password_reset_otp', 'password_reset_otp_expires', 'otp_attempts'].includes(col.Field)) {
                console.log(`  ✓ ${col.Field} (${col.Type})`);
            }
        });

    } catch (error) {
        console.error('❌ Migration error:', error.message);
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('ℹ️  Columns already exist. Skipping...');
        } else {
            process.exit(1);
        }
    } finally {
        connection.release();
        await pool.end();
        process.exit(0);
    }
}

runMigration();