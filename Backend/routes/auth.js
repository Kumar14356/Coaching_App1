const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const { verifyToken } = require('../middleware/auth');
const {
    handleValidationErrors,
    validateRegister,
    validateLogin,
} = require('../middleware/validation');

// Register
router.post(
    '/register',
    validateRegister,
    handleValidationErrors,
    AuthController.register
);

// Login
router.post(
    '/login',
    validateLogin,
    handleValidationErrors,
    AuthController.login
);

// Forgot Password - Request password reset
router.post('/forgot-password', AuthController.forgotPassword);

// Reset Password - Verify token and reset password
router.post('/reset-password', AuthController.resetPassword);

// Verify Reset Token - Check if token is valid
router.post('/verify-reset-token', AuthController.verifyResetToken);

// OTP-based Password Reset
router.post('/send-otp', AuthController.sendPasswordResetOTP);
router.post('/verify-otp', AuthController.verifyPasswordResetOTP);
router.post('/reset-password-otp', AuthController.resetPasswordWithOTP);

// Get current user
router.get('/me', verifyToken, AuthController.getCurrentUser);

// Update current user profile
const { uploadProfile } = require('../config/multer');
router.put('/me', verifyToken, uploadProfile.single('profile_image'), AuthController.updateProfile);

module.exports = router;