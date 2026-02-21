const pool = require('../config/database');

async function runMigration() {
    const connection = await pool.getConnection();
    try {
        console.log('🔄 Running migration to add password reset fields...');

        // Add columns to users table if they don't exist
        await connection.execute(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255) NULL,
            ADD COLUMN IF NOT EXISTS password_reset_expires DATETIME NULL
        `);

        // Create index for faster lookups
        await connection.execute(`
            ALTER TABLE users 
            ADD INDEX IF NOT EXISTS idx_password_reset_token (password_reset_token)
        `);

        console.log('✅ Migration completed successfully!');
        console.log('✨ Added password_reset_token and password_reset_expires columns to users table');

        // Show table structure
        const [columns] = await connection.execute(`
            DESCRIBE users
        `);
        console.log('\n📋 Updated table structure:');
        columns.forEach(col => {
            if (['password_reset_token', 'password_reset_expires'].includes(col.Field)) {
                console.log(`  ✓ ${col.Field} (${col.Type}) - ${col.Null === 'YES' ? 'Nullable' : 'Not Null'}`);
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