const http = require('http');

const BASE_URL = 'http://localhost:5000';

// Helper function to make HTTP requests
function makeRequest(method, path, data = null, headers = {}) {
    return new Promise((resolve, reject) => {
        const url = new URL(BASE_URL + path);
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...headers,
            },
        };

        const req = http.request(url, options, (res) => {
            let body = '';
            res.on('data', (chunk) => (body += chunk));
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    resolve({ status: res.statusCode, data: parsed });
                } catch {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

// Test suite
async function runTests() {
    console.log('🧪 Starting API Tests...\n');
    let testsPassed = 0;
    let testsFailed = 0;

    try {
        // Test 1: Health Check
        console.log('1️⃣  Testing Health Check Endpoint');
        try {
            const result = await makeRequest('GET', '/api/health');
            if (result.status === 200 && result.data.success) {
                console.log('✅ Health Check: PASSED\n');
                testsPassed++;
            } else {
                console.log('❌ Health Check: FAILED\n');
                testsFailed++;
            }
        } catch (error) {
            console.log(`❌ Health Check: ERROR - ${error.message}\n`);
            testsFailed++;
        }

        // Test 2: Get All Courses
        console.log('2️⃣  Testing Get All Courses');
        try {
            const result = await makeRequest('GET', '/api/courses');
            if (result.status === 200) {
                console.log(`✅ Get All Courses: PASSED (Found ${result.data.data?.length || 0} courses)\n`);
                testsPassed++;
            } else {
                console.log('❌ Get All Courses: FAILED\n');
                testsFailed++;
            }
        } catch (error) {
            console.log(`❌ Get All Courses: ERROR - ${error.message}\n`);
            testsFailed++;
        }

        // Test 3: Get Carousel Courses
        console.log('3️⃣  Testing Get Carousel Courses');
        try {
            const result = await makeRequest('GET', '/api/courses/carousel');
            if (result.status === 200) {
                console.log(`✅ Get Carousel Courses: PASSED (Found ${result.data.data?.length || 0} courses)\n`);
                testsPassed++;
            } else {
                console.log('❌ Get Carousel Courses: FAILED\n');
                testsFailed++;
            }
        } catch (error) {
            console.log(`❌ Get Carousel Courses: ERROR - ${error.message}\n`);
            testsFailed++;
        }

        // Test 4: Get Top Courses
        console.log('4️⃣  Testing Get Top Courses');
        try {
            const result = await makeRequest('GET', '/api/courses/top');
            if (result.status === 200) {
                console.log(`✅ Get Top Courses: PASSED (Found ${result.data.data?.length || 0} courses)\n`);
                testsPassed++;
            } else {
                console.log('❌ Get Top Courses: FAILED\n');
                testsFailed++;
            }
        } catch (error) {
            console.log(`❌ Get Top Courses: ERROR - ${error.message}\n`);
            testsFailed++;
        }

        // Test 5: Register User
        console.log('5️⃣  Testing User Registration');
        try {
            const userData = {
                name: `Test Student ${Date.now()}`,
                email: `student${Date.now()}@test.com`,
                password: 'Test@1234',
                role: 'student',
            };
            const result = await makeRequest('POST', '/api/auth/register', userData);
            if (result.status === 201 || result.status === 200) {
                console.log(`✅ User Registration: PASSED\n`);
                testsPassed++;
                global.studentToken = result.data.data ?.token;
            } else {
                console.log(`⚠️  User Registration: ${result.data.message}\n`);
                testsFailed++;
            }
        } catch (error) {
            console.log(`❌ User Registration: ERROR - ${error.message}\n`);
            testsFailed++;
        }

        // Test 6: Login User
        console.log('6️⃣  Testing User Login');
        try {
            const loginData = {
                email: `admin@coaching.com`,
                password: `Admin@1234`,
            };
            const result = await makeRequest('POST', '/api/auth/login', loginData);
            if (result.status === 200 && result.data.data ?.token) {
                console.log(`✅ User Login: PASSED\n`);
                testsPassed++;
                global.adminToken = result.data.data.token;
            } else {
                console.log(`⚠️  User Login: ${result.data.message}\n`);
                testsFailed++;
            }
        } catch (error) {
            console.log(`❌ User Login: ERROR - ${error.message}\n`);
            testsFailed++;
        }

        // Test 7: Get Top Students (Leaderboard)
        console.log('7️⃣  Testing Get Top Students');
        try {
            const result = await makeRequest('GET', '/api/students/top');
            if (result.status === 200) {
                console.log(`✅ Get Top Students: PASSED (Found ${result.data.data?.length || 0} students)\n`);
                testsPassed++;
            } else {
                console.log('❌ Get Top Students: FAILED\n');
                testsFailed++;
            }
        } catch (error) {
            console.log(`❌ Get Top Students: ERROR - ${error.message}\n`);
            testsFailed++;
        }

        // Test 8: Get Current User (with token)
        if (global.studentToken) {
            console.log('8️⃣  Testing Get Current User');
            try {
                const result = await makeRequest('GET', '/api/auth/me', null, {
                    Authorization: `Bearer ${global.studentToken}`,
                });
                if (result.status === 200) {
                    console.log(`✅ Get Current User: PASSED\n`);
                    testsPassed++;
                } else {
                    console.log('❌ Get Current User: FAILED\n');
                    testsFailed++;
                }
            } catch (error) {
                console.log(`❌ Get Current User: ERROR - ${error.message}\n`);
                testsFailed++;
            }
        }

        // Test 9: Invalid Route (404)
        console.log('9️⃣  Testing 404 Error Handling');
        try {
            const result = await makeRequest('GET', '/api/invalid-route');
            if (result.status === 404) {
                console.log(`✅ 404 Error Handling: PASSED\n`);
                testsPassed++;
            } else {
                console.log('❌ 404 Error Handling: FAILED\n');
                testsFailed++;
            }
        } catch (error) {
            console.log(`❌ 404 Error Handling: ERROR - ${error.message}\n`);
            testsFailed++;
        }

    } catch (error) {
        console.error('Test suite error:', error);
    }

    // Summary
    console.log('\n========================================');
    console.log('📊 TEST SUMMARY');
    console.log('========================================');
    console.log(`✅ Passed: ${testsPassed}`);
    console.log(`❌ Failed: ${testsFailed}`);
    console.log(`📈 Total: ${testsPassed + testsFailed}`);
    console.log(`🎯 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(2)}%\n`);

    process.exit(testsFailed > 0 ? 1 : 0);
}

// Run tests
runTests().catch(console.error);
