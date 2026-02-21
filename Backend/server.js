require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const https = require('https');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files with proper MIME types and headers
app.use('/uploads', (req, res, next) => {
    console.log('📁 Static file request:', req.path);
    next();
}, express.static(path.join(__dirname, 'uploads'), {
    setHeaders: (res, filePath) => {
        console.log('📤 Serving file:', filePath);
        // Set proper MIME types for images
        if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
            res.setHeader('Content-Type', 'image/jpeg');
        } else if (filePath.endsWith('.png')) {
            res.setHeader('Content-Type', 'image/png');
        } else if (filePath.endsWith('.gif')) {
            res.setHeader('Content-Type', 'image/gif');
        } else if (filePath.endsWith('.webp')) {
            res.setHeader('Content-Type', 'image/webp');
        } else if (filePath.endsWith('.mp4') || filePath.endsWith('.webm') || filePath.endsWith('.avi') || filePath.endsWith('.mov')) {
            res.setHeader('Content-Type', 'video/mp4');
        } else if (filePath.endsWith('.pdf')) {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'inline');
        }
        // Allow access from all origins
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
        res.setHeader('Cache-Control', 'public, max-age=3600');
    }
}));
// Serve test frontend pages (manual test harness)
app.use('/test', express.static(path.join(__dirname, 'test_frontend')));
// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/enroll', require('./routes/enrollments'));
app.use('/api/videos', require('./routes/videos'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api/students', require('./routes/students'));
app.use('/api/sliders', require('./routes/sliders'));
app.use('/api/support', require('./routes/support'));
app.use('/api/notifications', require('./routes/notifications'));
// Admin routes
app.use('/api/admin', require('./routes/admin'));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString(),
    });
});

// Backwards-compatible alias: /api/payments/verify?order_id=...
app.get('/api/payments/verify', (req, res) => {
    const orderId = req.query.order_id || req.query.orderId;
    if (!orderId) return res.status(400).json({ success: false, message: 'Missing query param: order_id' });

    const options = {
        hostname: 'sandbox.cashfree.com',
        path: `/pg/orders/${orderId}`,
        method: 'GET',
        headers: {
            'x-api-version': '2023-08-01',
            'x-client-id': process.env.CASHFREE_APP_ID,
            'x-client-secret': process.env.CASHFREE_SECRET_KEY,
        },
    };

    const request = https.request(options, (response) => {
        let data = '';
        response.on('data', (chunk) => { data += chunk; });
        response.on('end', () => {
            try {
                const orderData = JSON.parse(data);

                // Extract payment_method from multiple possible locations
                let paymentMethod = 'UPI'; // Default to UPI
                if (orderData.settlements && orderData.settlements[0] && orderData.settlements[0].payment_method) {
                    paymentMethod = orderData.settlements[0].payment_method;
                } else if (orderData.payment_method) {
                    paymentMethod = orderData.payment_method;
                } else if (orderData.paymentMethod) {
                    paymentMethod = orderData.paymentMethod;
                } else if (orderData.payments && orderData.payments[0] && orderData.payments[0].payment_method) {
                    paymentMethod = orderData.payments[0].payment_method;
                }

                return res.json({
                    success: true,
                    order_id: orderData.order_id,
                    order_status: orderData.order_status,
                    order_amount: orderData.order_amount,
                    payment_method: paymentMethod,
                    customer_details: orderData.customer_details,
                });
            } catch (e) {
                console.error('❌ Parse error (payments/verify alias):', e);
                return res.status(500).json({ success: false, message: 'Error parsing order data', details: e.message });
            }
        });
    });

    request.on('error', (error) => {
        console.error('❌ Request error (payments/verify alias):', error);
        return res.status(500).json({ success: false, message: 'Error fetching order', details: error.message });
    });

    request.end();
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;