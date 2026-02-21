const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

(async() => {
    try {
        // Connect without specifying database so we can create it
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            port: process.env.DB_PORT || 3306,
            multipleStatements: true,
        });

        console.log('Connected to MySQL. Running migrations...');

        // 1. Execute main database.sql
        const sqlPath = path.join(__dirname, '..', 'database.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        await connection.query(sql);
        console.log('✅ Main database.sql executed');

        // 2. Execute migration files in order
        const migrationsDir = path.join(__dirname, '..', 'migrations');
        if (fs.existsSync(migrationsDir)) {
            const migrationFiles = fs.readdirSync(migrationsDir)
                .filter(file => file.endsWith('.sql'))
                .sort(); // Execute in alphabetical order (timestamps ensure order)

            for (const file of migrationFiles) {
                const migrationPath = path.join(migrationsDir, file);
                const migrationSql = fs.readFileSync(migrationPath, 'utf8');
                try {
                    await connection.query(migrationSql);
                    console.log(`✅ Migration executed: ${file}`);
                } catch (error) {
                    // Continue if table already exists
                    if (error.code === 'ER_TABLE_EXISTS_ERROR') {
                        console.log(`⚠️  Table already exists: ${file}`);
                    } else {
                        throw error;
                    }
                }
            }
        }

        console.log('✅ All migrations executed successfully.');
        await connection.end();
    } catch (err) {
        console.error('❌ Migration error:', err.message || err);
        process.exit(1);
    }
})();