const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/auth';

const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
};

async function testForgotPasswordAPI() {
    console.log(`\n${colors.cyan}${colors.bright}=== FORGOT PASSWORD API TEST ===${colors.reset}\n`);

    try {
        // Test 1: Request password reset for valid email
        console.log(`${colors.yellow}Test 1: Request password reset${colors.reset}`);
        const resetResponse = await axios.post(`${BASE_URL}/forgot-password`, {
            email: 'student1@example.com',
        });
        console.log(`${colors.green}✅ Success:${colors.reset}`, resetResponse.data.message);
        console.log(`Response:`, JSON.stringify(resetResponse.data, null, 2));

        // Test 2: Request password reset for non-existent email (should still succeed for security)
        console.log(`\n${colors.yellow}Test 2: Request reset for non-existent email${colors.reset}`);
        const nonExistentResponse = await axios.post(`${BASE_URL}/forgot-password`, {
            email: 'nonexistent@example.com',
        });
        console.log(`${colors.green}✅ Success:${colors.reset}`, nonExistentResponse.data.message);
        console.log(`Response:`, JSON.stringify(nonExistentResponse.data, null, 2));

        // Test 3: Request without email
        console.log(`\n${colors.yellow}Test 3: Request without email (should fail)${colors.reset}`);
        try {
            await axios.post(`${BASE_URL}/forgot-password`, {});
        } catch (error) {
            console.log(`${colors.green}✅ Expected error:${colors.reset}`, error.response.data.message);
        }

        // Test 4: Verify reset token
        console.log(`\n${colors.yellow}Test 4: Verify reset token with invalid token${colors.reset}`);
        try {
            await axios.post(`${BASE_URL}/verify-reset-token`, {
                token: 'invalid-token-12345',
            });
        } catch (error) {
            console.log(`${colors.green}✅ Expected error:${colors.reset}`, error.response.data.message);
        }

        // Test 5: Try to reset password with mismatched passwords
        console.log(`\n${colors.yellow}Test 5: Reset password with mismatched passwords${colors.reset}`);
        try {
            await axios.post(`${BASE_URL}/reset-password`, {
                token: 'some-token',
                newPassword: 'password123',
                confirmPassword: 'password456',
            });
        } catch (error) {
            console.log(`${colors.green}✅ Expected error:${colors.reset}`, error.response.data.message);
        }

        // Test 6: Try to reset password with short password
        console.log(`\n${colors.yellow}Test 6: Reset password with short password${colors.reset}`);
        try {
            await axios.post(`${BASE_URL}/reset-password`, {
                token: 'some-token',
                newPassword: 'pass',
                confirmPassword: 'pass',
            });
        } catch (error) {
            console.log(`${colors.green}✅ Expected error:${colors.reset}`, error.response.data.message);
        }

        console.log(`\n${colors.green}${colors.bright}✅ All tests completed!${colors.reset}\n`);

    } catch (error) {
        if (error.response) {
            console.log(`${colors.red}❌ Error:${colors.reset}`, error.response.data);
        } else if (error.code === 'ECONNREFUSED') {
            console.log(`${colors.red}❌ Connection Error:${colors.reset} Backend server not running on ${BASE_URL}`);
        } else {
            console.log(`${colors.red}❌ Error:${colors.reset}`, error.message);
        }
    }
}

// Run tests
testForgotPasswordAPI();