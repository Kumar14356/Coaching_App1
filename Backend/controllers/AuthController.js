const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const UserModel = require('../models/UserModel');
const emailService = require('../utils/emailService');

// Register
exports.register = async(req, res) => {
    try {
        const { name, email, password } = req.body;
        // Force role to 'student' for all signups
        const role = 'student';

        // Check if email already exists
        const emailExists = await UserModel.emailExists(email);
        if (emailExists) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered',
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const userId = await UserModel.create(name, email, hashedPassword, role);

        // Generate JWT
        const token = jwt.sign({ id: userId, email, role },
            process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                id: userId,
                name,
                email,
                role,
                token,
            },
        });
    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during registration',
            error: error.message,
        });
    }
};

// Login
exports.login = async(req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await UserModel.getByEmail(email);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        // Compare passwords
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        // Generate JWT
        const token = jwt.sign({ id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        const profile_image = user.profile_image && !user.profile_image.startsWith('/uploads') ?
            `/uploads/profile/${user.profile_image}` :
            user.profile_image;

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profile_image,
                token,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during login',
            error: error.message,
        });
    }
};

// Get current user
exports.getCurrentUser = async(req, res) => {
    try {
        const user = await UserModel.getById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        // Normalize profile_image to full uploads path if stored as filename
        if (user.profile_image && !user.profile_image.startsWith('/uploads')) {
            user.profile_image = `/uploads/profile/${user.profile_image}`;
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        console.error('Get current user error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// Update current user's profile
exports.updateProfile = async(req, res) => {
    try {
        const id = req.user.id;
        const profile_image = req.file ? `/uploads/profile/${req.file.filename}` : req.body.profile_image || null;
        const { name, father_name, phone, address, college, education } = req.body;

        const ok = await UserModel.updateProfile(id, { name, father_name, phone, address, college, education, profile_image });
        if (!ok) return res.status(404).json({ success: false, message: 'User not found or not updated' });

        const user = await UserModel.getById(id);
        return res.status(200).json({ success: true, message: 'Profile updated', data: user });
    } catch (error) {
        console.error('Update profile error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Forgot Password - Send reset email
exports.forgotPassword = async(req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required',
            });
        }

        // Check if user exists
        const user = await UserModel.getByEmail(email);
        if (!user) {
            // Don't reveal if email exists or not (security best practice)
            return res.status(200).json({
                success: true,
                message: 'If the email exists in our system, a password reset link has been sent',
            });
        }

        // Generate reset token (1 hour validity)
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Save token to database
        await UserModel.setPasswordResetToken(email, resetTokenHash, expiresAt);

        // Generate reset link
        const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

        try {
            // Send email
            await emailService.sendForgotPasswordEmail(email, resetToken, resetLink);
        } catch (emailError) {
            console.error('Email sending failed:', emailError.message);
            // Still return success for UX, but log the error
        }

        return res.status(200).json({
            success: true,
            message: 'If the email exists in our system, a password reset link has been sent',
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during password reset request',
            error: error.message,
        });
    }
};

// Reset Password - Verify token and update password
exports.resetPassword = async(req, res) => {
    try {
        const { token, newPassword, confirmPassword } = req.body;

        if (!token || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Token, new password and confirm password are required',
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match',
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long',
            });
        }

        // Hash the token to find the user
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

        // Find user with valid reset token
        const user = await UserModel.getByResetToken(tokenHash);
        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token',
            });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update password and clear token
        const updated = await UserModel.updatePasswordAndClearToken(user.id, hashedPassword);
        if (!updated) {
            return res.status(500).json({
                success: false,
                message: 'Failed to update password',
            });
        }

        try {
            // Send confirmation email
            await emailService.sendPasswordResetConfirmation(user.email, user.name);
        } catch (emailError) {
            console.error('Confirmation email sending failed:', emailError.message);
        }

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully. You can now log in with your new password',
        });
    } catch (error) {
        console.error('Reset password error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during password reset',
            error: error.message,
        });
    }
};

// Verify Reset Token - Check if token is valid
exports.verifyResetToken = async(req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Token is required',
            });
        }

        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        const user = await UserModel.getByResetToken(tokenHash);

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Token is valid',
            data: {
                email: user.email,
            },
        });
    } catch (error) {
        console.error('Verify token error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during token verification',
            error: error.message,
        });
    }
};

// Send OTP for password reset
exports.sendPasswordResetOTP = async(req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required',
            });
        }

        // Check if user exists
        const user = await UserModel.getByEmail(email);
        if (!user) {
            return res.status(200).json({
                success: true,
                message: 'If the email exists in our system, a password reset OTP has been sent',
            });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Save OTP to database
        await UserModel.setPasswordResetOTP(email, otp, expiresAt);

        try {
            // Send OTP via email
            await emailService.sendOTPEmail(email, otp, user.name);
        } catch (emailError) {
            console.error('Email sending failed:', emailError.message);
            // Continue even if email fails (for testing)
        }

        // For testing - log OTP (remove in production)
        if (process.env.NODE_ENV === 'development') {
            console.log(`📧 OTP for ${email}: ${otp}`);
        }

        return res.status(200).json({
            success: true,
            message: 'If the email exists in our system, a password reset OTP has been sent',
        });
    } catch (error) {
        console.error('Send OTP error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during OTP sending',
            error: error.message,
        });
    }
};

// Verify OTP
exports.verifyPasswordResetOTP = async(req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Email and OTP are required',
            });
        }

        if (otp.length !== 6) {
            return res.status(400).json({
                success: false,
                message: 'OTP must be 6 digits',
            });
        }

        // Check OTP attempts (max 5 attempts)
        const attempts = await UserModel.getOTPAttempts(email);
        if (attempts >= 5) {
            return res.status(429).json({
                success: false,
                message: 'Too many failed OTP attempts. Please request a new OTP.',
            });
        }

        // Verify OTP
        const user = await UserModel.verifyOTP(email, otp);
        if (!user) {
            await UserModel.incrementOTPAttempts(email);
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP',
            });
        }

        // OTP verified - clear it and reset attempts
        await UserModel.clearOTP(email);

        return res.status(200).json({
            success: true,
            message: 'OTP verified successfully',
            data: {
                email: user.email,
                verified: true,
            },
        });
    } catch (error) {
        console.error('Verify OTP error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during OTP verification',
            error: error.message,
        });
    }
};

// Reset password with OTP (after OTP verification)
exports.resetPasswordWithOTP = async(req, res) => {
    try {
        const { email, newPassword, confirmPassword } = req.body;

        if (!email || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Email, new password and confirm password are required',
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match',
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long',
            });
        }

        // Get user
        const user = await UserModel.getByEmail(email);
        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'User not found',
            });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update password
        const updated = await UserModel.updatePassword(email, hashedPassword);
        if (!updated) {
            return res.status(500).json({
                success: false,
                message: 'Failed to update password',
            });
        }

        try {
            // Send confirmation email
            await emailService.sendPasswordResetConfirmation(email, user.name);
        } catch (emailError) {
            console.error('Confirmation email sending failed:', emailError.message);
        }

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully. You can now log in with your new password',
        });
    } catch (error) {
        console.error('Reset password error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error during password reset',
            error: error.message,
        });
    }
};