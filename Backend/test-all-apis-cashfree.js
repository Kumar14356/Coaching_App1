#!/usr/bin/env node

/**
 * Comprehensive API Test Suite - All Endpoints
 * Tests Auth, Payments (Cashfree), Courses, Enrollments, and more
 */

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';
let adminToken = '';
let testUserId = '';
let testCourseId = 1;
let testPaymentId = '';

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

// ============================================
// ✅ HELPER FUNCTIONS
// ============================================

async function request(method, endpoint, body = null, token = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (body) options.body = JSON.stringify(body);
    if (token) options.headers.Authorization = `Bearer ${token}`;

    try {
        const res = await fetch(BASE_URL + endpoint, options);
        const json = await res.json();
        return { status: res.status, ...json };
    } catch (error) {
        return { status: 0, error: error.message };
    }
}

function log(message, status = 'info') {
    const timestamps = new Date().toLocaleTimeString();
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️ ',
        info: 'ℹ️ ',
        test: '🧪'
    };
    console.log(`[${timestamps}] ${icons[status]} ${message}`);
}

function logSection(title) {
    console.log(`\n${colors.cyan}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.blue}${title}${colors.reset}`);
    console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}\n`);
}

function logResult(testName, success, details = '') {
    if (success) {
        log(`✓ ${testName}${details ? ' - ' + details : ''}`, 'success');
    } else {
        log(`✗ ${testName}${details ? ' - ' + details : ''}`, 'error');
    }
}

// ============================================
// ✅ TEST CASES
// ============================================

async function testAllAPIs() {
    logSection('🧪 COMPREHENSIVE API TEST SUITE');

    try {
        // 1. Auth Tests
        await testAuth();

        // 2. Course Tests
        await testCourses();

        // 3. Enrollment Tests
        await testEnrollments();

        // 4. Payment Tests (Cashfree)
        await testPaymentsCashfree();

        // 5. Student Tests
        await testStudent();

        // 6. Admin Tests
        await testAdmin();

        logSection('✅ TEST SUITE COMPLETED');
        printSummary();
    } catch (error) {
        log('Fatal error during testing: ' + error.message, 'error');
    }
}

// ============================================
// AUTH TESTS
// ============================================

async function testAuth() {
    logSection('🔐 AUTHENTICATION TESTS');

    // Test 1: Register student
    log('Testing user registration...', 'test');
    const regRes = await request('POST', '/auth/register', {
        name: 'Cashfree Test Student',
        email: `student-${Date.now()}@test.com`,
        password: 'Test@123456',
        role: 'student',
    });

    if (regRes.success && regRes.data?.token) {
        authToken = regRes.data.token;
        testUserId = regRes.data.id;
        logResult('Student Registration', true, `User ID: ${testUserId}`);
    } else {
        logResult('Student Registration', false, regRes.message);
        return;
    }

    // Test 2: Login
    log('Testing user login...', 'test');
    const loginRes = await request('POST', '/auth/login', {
        email: regRes.data.email,
        password: 'Test@123456',
    });

    logResult('User Login', loginRes.success, loginRes.data?.token ? 'Token received' : '');

    // Test 3: Register admin
    log('Testing admin registration...', 'test');
    const adminRegRes = await request('POST', '/auth/register', {
        name: 'Admin User',
        email: `admin-${Date.now()}@test.com`,
        password: 'Admin@123456',
        role: 'admin',
    });

    if (adminRegRes.success) {
        adminToken = adminRegRes.data.token;
        logResult('Admin Registration', true);
    } else {
        logResult('Admin Registration', false);
    }

    // Test 3: Get current user profile
    log('Testing get current user...', 'test');
    const meRes = await request('GET', '/auth/me', null, authToken);
    logResult('Get Current User', meRes.success, meRes.data?.email);
}

// ============================================
// COURSE TESTS
// ============================================

async function testCourses() {
    logSection('📚 COURSE TESTS');

    // Test 1: Get all courses
    log('Fetching all courses...', 'test');
    const coursesRes = await request('GET', '/courses', null, authToken);
    logResult('Get All Courses', coursesRes.success, `${coursesRes.data?.length || 0} courses found`);

    // Test 2: Get course by ID
    log('Fetching specific course...', 'test');
    const courseRes = await request('GET', `/courses/${testCourseId}`, null, authToken);
    logResult('Get Course by ID', courseRes.success, courseRes.data?.title);

    // Test 3: Create course (Admin only)
    log('Creating new course...', 'test');
    const createCourseRes = await request('POST', '/courses', {
        title: 'Cashfree Integration Test Course',
        description: 'Test course for Cashfree payment integration',
        price: 499.99,
        isFree: false,
    }, adminToken);

    if (createCourseRes.success) {
        testCourseId = createCourseRes.data.id;
        logResult('Create Course', true, `Course ID: ${testCourseId}`);
    } else {
        logResult('Create Course', false, createCourseRes.message);
    }
}

// ============================================
// ENROLLMENT TESTS
// ============================================

async function testEnrollments() {
    logSection('📖 ENROLLMENT TESTS');

    // Test 1: Get enrollments
    log('Fetching user enrollments...', 'test');
    const enrollRes = await request('GET', '/enrollments/my-enrollments', null, authToken);
    logResult('Get My Enrollments', enrollRes.success, `${enrollRes.data?.length || 0} enrollments`);

    // Test 2: Get course enrollments (Admin)
    log('Fetching course enrollments...', 'test');
    const courseEnrollRes = await request('GET', `/enrollments/course/${testCourseId}`, null, adminToken);
    logResult('Get Course Enrollments', courseEnrollRes.success, `${courseEnrollRes.data?.length || 0} students`);
}

// ============================================
// CASHFREE PAYMENT TESTS
// ============================================

async function testPaymentsCashfree() {
    logSection('💳 CASHFREE PAYMENT TESTS');

    // Test 1: Create Cashfree Order
    log('Creating Cashfree payment order...', 'test');
    const createOrderRes = await request('POST', '/payments/create', {
        courseId: testCourseId,
        amount: 499.99,
        currency: 'INR',
    }, authToken);

    if (createOrderRes.success && createOrderRes.data?.cashfree_order_id) {
        const orderId = createOrderRes.data.cashfree_order_id;
        log(`Order ID: ${orderId}`, 'info');
        log(`Session ID: ${createOrderRes.data.payment_session_id}`, 'info');
        log(`Amount: ₹${createOrderRes.data.order_amount}`, 'info');
        logResult('Create Cashfree Order', true);
    } else {
        logResult('Create Cashfree Order', false, createOrderRes.message);
        return;
    }

    // Test 2: Get user payments
    log('Fetching user payments...', 'test');
    const paymentsRes = await request('GET', '/payments/my-payments', null, authToken);
    logResult('Get User Payments', paymentsRes.success, `${paymentsRes.data?.length || 0} payments`);

    if (paymentsRes.data && paymentsRes.data.length > 0) {
        testPaymentId = paymentsRes.data[0].id;

        // Test 3: Get payment details
        log('Fetching payment details...', 'test');
        const paymentRes = await request('GET', `/payments/${testPaymentId}`, null, authToken);
        logResult('Get Payment Details', paymentRes.success);

        // Test 4: Get payment status
        log('Fetching payment status...', 'test');
        const statusRes = await request('GET', `/payments/status/${testPaymentId}`, null, authToken);
        logResult('Get Payment Status', statusRes.success, `Status: ${statusRes.data?.status}`);
    }

    // Test 5: Get all payments (Admin)
    log('Fetching all payments (Admin)...', 'test');
    const allPaymentsRes = await request('GET', '/payments/admin/all-payments', null, adminToken);
    logResult('Get All Payments (Admin)', allPaymentsRes.success, `${allPaymentsRes.data?.length || 0} total payments`);
}

// ============================================
// STUDENT TESTS
// ============================================

async function testStudent() {
    logSection('👤 STUDENT PROFILE TESTS');

    // Test 1: Get student profile
    log('Fetching student profile...', 'test');
    const profileRes = await request('GET', `/students/${testUserId}`, null, authToken);
    logResult('Get Student Profile', profileRes.success);

    // Test 2: Update student profile
    log('Updating student profile...', 'test');
    const updateRes = await request('PUT', `/students/${testUserId}`, {
        name: 'Updated Test Student',
        bio: 'Cashfree payment integration test',
    }, authToken);
    logResult('Update Student Profile', updateRes.success);
}

// ============================================
// ADMIN TESTS
// ============================================

async function testAdmin() {
    logSection('👨‍💼 ADMIN TESTS');

    // Test 1: Get all users (Admin)
    log('Fetching all users (Admin)...', 'test');
    const usersRes = await request('GET', '/admin/users', null, adminToken);
    logResult('Get All Users (Admin)', usersRes.success, `${usersRes.data?.length || 0} users`);

    // Test 2: Update payment status (Admin)
    if (testPaymentId) {
        log('Updating payment status (Admin)...', 'test');
        const updatePaymentRes = await request('PUT', `/payments/${testPaymentId}/status`, {
            status: 'completed',
        }, adminToken);
        logResult('Update Payment Status (Admin)', updatePaymentRes.success);
    }

    // Test 3: Get admin dashboard stats
    log('Fetching admin dashboard stats...', 'test');
    const statsRes = await request('GET', '/admin/stats', null, adminToken);
    logResult('Get Admin Stats', statsRes.success);
}

// ============================================
// RESULTS SUMMARY
// ============================================

let testStats = {
    total: 0,
    passed: 0,
    failed: 0,
};

function printSummary() {
    logSection('📊 TEST SUMMARY');
    console.log(`
${colors.green}Total Tests: ${testStats.total}${colors.reset}
${colors.green}Passed: ${testStats.passed}${colors.reset}
${colors.red}Failed: ${testStats.failed}${colors.reset}
${colors.blue}Success Rate: ${((testStats.passed / testStats.total) * 100).toFixed(2)}%${colors.reset}
    `);

    if (testStats.failed === 0) {
        log('🎉 ALL TESTS PASSED!', 'success');
    } else {
        log(`⚠️  ${testStats.failed} test(s) failed`, 'warning');
    }
}

// Override logResult to track stats
const originalLogResult = logResult;
// eslint-disable-next-line no-func-assign
logResult = function(testName, success, details = '') {
    testStats.total++;
    if (success) testStats.passed++;
    else testStats.failed++;
    originalLogResult(testName, success, details);
};

// ============================================
// RUN TESTS
// ============================================

console.clear();
log('🚀 Starting API Test Suite...', 'info');
testAllAPIs().catch(err => {
    log('Test suite error: ' + err.message, 'error');
    process.exit(1);
});
