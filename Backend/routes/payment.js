const express = require("express");
const router = express.Router();
const https = require("https");
const EnrollmentModel = require('../models/EnrollmentModel');
const CourseModel = require('../models/CourseModel');
const UserModel = require('../models/UserModel');
const { verifyToken } = require('../middleware/auth');

// Cashfree API endpoint
const CASHFREE_API_HOST = "sandbox.cashfree.com";
const CASHFREE_API_PATH = "/pg/orders";

router.post("/create-order", async(req, res) => {
    try {
        const { orderAmount, customerEmail, customerPhone, customerName, courseId } = req.body;

        // Validate input
        if (!orderAmount || orderAmount <= 0) {
            return res.status(400).json({ error: "Invalid order amount" });
        }

        const orderId = "order_" + Date.now();
        const customerId = "customer_" + Date.now();

        const orderData = {
            order_id: orderId,
            order_amount: orderAmount,
            order_currency: "INR",
            customer_details: {
                customer_id: customerId,
                customer_email: customerEmail || "test@gmail.com",
                customer_phone: customerPhone || "9999999999",
                customer_name: customerName || "Test User",
            },
            order_meta: {
                return_url: process.env.FRONTEND_URL + "/payment-success?order_id={order_id}" + (courseId ? `&courseId=${courseId}` : ""),
                notify_url: process.env.BACKEND_URL + "/api/payment/webhook",
            },
        };

        const postData = JSON.stringify(orderData);

        console.log("📦 Creating Cashfree order:", orderId);

        // Make HTTPS request to Cashfree API
        return new Promise((resolve, reject) => {
            const options = {
                hostname: CASHFREE_API_HOST,
                path: CASHFREE_API_PATH,
                method: "POST",
                headers: {
                    "x-api-version": "2023-08-01",
                    "x-client-id": process.env.CASHFREE_APP_ID,
                    "x-client-secret": process.env.CASHFREE_SECRET_KEY,
                    "Content-Type": "application/json",
                    "Content-Length": Buffer.byteLength(postData),
                },
            };

            const request = https.request(options, (response) => {
                let data = "";

                response.on("data", (chunk) => {
                    data += chunk;
                });

                response.on("end", () => {
                    try {
                        const responseData = JSON.parse(data);

                        if (response.statusCode !== 200) {
                            console.error("❌ Cashfree API Error:", responseData);
                            return res.status(response.statusCode).json({
                                error: "Failed to create order",
                                details: responseData.message || responseData.error,
                            });
                        }

                        console.log("✅ Order created:", responseData);

                        // Return the payment session URL
                        res.json({
                            order_id: responseData.order_id,
                            payment_session_id: responseData.payment_session_id,
                            redirect_url: responseData.payment_session_id,
                        });

                        resolve();
                    } catch (e) {
                        console.error("❌ Parse error:", e);
                        res.status(500).json({
                            error: "Error parsing response",
                            details: e.message,
                        });
                        reject(e);
                    }
                });
            });

            request.on("error", (error) => {
                console.error("❌ Request error:", error);
                res.status(500).json({
                    error: "Error creating order",
                    details: error.message,
                });
                reject(error);
            });

            request.write(postData);
            request.end();
        });

    } catch (error) {
        console.error("❌ Error creating order:", error);
        res.status(500).json({
            error: "Error creating order",
            details: error.message,
        });
    }
});

// Webhook endpoint for Cashfree notifications
router.post("/webhook", async(req, res) => {
    try {
        console.log("🔔 Webhook received:", req.body);

        // Verify signature here if needed
        // For now, just acknowledge receipt

        res.json({ status: "ok" });
    } catch (error) {
        console.error("❌ Webhook error:", error);
        res.status(500).json({ error: "Webhook processing failed" });
    }
});

