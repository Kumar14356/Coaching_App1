const NotificationModel = require('./models/NotificationModel');

(async() => {
    try {
        const adminId = 29; // admin@example.com
        const id = await NotificationModel.create(adminId, 'Test Notification', 'This is a test notification for admin', 'info', null, 'system');
        console.log('Created test notification id:', id);
        process.exit(0);
    } catch (err) {
        console.error('Error creating test notification:', err.message || err);
        process.exit(1);
    }
})();