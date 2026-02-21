const http = require('http');
const fs = require('fs');

const BASE_URL = 'http://localhost:5000';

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

async function runComprehensiveTests() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║       🧪 COMPREHENSIVE API TEST SUITE 🧪                    ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    const report = {
        timestamp: new Date().toISOString(),
        baseUrl: BASE_URL,
        endpoints: [],
    };

    let testsPassed = 0;
    let testsFailed = 0;

    const tests = [{
            name: 'Health Check',
            method: 'GET',
            path: '/api/health',
            shouldPass: true,
        },
        {
            name: 'Get All Courses (Public)',
            method: 'GET',
            path: '/api/courses',
            shouldPass: true,
        },
        {
            name: 'Get Carousel Courses (Featured)',
            method: 'GET',
            path: '/api/courses/carousel',
            shouldPass: true,
        },
        {
            name: 'Get Top Courses (By Enrollment)',
            method: 'GET',
            path: '/api/courses/top',
            shouldPass: true,
        },
        {
            name: 'Get Course by ID',
            method: 'GET',
            path: '/api/courses/1',
            shouldPass: true,
        },
        {
            name: 'Get Top Students (Leaderboard)',
            method: 'GET',
            path: '/api/students/top',
            shouldPass: true,
        },
        {
            name: '404 - Invalid Route',
            method: 'GET',
            path: '/api/invalid-endpoint-xyz',
            shouldPass: false,
            expectedStatus: 404,
        },
    ];

    for (let i = 0; i < tests.length; i++) {
        const test = tests[i];
        console.log(`${String(i + 1).padStart(2, ' ')}. Testing: ${test.name}`);
        console.log(`    Method: ${test.method} | Path: ${test.path}`);

        try {
            const result = await makeRequest(test.method, test.path);
            const endpoint = {
                testNumber: i + 1,
                name: test.name,
                method: test.method,
                path: test.path,
                status: result.status,
                success: false,
            };

            if (test.expectedStatus) {
                if (result.status === test.expectedStatus) {
                    console.log(`    ✅ Status ${result.status} (as expected)\n`);
                    testsPassed++;
                    endpoint.success = true;
                } else {
                    console.log(`    ❌ Expected status ${test.expectedStatus}, got ${result.status}\n`);
                    testsFailed++;
                }
            } else if (test.shouldPass) {
                if (result.status === 200) {
                    const itemCount = result.data.data ?.length || 'N/A';
                    console.log(`    ✅ Status 200 | Data: ${itemCount} items\n`);
                    testsPassed++;
                    endpoint.success = true;
                    endpoint.dataCount = itemCount;
                } else {
                    console.log(`    ❌ Expected status 200, got ${result.status}\n`);
                    testsFailed++;
                }
            }

            report.endpoints.push(endpoint);
        } catch (error) {
            console.log(`    ❌ Error: ${error.message}\n`);
            testsFailed++;
            report.endpoints.push({
                testNumber: i + 1,
                name: test.name,
                method: test.method,
                path: test.path,
                error: error.message,
                success: false,
            });
        }
    }

    // Protected endpoint tests
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🔐 PROTECTED ENDPOINTS TEST (Without Token)');
    console.log('═══════════════════════════════════════════════════════════\n');

    const protectedTests = [{
            name: 'Get Current User (No Token)',
            method: 'GET',
            path: '/api/auth/me',
            expectError: true,
        },
        {
            name: 'Enroll Course (No Token)',
            method: 'POST',
            path: '/api/enroll/1',
            expectError: true,
        },
    ];

    for (let i = 0; i < protectedTests.length; i++) {
        const test = protectedTests[i];
        console.log(`${String(tests.length + i + 1).padStart(2, ' ')}. Testing: ${test.name}`);
        console.log(`    Method: ${test.method} | Path: ${test.path}`);

        try {
            const result = await makeRequest(test.method, test.path);
            if (result.status >= 400) {
                console.log(`    ✅ Correctly returned ${result.status} (protected)\n`);
                testsPassed++;
            } else {
                console.log(`    ❌ Should be protected but returned ${result.status}\n`);
                testsFailed++;
            }
        } catch (error) {
            console.log(`    ❌ Error: ${error.message}\n`);
            testsFailed++;
        }
    }

    // Summary
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 FINAL TEST REPORT');
    console.log('═══════════════════════════════════════════════════════════\n');

    const totalTests = testsPassed + testsFailed;
    const successRate = ((testsPassed / totalTests) * 100).toFixed(2);

    console.log(`Total Tests Run: ${totalTests}`);
    console.log(`✅ Passed: ${testsPassed}`);
    console.log(`❌ Failed: ${testsFailed}`);
    console.log(`🎯 Success Rate: ${successRate}%\n`);

    if (successRate >= 90) {
        console.log('🎉 EXCELLENT! Most APIs are working correctly!\n');
    } else if (successRate >= 70) {
        console.log('✅ GOOD! Most APIs are functional with minor issues.\n');
    } else {
        console.log('⚠️  NEEDS ATTENTION! Several APIs need review.\n');
    }

    console.log('═══════════════════════════════════════════════════════════\n');

    report.summary = {
        totalTests,
        passed: testsPassed,
        failed: testsFailed,
        successRate: parseFloat(successRate),
    };

    // Save report
    try {
        fs.writeFileSync(
            'api-test-report.json',
            JSON.stringify(report, null, 2)
        );
        console.log('📄 Detailed report saved to: api-test-report.json\n');
    } catch (err) {
        console.log('Could not save report:', err.message);
    }

    return testsFailed === 0 ? 0 : 1;
}

runComprehensiveTests()
    .then((code) => {
        process.exit(code);
    })
    .catch((error) => {
        console.error('Test suite fatal error:', error);
        process.exit(1);
    });
