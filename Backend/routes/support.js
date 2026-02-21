const express = require('express');
const router = express.Router();
const SupportController = require('../controllers/SupportController');
const { verifyToken } = require('../middleware/auth');

// Student routes (require authentication)
router.post('/tickets', verifyToken, SupportController.createTicket);
router.get('/my-tickets', verifyToken, SupportController.getUserTickets);
router.get('/tickets/:ticketId', verifyToken, SupportController.getTicket);
router.put('/tickets/:ticketId/close', verifyToken, SupportController.closeTicket);

// Admin routes (require authentication + admin role)
router.get('/admin/all-tickets', verifyToken, (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Only admins can access this resource',
        });
    }
    next();
}, SupportController.getAllTickets);

router.put('/admin/tickets/:ticketId/status', verifyToken, (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Only admins can access this resource',
        });
    }
    next();
}, SupportController.updateTicketStatus);

router.put('/admin/tickets/:ticketId/response', verifyToken, (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Only admins can access this resource',
        });
    }
    next();
}, SupportController.addResponse);

module.exports = router;