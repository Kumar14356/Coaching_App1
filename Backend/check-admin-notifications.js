const mysql = require('mysql2/promise');

(async() => {
    try {
        const conn = await mysql.createConnection({ host: 'localhost', user: 'root', password: '', database: 'coaching_app' });
        const [admins] = await conn.execute("SELECT id, name, email, role FROM users WHERE LOWER(role) LIKE '%admin%' OR role = 'admin'");
        if (admins.length === 0) {
            console.log('No admin users found');
            await conn.end();
            return;
        }
        for (const a of admins) {
            console.log(`Admin: ${a.id} - ${a.name} <${a.email}> (role=${a.role})`);
            const [rows] = await conn.execute('SELECT id, title, message, type, related_id, related_type, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 10', [a.id]);
            console.log(`  Notifications (${rows.length}):`);
            for (const r of rows) {
                console.log(`    - [${r.type}] ${r.title} | read=${r.is_read} | ${r.created_at}`);
            }
            console.log('');
        }
        await conn.end();
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
})();