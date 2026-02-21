#!/usr/bin/env node

/**
 * Setup test database with sample student user
 * This will add a student user so you can test the payment API
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function setupTestData() {
    console.log('\n🔧 Setting up test data...\n');

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'coaching_app',
        port: process.env.DB_PORT || 3306
    });

    try {
        console.log('✅ Connected to database');

        // Hash password
        const hashedPassword = await bcrypt.hash('student123', 10);

        // Insert test student user
        const [results] = await connection.execute(
            `INSERT IGNORE INTO users (name, email, password, role, phone, college, created_at)
             VALUES (?, ?, ?, ?, ?, ?, NOW())`, ['Test Student', 'student1@example.com', hashedPassword, 'student', '9999999999', 'Test College']
        );

        if (results.affectedRows > 0) {
            console.log('✅ Created test student user');
            console.log(`   Email: student1@example.com`);
            console.log(`   Password: student123`);
            console.log(`   ID: ${results.insertId}`);
        } else {
            console.log('ℹ️  Test student user already exists');
        }

        // Verify insertion
        const [rows] = await connection.execute(
            'SELECT id, name, email, role FROM users WHERE email = ?', ['student1@example.com']
        );

        if (rows.length > 0) {
            console.log('\n✅ Verification successful!');
            console.log(`   User ID: ${rows[0].id}`);
            console.log(`   Name: ${rows[0].name}`);
            console.log(`   Email: ${rows[0].email}`);
            console.log(`   Role: ${rows[0].role}`);
        }

        await connection.end();

    } catch (err) {
        console.error('❌ Error:', err.message);
        throw err;
    }
}

setupTestData()
    .then(() => {
        console.log('\n🎉 Setup complete!\n');
        console.log('You can now test the payment API with:');
        console.log('   Email: student1@example.com');
        console.log('   Password: student123\n');
        process.exit(0);
    })
    .catch(err => {
        console.error('\n❌ Setup failed:', err.message);
        process.exit(1);
    });