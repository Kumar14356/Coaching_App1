const nodemailer = require('nodemailer');

// Create email transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASSWORD || 'your-app-password',
    },
});

// Send forgot password email
exports.sendForgotPasswordEmail = async(email, resetToken, resetLink) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER || 'noreply@coachingapp.com',
            to: email,
            subject: 'Password Reset Request - Coaching App',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 10px 10px 0 0; color: white;">
                        <h2 style="margin: 0;">Password Reset Request</h2>
                    </div>
                    <div style="padding: 30px; background: #f9f9f9; border: 1px solid #ddd; border-top: none;">
                        <p style="color: #333; font-size: 16px;">Hi,</p>
                        <p style="color: #666; font-size: 15px; line-height: 1.6;">
                            We received a request to reset your password. Click the button below to set a new password:
                        </p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${resetLink}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                                Reset Your Password
                            </a>
                        </div>
                        <p style="color: #666; font-size: 14px;">
                            Or copy this link: <a href="${resetLink}" style="color: #667eea;">${resetLink}</a>
                        </p>
                        <p style="color: #666; font-size: 14px; margin-top: 20px;">
                            This link will expire in 1 hour.
                        </p>
                        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                        <p style="color: #999; font-size: 13px;">
                            If you didn't request this, please ignore this email or <a href="mailto:support@coachingapp.com" style="color: #667eea;">contact support</a>.
                        </p>
                    </div>
                    <div style="background: #333; padding: 15px; text-align: center; color: #999; font-size: 12px; border-radius: 0 0 10px 10px;">
                        <p style="margin: 0;">© 2026 Coaching App. All rights reserved.</p>
                    </div>
                </div>
            `,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Password reset email sent:', info.messageId);
        return true;
    } catch (error) {
        console.error('❌ Error sending email:', error.message);
        throw error;
    }
};

// Send password reset confirmation email
exports.sendPasswordResetConfirmation = async(email, userName) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER || 'noreply@coachingapp.com',
            to: email,
            subject: 'Password Changed Successfully - Coaching App',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 10px 10px 0 0; color: white;">
                        <h2 style="margin: 0;">✅ Password Changed</h2>
                    </div>
                    <div style="padding: 30px; background: #f9f9f9; border: 1px solid #ddd; border-top: none;">
                        <p style="color: #333; font-size: 16px;">Hi ${userName},</p>
                        <p style="color: #666; font-size: 15px; line-height: 1.6;">
                            Your password has been successfully reset. You can now log in with your new password.
                        </p>
                        <div style="background: #e8f4f8; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0;">
                            <p style="color: #333; margin: 0; font-size: 14px;">
                                <strong>💡 Tip:</strong> Keep your password safe and secure. Don't share it with anyone.
                            </p>
                        </div>
                        <p style="color: #666; font-size: 14px; margin-top: 20px;">
                            If this wasn't you, <a href="mailto:support@coachingapp.com" style="color: #667eea;">contact support</a> immediately.
                        </p>
                    </div>
                    <div style="background: #333; padding: 15px; text-align: center; color: #999; font-size: 12px; border-radius: 0 0 10px 10px;">
                        <p style="margin: 0;">© 2026 Coaching App. All rights reserved.</p>
                    </div>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Password reset confirmation email sent to:', email);
        return true;
    } catch (error) {
        console.error('❌ Error sending confirmation email:', error.message);
        throw error;
    }
};

// Send OTP email for password reset
exports.sendOTPEmail = async(email, otp, userName) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER || 'noreply@coachingapp.com',
            to: email,
            subject: '🔐 Your Password Reset OTP - Coaching App',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; color: white; text-align: center;">
                        <h2 style="margin: 0; font-size: 24px;">🔐 Your OTP</h2>
                        <p style="margin: 8px 0 0 0; opacity: 0.9;">Password Reset Code</p>
                    </div>
                    
                    <div style="padding: 40px 30px; background: #f9f9f9; border: 1px solid #ddd; border-top: none;">
                        <p style="color: #333; font-size: 16px; margin: 0 0 20px 0;">Hi ${userName},</p>
                        
                        <p style="color: #666; font-size: 15px; margin: 0 0 30px 0; line-height: 1.6;">
                            You requested a password reset for your account. Use this one-time password (OTP) to reset your password:
                        </p>
                        
                        <div style="text-align: center; margin: 30px 0;">
                            <div style="display: inline-block; background: white; border: 2px solid #667eea; border-radius: 8px; padding: 20px 40px;">
                                <p style="color: #667eea; font-size: 14px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 2px;">Your OTP</p>
                                <p style="color: #667eea; font-size: 40px; font-weight: bold; margin: 0; letter-spacing: 5px;">${otp}</p>
                                <p style="color: #999; font-size: 12px; margin: 10px 0 0 0;">Valid for 10 minutes</p>
                            </div>
                        </div>
                        
                        <p style="color: #999; font-size: 13px; margin: 20px 0; text-align: center;">
                            ⏰ This OTP will expire in 10 minutes
                        </p>
                        
                        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px;">
                            <p style="color: #856404; margin: 0; font-size: 13px;">
                                <strong>⚠️ Security Reminder:</strong> Never share this OTP with anyone. Our team will never ask for your OTP.
                            </p>
                        </div>
                        
                        <p style="color: #666; font-size: 13px; margin: 20px 0 0 0;">
                            If you didn't request this, please <a href="mailto:support@coachingapp.com" style="color: #667eea;">contact support</a> immediately.
                        </p>
                    </div>
                    
                    <div style="background: #333; padding: 15px; text-align: center; color: #999; font-size: 12px; border-radius: 0 0 10px 10px;">
                        <p style="margin: 0;">© 2026 Coaching App. All rights reserved.</p>
                    </div>
                </div>
            `,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ OTP email sent:', info.messageId);
        return true;
    } catch (error) {
        console.error('❌ Error sending OTP email:', error.message);
        throw error;
    }
};

// Verify transporter connection
exports.verifyEmailConfig = async() => {
    try {
        await transporter.verify();
        console.log('✅ Email service configured successfully');
        return true;
    } catch (error) {
        console.error('❌ Email service configuration error:', error.message);
        return false;
    }
};

module.exports = exports;