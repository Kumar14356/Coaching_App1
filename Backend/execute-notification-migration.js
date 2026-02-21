const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function executeNotificationMigration() {
    try {
        console.log('Connecting to database...');
        const conn = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'coaching_app',
            multipleStatements: true
        });

        console.log('✅ Connected to MySQL');

        // Read migration file
        const migrationPath = path.join(__dirname, 'migrations', '20260220_create_notifications_table.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

        console.log('Executing notification table migration...');
        await conn.execute(migrationSQL);
        console.log('✅ Notifications table migration executed successfully');

        // Verify table was created
        const [rows] = await conn.execute('SHOW TABLES LIKE "notifications"');
        if (rows.length > 0) {
            console.log('✅ Notifications table verified in database');

            // Show table structure
            const [columns] = await conn.execute('DESCRIBE notifications');
            console.log('\nNotifications table structure:');
            columns.forEach(col => {
                const nullable = col.Null === 'YES' ? 'nullable' : 'NOT NULL';
                console.log(`  - ${col.Field}: ${col.Type} (${nullable})`);
            });
        } else {
            console.log('❌ Notifications table not found after migration');
        }

        await conn.end();
        console.log('\n✅ Migration completed successfully');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error during migration:', err.message);
        process.exit(1);
    }
}

executeNotificationMigration();