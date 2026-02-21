const Cashfree = require('cashfree-pg');
const crypto = require('crypto');
const connection = require('../config/database');
const { v4: uuidv4 } = require('uuid');

// Initialize Cashfree SDK
Cashfree.XClientId = process.env.CASHFREE_APP_ID;
Cashfree.XClientSecret = process.env.CASHFREE_SECRET_KEY;
Cashfree.XEnvironment = Cashfree.Environment.SANDBOX;

class PaymentController {
    /**
     * Create Cashfree Order and get payment session ID
     * @route POST /api/payments/create-order
     */
    static async createOrder(req, res) {
        try {
            const { amount, customerEmail, customerName, customerPhone, courseId } = req.body;
            const userId = req.user ? .id || null;

            // Validation
            if (!amount || !customerEmail || !customerName || !customerPhone) {
                return res.status(400).json({
                    success: false,
                    message: 'Missing required fields: amount, customerEmail, customerName, customerPhone',
                });
            }

            if (amount <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Amount must be greater than 0',
                });
            }

            // Generate unique order ID
            const orderId = `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

            // Create order request
            const request = {
                order_id: orderId,
                order_amount: parseFloat(amount),
                order_currency: 'INR',
                customer_details: {
                    customer_id: userId || `CUSTOMER_${uuidv4()}`,
                    customer_email: customerEmail,
                    customer_phone: customerPhone,
                    customer_name: customerName,
                },
                order_meta: {
                    return_url: `${process.env.FRONTEND_URL}/payment-success?order_id=${orderId}`,
                    notify_url: `${process.env.BACKEND_URL}/api/payments/webhook`,
                    payment_methods: 'cc,dc,upi,netbanking,paypal',
                },
                order_tags: {
                    course_id: courseId || 'general',
                    user_id: userId || 'guest',
                },
            };

            console.log('📦 Creating Cashfree order:', { orderId, amount, customerEmail });

            // Create session
            const response = await Cashfree.PGCreateOrder('POST', request);

            console.log('✅ Cashfree order created successfully:', response);

            // Store order in database
            const [result] = await connection.execute(
                `INSERT INTO payments 
         (order_id, user_id, amount, status, customer_email, customer_phone, customer_name, course_id, payment_session_id, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`, [
                    orderId,
                    userId,
                    amount,
                    'PENDING',
                    customerEmail,
                    customerPhone,
                    customerName,
                    courseId || null,
                    response.payment_session_id,
                ]
            );

            return res.status(200).json({
                success: true,
                message: 'Order created successfully',
                data: {
                    order_id: orderId,
                    payment_session_id: response.payment_session_id,
                    redirect_url: response.redirect_url,
                    customer_id: request.customer_details.customer_id,
                },
            });
        } catch (error) {
            console.error('❌ Error creating Cashfree order:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to create payment order',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined,
            });
        }
    }

    /**
     * Get Order Status
     * @route GET /api/payments/order-status/:orderId
     */
    static async getOrderStatus(req, res) {
        try {
            const { orderId } = req.params;

            const request = {
                order_id: orderId,
            };

            const response = await Cashfree.PGOrderFetchPayments('GET', request);

            return res.status(200).json({
                success: true,
                data: response,
            });
        } catch (error) {
            console.error('❌ Error fetching order status:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch order status',
            });
        }
    }

    /**
     * Webhook for Cashfree payment notifications
     * @route POST /api/payments/webhook
     */
    static async paymentWebhook(req, res) {
        try {
            const { order_id, payment_status, payment_method, transaction_id, payment_time } = req.body;

            console.log('🔔 Webhook received:', { order_id, payment_status });

            // Verify webhook signature
            const isValidSignature = PaymentController.verifyWebhookSignature(req);
            if (!isValidSignature) {
                console.warn('⚠️ Invalid webhook signature');
                return res.status(401).json({
                    success: false,
                    message: 'Invalid webhook signature',
                });
            }

            // Update payment status in database
            let dbStatus = 'FAILED';
            if (payment_status === 'SUCCESS') {
                dbStatus = 'SUCCESS';
            } else if (payment_status === 'USER_DROPPED') {
                dbStatus = 'ABANDONED';
            }

            const [updateResult] = await connection.execute(
                `UPDATE payments 
         SET status = ?, payment_method = ?, transaction_id = ?, payment_time = ?, updated_at = NOW() 
         WHERE order_id = ?`, [dbStatus, payment_method || null, transaction_id || null, payment_time || null, order_id]
            );

            if (payment_status === 'SUCCESS') {
                // Enroll user in course if applicable
                const [payment] = await connection.execute(
                    `SELECT user_id, course_id FROM payments WHERE order_id = ?`, [order_id]
                );

                if (payment[0] ? .course_id && payment[0] ? .user_id) {
                    await connection.execute(
                        `INSERT INTO enrollments (user_id, course_id, status, created_at) 
             VALUES (?, ?, 'active', NOW()) 
             ON DUPLICATE KEY UPDATE status = 'active'`, [payment[0].user_id, payment[0].course_id]
                    );
                    console.log('✅ User enrolled in course:', payment[0].course_id);
                }
            }

            console.log(`✅ Payment ${payment_status} recorded for order: ${order_id}`);

            return res.status(200).json({
                success: true,
                message: 'Webhook processed',
            });
        } catch (error) {
            console.error('❌ Webhook processing error:', error);
            return res.status(500).json({
                success: false,
                message: 'Webhook processing failed',
            });
        }
    }

    /**
     * Verify webhook signature
     */
    static verifyWebhookSignature(req) {
        try {
            const { order_id, order_amount, order_currency, order_status } = req.body;
            const providedSignature = req.headers['x-webhook-signature'];

            if (!providedSignature) {
                return false;
            }

            // Create signature string
            const signatureString = `${order_id}${order_amount}${order_currency}${order_status}`;

            // Hash with secret
            const hash = crypto
                .createHmac('sha256', process.env.CASHFREE_SECRET_KEY)
                .update(signatureString)
                .digest('hex');

            return hash === providedSignature;
        } catch (error) {
            console.error('Error verifying webhook signature:', error);
            return false;
        }
    }

    /**
     * Verify payment after redirect
     * @route POST /api/payments/verify
     */
    static async verifyPayment(req, res) {
        try {
            const { orderId } = req.body;

            if (!orderId) {
                return res.status(400).json({
                    success: false,
                    message: 'Order ID is required',
                });
            }

            // Fetch from database
            const [paymentRecord] = await connection.execute(
                `SELECT * FROM payments WHERE order_id = ?`, [orderId]
            );

            if (!paymentRecord.length) {
                return res.status(404).json({
                    success: false,
                    message: 'Payment not found',
                });
            }

            const payment = paymentRecord[0];

            // Also verify with Cashfree API
            const request = {
                order_id: orderId,
            };

            const cashfreeResponse = await Cashfree.PGOrderFetchPayments('GET', request);

            return res.status(200).json({
                success: true,
                data: {
                    order_id: payment.order_id,
                    status: payment.status,
                    amount: payment.amount,
                    transaction_id: payment.transaction_id,
                    customer_email: payment.customer_email,
                    payment_method: payment.payment_method,
                    payment_time: payment.payment_time,
                    cashfree_status: cashfreeResponse ? .cf_payment_id || 'unknown',
                },
            });
        } catch (error) {
            console.error('❌ Error verifying payment:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to verify payment',
            });
        }
    }

    /**
     * Get payment history
     * @route GET /api/payments/history
     */
    static async getPaymentHistory(req, res) {
        try {
            const userId = req.user ? .id;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'User not authenticated',
                });
            }

            const [payments] = await connection.execute(
                `SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC`, [userId]
            );

            return res.status(200).json({
                success: true,
                data: payments,
            });
        } catch (error) {
            console.error('❌ Error fetching payment history:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch payment history',
            });
        }
    }
}

module.exports = PaymentController;