const NotificationModel = require('../models/NotificationModel');

// Get unread notifications count
exports.getUnreadCount = async(req, res) => {
    try {
        const userId = req.user.id;
        const count = await NotificationModel.getUnreadCount(userId);

        return res.status(200).json({
            success: true,
            message: 'Unread count retrieved',
            data: { unread_count: count },
        });
    } catch (error) {
        console.error('❌ Get unread count error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get unread notifications
exports.getUnread = async(req, res) => {
    try {
        const userId = req.user.id;
        const limit = parseInt(req.query.limit) || 10;

        const notifications = await NotificationModel.getUnreadByUserId(userId, limit);

        return res.status(200).json({
            success: true,
            message: 'Unread notifications retrieved',
            data: notifications,
        });
    } catch (error) {
        console.error('❌ Get unread notifications error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get all notifications
exports.getAll = async(req, res) => {
    try {
        const userId = req.user.id;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;

        const notifications = await NotificationModel.getByUserId(userId, limit, offset);

        return res.status(200).json({
            success: true,
            message: 'All notifications retrieved',
            data: notifications,
        });
    } catch (error) {
        console.error('❌ Get all notifications error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Mark as read
exports.markAsRead = async(req, res) => {
    try {
        const { notificationId } = req.params;

        const success = await NotificationModel.markAsRead(notificationId);

        if (!success) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Notification marked as read',
        });
    } catch (error) {
        console.error('❌ Mark as read error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Mark all as read
exports.markAllAsRead = async(req, res) => {
    try {
        const userId = req.user.id;

        const count = await NotificationModel.markAllAsRead(userId);

        return res.status(200).json({
            success: true,
            message: 'All notifications marked as read',
            data: { marked_count: count },
        });
    } catch (error) {
        console.error('❌ Mark all as read error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Delete notification
exports.delete = async(req, res) => {
    try {
        const { notificationId } = req.params;

        const success = await NotificationModel.delete(notificationId);

        if (!success) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Notification deleted',
        });
    } catch (error) {
        console.error('❌ Delete notification error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Clear all read notifications
exports.clearRead = async(req, res) => {
    try {
        const userId = req.user.id;

        const count = await NotificationModel.deleteReadByUserId(userId);

        return res.status(200).json({
            success: true,
            message: 'Read notifications cleared',
            data: { cleared_count: count },
        });
    } catch (error) {
        console.error('❌ Clear read notifications error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};