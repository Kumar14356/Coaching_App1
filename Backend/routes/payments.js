const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/PaymentController');
const { verifyToken } = require('../middleware/auth');

// Public routes (no auth required)
router.post('/create-order', PaymentController.createOrder);
router.post('/webhook', PaymentController.paymentWebhook);
router.post('/verify', PaymentController.verifyPayment);

// Protected routes (auth required)
router.get('/order-status/:orderId', verifyToken, PaymentController.getOrderStatus);
router.get('/history', verifyToken, PaymentController.getPaymentHistory);

module.exports = router;