// Verify payment status endpoint
// Public verify endpoint. If possible, this will also create/update enrollment server-side.
router.get("/verify/:orderId", async(req, res) => {
    try {
        const { orderId } = req.params;

        console.log("🔍 Verifying order:", orderId);

        // Make HTTPS request to Cashfree API to fetch order
        return new Promise((resolve, reject) => {
            const options = {
                hostname: "sandbox.cashfree.com",
                path: `/pg/orders/${orderId}`,
                method: "GET",
                headers: {
                    "x-api-version": "2023-08-01",
                    "x-client-id": process.env.CASHFREE_APP_ID,
                    "x-client-secret": process.env.CASHFREE_SECRET_KEY,
                },
            };

            const request = https.request(options, (response) => {
                let data = "";

                response.on("data", (chunk) => {
                    data += chunk;
                });

                response.on("end", async() => {
                    try {
                        const orderData = JSON.parse(data);

                        console.log("✅ Order fetched:", orderData);

                        // Extract payment_method from multiple possible locations
                        let paymentMethod = "UPI"; // Default to UPI
                        if (orderData.settlements && orderData.settlements[0] && orderData.settlements[0].payment_method) {
                            paymentMethod = orderData.settlements[0].payment_method;
                        } else if (orderData.payment_method) {
                            paymentMethod = orderData.payment_method;
                        } else if (orderData.paymentMethod) {
                            paymentMethod = orderData.paymentMethod;
                        } else if (orderData.payments && orderData.payments[0] && orderData.payments[0].payment_method) {
                            paymentMethod = orderData.payments[0].payment_method;
                        }

                        // Normalize response
                        const payload = {
                            order_id: orderData.order_id,
                            order_status: orderData.order_status,
                            order_amount: orderData.order_amount,
                            payment_method: paymentMethod,
                            customer_details: orderData.customer_details,
                        };

                        // Attempt server-side enrollment when order is PAID.
                        // IMPORTANT: This runs BEFORE res.json(), ensuring enroll_count is incremented.
                        try {
                            const courseId = req.query.courseId || req.query.course_id || null;

                            if (payload.order_status === 'PAID' && courseId) {
                                let userId = null;

                                // Try to decode Bearer token if provided
                                const authHeader = req.headers && req.headers.authorization;
                                if (authHeader && authHeader.startsWith('Bearer ')) {
                                    try {
                                        const jwt = require('jsonwebtoken');
                                        const token = authHeader.split(' ')[1];
                                        const decoded = jwt.verify(token, process.env.JWT_SECRET);
                                        userId = decoded && (decoded.id || decoded.userId) ? (decoded.id || decoded.userId) : null;
                                        console.info('✅ User from JWT:', userId);
                                    } catch (err) {
                                        console.warn('⚠️ Invalid JWT passed to verify endpoint');
                                    }
                                }

                                // Fallback: lookup by customer email from Cashfree order
                                if (!userId && payload.customer_details && payload.customer_details.customer_email) {
                                    const user = await UserModel.getByEmail(payload.customer_details.customer_email);
                                    if (user && user.id) {
                                        userId = user.id;
                                        console.info('✅ User from customer email:', userId);
                                    }
                                }

                                // Create/update enrollment and increment course count
                                if (userId) {
                                    const existing = await EnrollmentModel.isEnrolled(userId, courseId);
                                    if (!existing) {
                                        console.log('📝 Creating new enrollment:', { userId, courseId });
                                        await EnrollmentModel.create(userId, courseId, 1);
                                        await CourseModel.increaseEnrollCount(courseId);
                                        console.log('✅ Enrollment created and enroll_count incremented');
                                        payload.enrolled = true;
                                        payload.enrolled_by = userId;
                                    } else {
                                        console.log('ℹ User already enrolled, checking payment status');
                                        if (!existing.is_paid) {
                                            await EnrollmentModel.updateToPaid(userId, courseId);
                                            console.log('✅ Enrollment upgraded to paid');
                                        }
                                        payload.enrolled = false;
                                        payload.enrolled_by = userId;
                                    }

                                    // Save payment record to database
                                    try {
                                        const connection = require('../config/database');
                                        const conn = await connection.getConnection();
                                        try {
                                            const insertQuery = `
                                                INSERT INTO payments (user_id, course_id, amount, payment_status, payment_method, created_at, updated_at)
                                                VALUES (?, ?, ?, ?, ?, NOW(), NOW())
                                                ON DUPLICATE KEY UPDATE payment_status = VALUES(payment_status), updated_at = NOW()
                                            `;
                                            const paymentStatus = payload.order_status === 'PAID' ? 'completed' : 'pending';
                                            await conn.execute(insertQuery, [
                                                userId,
                                                courseId,
                                                payload.order_amount,
                                                paymentStatus,
                                                payload.payment_method
                                            ]);
                                            console.log('✅ Payment record saved to database');
                                        } finally {
                                            conn.release();
                                        }
                                    } catch (dbErr) {
                                        console.warn('⚠️ Payment record save error:', dbErr.message);
                                    }
                                } else {
                                    console.warn('⚠️ Could not identify user for enrollment');
                                    payload.enrolled = false;
                                }
                            }
                        } catch (enrollErr) {
                            console.error('❌ Auto-enroll error:', enrollErr);
                            payload.enrolled = false;
                        }

                        // Now send response with updated payload
                        res.json(payload);
                        resolve();
                    } catch (e) {
                        console.error("❌ Parse error:", e);
                        res.status(500).json({
                            error: "Error parsing order data",
                            details: e.message,
                        });
                        reject(e);
                    }
                });
            });

            request.on("error", (error) => {
                console.error("❌ Request error:", error);
                res.status(500).json({
                    error: "Error fetching order",
                    details: error.message,
                });
                reject(error);
            });

            request.end();
        });

    } catch (error) {
        console.error("❌ Error verifying order:", error);
        res.status(500).json({
            error: "Error verifying payment",
            details: error.message,
        });
    }
});

