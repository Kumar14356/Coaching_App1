const express = require("express");
const router = express.Router();
const fetch = require('node-fetch');
const crypto = require('crypto');

// Cashfree API endpoint
const CASHFREE_API_URL = "https://sandbox.cashfree.com/pg/orders";

router.post("/create-order", async(req, res) => {
    try {
        const { orderAmount, customerEmail, customerPhone, customerName } = req.body;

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
                return_url: process.env.FRONTEND_URL + "/payment-success?order_id={order_id}",
                notify_url: process.env.BACKEND_URL + "/api/payment/webhook",
            },
        };

        console.log("📦 Creating Cashfree order:", orderId);

        // Call Cashfree API
        const response = await fetch(CASHFREE_API_URL, {
            method: "POST",
            headers: {
                "x-api-version": "2023-08-01",
                "x-client-id": process.env.CASHFREE_APP_ID,
                "x-client-secret": process.env.CASHFREE_SECRET_KEY,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(orderData),
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("❌ Cashfree API Error:", data);
            return res.status(400).json({
                error: "Failed to create order",
                details: data.message || data.error
            });
        }

        console.log("✅ Order created:", data);

        // Return the payment session URL
        res.json({
            order_id: data.order_id,
            payment_session_id: data.payment_session_id,
            redirect_url: data.payment_session_id, // Some SDKs use this name
        });

    } catch (error) {
        console.error("❌ Error creating order:", error);
        res.status(500).json({
            error: "Error creating order",
            details: error.message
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

module.exports = router;