const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/AdminController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// GET /api/admin/dashboard
router.get('/dashboard', verifyToken, isAdmin, AdminController.dashboard);

// GET /api/admin/payments - Get all payments with user and course details
router.get('/payments', verifyToken, isAdmin, AdminController.getAllPayments);

module.exports = router;