// Generate and download invoice
router.get("/invoice/:orderId", async(req, res) => {
    try {
        const { orderId } = req.params;

        console.log("📄 Generating invoice for order:", orderId);

        // Fetch order data first
        return new Promise((resolve, reject) => {
            const options = {
                hostname: "sandbox.cashfree.com",
                path: `/pg/orders/${orderId}`,
                method: "GET",
                headers: {
                    "x-api-version": "2023-08-01",
                    "x-client-id": process.env.CASHFREE_APP_ID,
                    "x-client-secret": process.env.CASHFREE_SECRET_KEY,
                },
            };

            const request = https.request(options, (response) => {
                let data = "";

                response.on("data", (chunk) => {
                    data += chunk;
                });

                response.on("end", () => {
                    try {
                        const orderData = JSON.parse(data);

                        // Generate PDF
                        const PDFDocument = require("pdfkit");
                        const doc = new PDFDocument();

                        res.setHeader("Content-Type", "application/pdf");
                        res.setHeader(
                            "Content-Disposition",
                            `attachment; filename=invoice-${orderId}.pdf`
                        );

                        doc.pipe(res);

                        // Header
                        doc.fontSize(28)
                            .font("Helvetica-Bold")
                            .fill("#667eea")
                            .text("INVOICE", { align: "center" });
                        doc.fontSize(10)
                            .font("Helvetica")
                            .text("Order Receipt & Payment Confirmation", { align: "center" });

                        doc.moveDown(1.5);

                        // Company Info
                        doc.fontSize(12)
                            .font("Helvetica-Bold")
                            .fill("#000000")
                            .text("Coaching App");
                        doc.fontSize(9)
                            .font("Helvetica")
                            .text("Online Learning Platform");
                        doc.text("Email: support@coachingapp.com | Website: www.coachingapp.com");

                        doc.moveDown(1.5);

                        // Divider
                        doc.strokeColor("#cccccc").lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
                        doc.moveDown(1);

                        // Order Details
                        doc.fontSize(12)
                            .font("Helvetica-Bold")
                            .fill("#667eea")
                            .text("ORDER DETAILS");

                        doc.moveDown(0.5);
                        doc.fontSize(10)
                            .font("Helvetica")
                            .fill("#000000");

                        const labelX = 50;
                        const valueX = 250;

                        doc.text("Order ID:", labelX);
                        doc.text(orderId, valueX, doc.y - 14);

                        doc.moveDown();
                        doc.text("Amount:", labelX);
                        doc.fontSize(10)
                            .text(`Rs. ${orderData.order_amount}`, valueX, doc.y - 14);

                        doc.moveDown();
                        doc.text("Status:", labelX);
                        const statusText = orderData.order_status === "PAID" ? "PAID" : orderData.order_status;
                        doc.fill(orderData.order_status === "PAID" ? "#22c55e" : "#ef4444")
                            .fontSize(10)
                            .text(statusText, valueX, doc.y - 14);

                        doc.moveDown();
                        doc.fill("#000000");
                        doc.text("Date:", labelX);
                        doc.text(new Date().toLocaleDateString("en-IN", { year: 'numeric', month: 'long', day: 'numeric' }), valueX, doc.y - 14);

                        doc.moveDown(1.5);

                        // Divider
                        doc.strokeColor("#cccccc").lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
                        doc.moveDown(1);

                        // Customer Details
                        if (orderData.customer_details) {
                            doc.fontSize(12)
                                .font("Helvetica-Bold")
                                .fill("#667eea")
                                .text("CUSTOMER DETAILS");

                            doc.moveDown(0.5);
                            doc.fontSize(10)
                                .font("Helvetica")
                                .fill("#000000");

                            doc.text("Name:", labelX);
                            doc.text(orderData.customer_details.customer_name || "N/A", valueX, doc.y - 14);

                            doc.moveDown();
                            doc.text("Email:", labelX);
                            doc.text(orderData.customer_details.customer_email || "N/A", valueX, doc.y - 14);

                            doc.moveDown();
                            doc.text("Phone:", labelX);
                            doc.text(orderData.customer_details.customer_phone || "N/A", valueX, doc.y - 14);

                            doc.moveDown(2);
                        }

                        // Divider
                        doc.strokeColor("#cccccc").lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
                        doc.moveDown(1);

                        // Footer
                        doc.fontSize(11)
                            .font("Helvetica-Bold")
                            .fill("#667eea")
                            .text("Thank you for your purchase!", { align: "center" });
                        doc.fontSize(9)
                            .font("Helvetica")
                            .fill("#666666")
                            .text("This is an auto-generated invoice.", { align: "center" });
                        doc.text("For support, contact: support@coachingapp.com", { align: "center" });

                        doc.end();
                        resolve();

                    } catch (e) {
                        console.error("❌ Invoice generation error:", e);
                        res.status(500).json({
                            error: "Error generating invoice",
                            details: e.message,
                        });
                        reject(e);
                    }
                });
            });

            request.on("error", (error) => {
                console.error("❌ Request error:", error);
                res.status(500).json({
                    error: "Error fetching order for invoice",
                    details: error.message,
                });
                reject(error);
            });

            request.end();
        });

    } catch (error) {
        console.error("❌ Error generating invoice:", error);
        res.status(500).json({
            error: "Error generating invoice",
            details: error.message,
        });
    }
});

