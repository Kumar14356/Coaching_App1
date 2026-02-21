const express = require('express');
const router = express.Router();
const NotificationController = require('../controllers/NotificationController');
const { verifyToken } = require('../middleware/auth');

// Get unread notifications count
router.get('/unread-count', verifyToken, NotificationController.getUnreadCount);

// Get unread notifications
router.get('/unread', verifyToken, NotificationController.getUnread);

// Get all notifications
router.get('/', verifyToken, NotificationController.getAll);

// Mark single notification as read
router.put('/:notificationId/read', verifyToken, NotificationController.markAsRead);

// Mark all as read
router.put('/mark-all/read', verifyToken, NotificationController.markAllAsRead);

// Delete notification
router.delete('/:notificationId', verifyToken, NotificationController.delete);

// Clear all read notifications
router.delete('/clear/read', verifyToken, NotificationController.clearRead);

module.exports = router;