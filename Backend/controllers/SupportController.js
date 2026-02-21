const SupportModel = require('../models/SupportModel');
const NotificationModel = require('../models/NotificationModel');
const pool = require('../config/database');

// Create new support ticket
exports.createTicket = async(req, res) => {
    try {
        const { title, description, category, priority } = req.body;
        const userId = req.user.id;

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: 'Title and description are required',
            });
        }

        const ticketId = await SupportModel.create(
            userId,
            title,
            description,
            category || 'other',
            priority || 'medium'
        );

        console.log('✅ Support ticket created:', { ticketId, userId });

        // Notify all admins about the new support ticket (async, non-blocking)
        (async() => {
            try {
                const connection = await pool.getConnection();
                try {
                    const [admins] = await connection.execute('SELECT id, name, email FROM users WHERE role = ?', ['admin']);
                    const senderName = (req.user && req.user.name) ? req.user.name : ((req.user && req.user.email) ? req.user.email : 'Student');
                    for (const a of admins) {
                        await NotificationModel.create(
                            a.id,
                            'New Support Ticket',
                            `${senderName} created a support ticket: ${title}`,
                            'ticket',
                            ticketId,
                            'support'
                        );
                    }
                } finally {
                    connection.release();
                }
            } catch (err) {
                console.error('❌ Failed to notify admins about new ticket:', err.message || err);
            }
        })();

        return res.status(201).json({
            success: true,
            message: 'Support ticket created successfully',
            data: {
                ticket_id: ticketId,
                user_id: userId,
                title,
                description,
                status: 'open',
            },
        });
    } catch (error) {
        console.error('❌ Create ticket error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get all tickets for logged-in user
exports.getUserTickets = async(req, res) => {
    try {
        const userId = req.user.id;
        const tickets = await SupportModel.getByUserId(userId);

        return res.status(200).json({
            success: true,
            message: 'User tickets retrieved successfully',
            data: tickets,
        });
    } catch (error) {
        console.error('❌ Get user tickets error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Get ticket details
exports.getTicket = async(req, res) => {
    try {
        const { ticketId } = req.params;
        const userId = req.user.id;

        const ticket = await SupportModel.getById(ticketId);
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found',
            });
        }

        // Check authorization: user own ticket or admin
        if (ticket.user_id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this ticket',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Ticket retrieved successfully',
            data: ticket,
        });
    } catch (error) {
        console.error('❌ Get ticket error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Close ticket (student)
exports.closeTicket = async(req, res) => {
    try {
        const { ticketId } = req.params;
        const userId = req.user.id;

        const ticket = await SupportModel.getById(ticketId);
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found',
            });
        }

        if (ticket.user_id !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to close this ticket',
            });
        }

        await SupportModel.closeTicket(ticketId);

        console.log('✅ Support ticket closed:', ticketId);

        return res.status(200).json({
            success: true,
            message: 'Ticket closed successfully',
        });
    } catch (error) {
        console.error('❌ Close ticket error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Admin: Get all tickets
exports.getAllTickets = async(req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;

        const tickets = await SupportModel.getAll(limit, offset);
        const total = await SupportModel.countAll();

        return res.status(200).json({
            success: true,
            message: 'All tickets retrieved successfully',
            data: tickets,
            pagination: {
                total,
                limit,
                offset,
            },
        });
    } catch (error) {
        console.error('❌ Get all tickets error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Admin: Update ticket status
exports.updateTicketStatus = async(req, res) => {
    try {
        const { ticketId } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required',
            });
        }

        const ticket = await SupportModel.getById(ticketId);
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found',
            });
        }

        await SupportModel.updateStatus(ticketId, status);

        console.log('✅ Ticket status updated:', { ticketId, status });

        return res.status(200).json({
            success: true,
            message: 'Ticket status updated successfully',
        });
    } catch (error) {
        console.error('❌ Update status error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Admin: Add response to ticket
exports.addResponse = async(req, res) => {
    try {
        const { ticketId } = req.params;
        const { response, status = 'in_progress' } = req.body;

        if (!response) {
            return res.status(400).json({
                success: false,
                message: 'Response is required',
            });
        }

        const ticket = await SupportModel.getById(ticketId);
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found',
            });
        }

        await SupportModel.updateResponse(ticketId, response, status);

        console.log('✅ Response added to ticket:', ticketId);

        // Notify ticket owner about admin response (async)
        (async() => {
            try {
                const ticketOwner = await SupportModel.getById(ticketId);
                if (ticketOwner && ticketOwner.user_id) {
                    const ownerId = ticketOwner.user_id;
                    const adminName = (req.user && req.user.name) ? req.user.name : ((req.user && req.user.email) ? req.user.email : 'Admin');
                    await NotificationModel.create(
                        ownerId,
                        'Support Ticket Updated',
                        `${adminName} replied to your support ticket: ${response.substring(0, 120)}`,
                        'ticket',
                        ticketId,
                        'support'
                    );
                }
            } catch (err) {
                console.error('❌ Failed to notify ticket owner about response:', err.message || err);
            }
        })();

        return res.status(200).json({
            success: true,
            message: 'Response added successfully',
        });
    } catch (error) {
        console.error('❌ Add response error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};