// Alias endpoint for older clients: /api/payments/verify?order_id=...
router.get("/payments/verify", async(req, res) => {
    try {
        const orderId = req.query.order_id || req.query.orderId;

        if (!orderId) {
            return res.status(400).json({ success: false, message: 'Missing query param: order_id' });
        }

        // Make HTTPS request to Cashfree API to fetch order
        const options = {
            hostname: "sandbox.cashfree.com",
            path: `/pg/orders/${orderId}`,
            method: "GET",
            headers: {
                "x-api-version": "2023-08-01",
                "x-client-id": process.env.CASHFREE_APP_ID,
                "x-client-secret": process.env.CASHFREE_SECRET_KEY,
            },
        };

        const request = https.request(options, (response) => {
            let data = "";

            response.on("data", (chunk) => {
                data += chunk;
            });

            response.on("end", () => {
                try {
                    const orderData = JSON.parse(data);
                    return res.json({
                        success: true,
                        order_id: orderData.order_id,
                        order_status: orderData.order_status,
                        order_amount: orderData.order_amount,
                        payment_method: (orderData.settlements && orderData.settlements[0] && orderData.settlements[0].payment_method) || "N/A",
                        customer_details: orderData.customer_details,
                    });
                } catch (e) {
                    console.error("❌ Parse error (payments/verify):", e);
                    return res.status(500).json({ success: false, message: "Error parsing order data", details: e.message });
                }
            });
        });

        request.on("error", (error) => {
            console.error("❌ Request error (payments/verify):", error);
            return res.status(500).json({ success: false, message: "Error fetching order", details: error.message });
        });

        request.end();

    } catch (error) {
        console.error("❌ Error in /payments/verify:", error);
        res.status(500).json({ success: false, message: "Error verifying payment", details: error.message });
    }
});

