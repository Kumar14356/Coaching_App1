#!/usr/bin/env node

const http = require('http');

console.log('Testing Cashfree Payment API...\n');

const testData = {
    orderAmount: 499,
    customerName: 'Test User',
    customerEmail: 'test@gmail.com',
    customerPhone: '9999999999'
};

const postData = JSON.stringify(testData);

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/payment/create-order',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

const req = http.request(options, (res) => {
    let data = '';

    console.log(`STATUS: ${res.statusCode}`);
    console.log(`HEADERS: ${JSON.stringify(res.headers)}\n`);

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const parsed = JSON.parse(data);
            console.log('Response:');
            console.log(JSON.stringify(parsed, null, 2));

            if (parsed.payment_session_id) {
                console.log('\n✅ PAYMENT SESSION CREATED SUCCESSFULLY!');
                console.log('Session ID:', parsed.payment_session_id);
                console.log('\nRedirect URL:', parsed.payment_session_id);
            } else {
                console.log('\n❌ No payment session returned!');
            }
        } catch (e) {
            console.log('Response (raw):', data);
        }
    });
});

req.on('error', (e) => {
    console.error(`❌ ERROR: ${e.message}`);
    process.exit(1);
});

console.log('Sending test request...\n');
req.write(postData);
req.end();