// Get payment history for current student
router.get("/student-history", verifyToken, async(req, res) => {
    try {
        const connection = await require('../config/database').getConnection();
        const userId = req.user.id || req.user.userId;

        console.log('📊 Fetching payment history for userId:', userId);

        try {
            const query = `
                SELECT p.id, p.user_id, p.course_id, c.title AS course_title,
                       p.amount, p.payment_status, p.payment_method,
                       p.created_at, p.updated_at
                FROM payments p
                JOIN courses c ON p.course_id = c.id
                WHERE p.user_id = ?
                ORDER BY p.created_at DESC
            `;

            const [payments] = await connection.execute(query, [userId]);

            console.log(`✅ Found ${payments.length} payments for userId ${userId}`);

            return res.status(200).json({
                success: true,
                count: payments.length,
                data: payments,
            });
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Get student payment history error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});

// Process refund (Admin only)
router.post("/refund", verifyToken, async(req, res) => {
    try {
        const { paymentId, reason } = req.body;
        const connection = await require('../config/database').getConnection();
        const userId = req.user.id;

        // Check if user is admin
        if (req.user.role !== 'admin') {
            connection.release();
            return res.status(403).json({ success: false, message: 'Admin access required' });
        }

        if (!paymentId || !reason) {
            connection.release();
            return res.status(400).json({ success: false, message: 'Payment ID and reason are required' });
        }

        console.log(`💳 Processing refund for payment ${paymentId}`);

        try {
            // Get payment details
            const [payments] = await connection.execute(
                'SELECT * FROM payments WHERE id = ?', [paymentId]
            );

            if (!payments || payments.length === 0) {
                connection.release();
                return res.status(404).json({ success: false, message: 'Payment not found' });
            }

            const payment = payments[0];

            if (payment.payment_status !== 'completed' && payment.payment_status !== 'PAID') {
                connection.release();
                return res.status(400).json({ success: false, message: 'Only completed payments can be refunded' });
            }

            // Update payment status to refunded
            const timestamp = new Date();
            await connection.execute(
                'UPDATE payments SET payment_status = ?, updated_at = ? WHERE id = ?', ['refunded', timestamp, paymentId]
            );

            // Remove enrollment if refund is successful
            const enrollment = await connection.execute(
                'SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?', [payment.user_id, payment.course_id]
            );

            if (enrollment[0] && enrollment[0].length > 0) {
                // Delete enrollment
                await connection.execute(
                    'DELETE FROM enrollments WHERE user_id = ? AND course_id = ?', [payment.user_id, payment.course_id]
                );

                // Decrease enrollment count
                await connection.execute(
                    'UPDATE courses SET enroll_count = enroll_count - 1 WHERE id = ? AND enroll_count > 0', [payment.course_id]
                );

                console.log(`✅ Removed enrollment for user ${payment.user_id} from course ${payment.course_id}`);
            }

            connection.release();

            console.log(`✅ Refund processed successfully for payment ${paymentId}`);

            return res.status(200).json({
                success: true,
                message: 'Refund processed successfully',
                data: {
                    paymentId,
                    amount: payment.amount,
                    reason,
                    refundedAt: timestamp,
                },
            });
        } catch (dbError) {
            connection.release();
            throw dbError;
        }
    } catch (error) {
        console.error('Refund processing error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});

module.exports = router;