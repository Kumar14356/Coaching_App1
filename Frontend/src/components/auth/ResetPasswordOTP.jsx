import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

  .reset-otp-container {
    --primary: #6366f1;
    --primary-dark: #4f46e5;
    --primary-light: #e0e1ff;
    --surface: #ffffff;
    --border: #e4e9f7;
    --text: #1a1d2e;
    --text-muted: #7b82a0;
    --error: #f43f5e;
    --error-light: #ffe4e8;
    --success: #10b981;
    --success-light: #d1fae5;
    
    font-family: 'Outfit', sans-serif;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
    position: relative;
    overflow: hidden;
  }

  .reset-otp-container * { box-sizing: border-box; margin: 0; padding: 0; }

  .ro-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.1;
  }

  .ro-blob-1 { width: 300px; height: 300px; top: -50px; left: -50px; animation: float 8s ease-in-out infinite; }
  .ro-blob-2 { width: 250px; height: 250px; bottom: -50px; right: -50px; animation: float 8s ease-in-out infinite 2s; }

  @keyframes float {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(30px, -50px); }
  }

  .ro-wrapper {
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 10;
  }

  .ro-card {
    background: var(--surface);
    border-radius: 24px;
    box-shadow: 0 20px 60px rgba(99, 102, 241, 0.25);
    overflow: hidden;
    animation: slideUp 0.6s ease;
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(40px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .ro-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
  }

  .ro-icon {
    font-size: 40px;
    margin-bottom: 16px;
  }

  .ro-title {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .ro-subtitle {
    font-size: 14px;
    opacity: 0.9;
  }

  .ro-content {
    padding: 48px 32px;
  }

  .ro-message {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 24px;
    padding: 14px 16px;
    border-radius: 12px;
    animation: slideDown 0.3s ease;
    font-size: 13px;
  }

  .ro-error {
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid var(--error-light);
    color: var(--error);
  }

  .ro-success {
    background: rgba(16, 185, 129, 0.08);
    border: 1px solid var(--success-light);
    color: var(--success);
  }

  .ro-info {
    background: rgba(99, 102, 241, 0.08);
    border: 1px solid var(--primary-light);
    color: var(--primary);
  }

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .ro-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .ro-form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ro-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
  }

  .ro-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .ro-input {
    width: 100%;
    padding: 12px 16px;
    padding-left: 40px;
    padding-right: 40px;
    border: 1.5px solid var(--border);
    border-radius: 12px;
    font-size: 14px;
    font-family: 'Outfit', sans-serif;
    color: var(--text);
    background: white;
    transition: all 0.2s ease;
  }

  .ro-input::placeholder {
    color: var(--text-muted);
  }

  .ro-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .ro-input.error {
    border-color: var(--error);
  }

  .ro-input.success {
    border-color: var(--success);
  }

  .ro-input-icon {
    position: absolute;
    left: 12px;
    color: var(--text-muted);
    font-size: 16px;
    pointer-events: none;
  }

  .ro-toggle-icon {
    position: absolute;
    right: 12px;
    color: var(--text-muted);
    font-size: 16px;
    cursor: pointer;
    transition: color 0.2s ease;
  }

  .ro-toggle-icon:hover {
    color: var(--text);
  }

  .ro-password-strength {
    height: 3px;
    background: #e4e9f7;
    border-radius: 2px;
    margin-top: 6px;
    overflow: hidden;
  }

  .ro-strength-bar {
    height: 100%;
    border-radius: 2px;
    transition: all 0.3s ease;
    width: 0%;
  }

  .ro-strength-bar.weak {
    width: 33%;
    background: var(--error);
  }

  .ro-strength-bar.fair {
    width: 66%;
    background: var(--warning, #f59e0b);
  }

  .ro-strength-bar.strong {
    width: 100%;
    background: var(--success);
  }

  .ro-strength-text {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 4px;
  }

  .ro-requirements {
    list-style: none;
    font-size: 12px;
    color: var(--text-muted);
    margin-top: 8px;
  }

  .ro-requirements li {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 6px 0;
  }

  .ro-req-icon {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 8px;
    background: #e4e9f7;
    color: white;
  }

  .ro-req-icon.met {
    background: var(--success);
  }

  .ro-button {
    padding: 12px 20px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    font-family: 'Outfit', sans-serif;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 8px;
  }

  .ro-button:hover:not(:disabled) {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(99, 102, 241, 0.35);
  }

  .ro-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .ro-loader {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .ro-footer {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .ro-footer-text {
    color: var(--text-muted);
    font-size: 14px;
  }

  .ro-footer-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s ease;
  }

  .ro-footer-link:hover {
    color: var(--primary-dark);
  }

  .ro-info-box {
    background: rgba(99, 102, 241, 0.05);
    border: 1px solid var(--primary-light);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 24px;
    font-size: 13px;
    color: var(--text-muted);
    line-height: 1.6;
  }

  .ro-info-box strong {
    color: var(--text);
  }

  .ro-match-indicator {
    position: absolute;
    right: 12px;
    top: 12px;
    font-size: 16px;
    pointer-events: none;
  }
`;

function ResetPasswordOTP() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;
  const otpVerified = location.state?.otpVerified;

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!email || !otpVerified) {
      navigate('/forgot-password-otp');
    }
  }, [email, otpVerified, navigate]);

  const calculatePasswordStrength = (password) => {
    if (!password) return 'none';
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;

    if (strength <= 1) return 'weak';
    if (strength <= 3) return 'fair';
    return 'strong';
  };

  const passwordStrength = calculatePasswordStrength(newPassword);

  const requirements = {
    length: newPassword.length >= 6,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /\d/.test(newPassword),
    match: newPassword && confirmPassword && newPassword === confirmPassword,
  };

  const isValid =
    newPassword.length >= 6 &&
    newPassword === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!newPassword || !confirmPassword) {
        throw new Error('Please fill in all fields');
      }

      if (newPassword !== confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (newPassword.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/reset-password-otp`,
        {
          email,
          newPassword,
          confirmPassword,
        }
      );

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="reset-otp-container">
        <style>{css}</style>

        <div className="ro-blob ro-blob-1" style={{ backgroundColor: '#667eea' }} />
        <div className="ro-blob ro-blob-2" style={{ backgroundColor: '#764ba2' }} />

        <div className="ro-wrapper">
          <div className="ro-card">
            <div className="ro-header">
              <div className="ro-icon" style={{ animation: 'none' }}>✅</div>
              <h1 className="ro-title">Success!</h1>
              <p className="ro-subtitle">Your password has been reset</p>
            </div>

            <div className="ro-content">
              <div className="ro-message ro-success">
                <span>✓</span>
                <span>
                  <strong>Password reset successfully!</strong><br/>
                  You can now log in with your new password.
                </span>
              </div>

              <div className="ro-info-box">
                🔒 Your new password is secure and encrypted. Keep it safe and don't share it with anyone.
              </div>

              <p style={{
                textAlign: 'center',
                marginBottom: '24px',
                color: 'var(--text-muted)',
                fontSize: '13px'
              }}>
                Redirecting to login in a moment...
              </p>

              <button
                onClick={() => navigate('/login')}
                className="ro-button"
              >
                🔐 Go to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reset-otp-container">
      <style>{css}</style>

      <div className="ro-blob ro-blob-1" style={{ backgroundColor: '#667eea' }} />
      <div className="ro-blob ro-blob-2" style={{ backgroundColor: '#764ba2' }} />

      <div className="ro-wrapper">
        <div className="ro-card">
          {/* Header */}
          <div className="ro-header">
            <div className="ro-icon">🔑</div>
            <h1 className="ro-title">Reset Password</h1>
            <p className="ro-subtitle">Set your new secure password</p>
          </div>

          {/* Content */}
          <div className="ro-content">
            {/* Error Message */}
            {error && (
              <div className="ro-message ro-error">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Info Box */}
            <div className="ro-info-box">
              🛡️ <strong>Create a strong password:</strong><br/>
              Use a combination of uppercase, lowercase, numbers, and special characters for better security.
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="ro-form">
              {/* New Password */}
              <div className="ro-form-group">
                <label className="ro-label">New Password</label>
                <div className="ro-input-wrapper">
                  <span className="ro-input-icon">🔐</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={`ro-input ${newPassword ? (passwordStrength === 'strong' ? 'success' : 'error') : ''}`}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={loading}
                  />
                  <span
                    className="ro-toggle-icon"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ cursor: 'pointer' }}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </span>
                </div>

                {/* Password Strength */}
                {newPassword && (
                  <>
                    <div className="ro-password-strength">
                      <div
                        className={`ro-strength-bar ${passwordStrength}`}
                      />
                    </div>
                    <div className="ro-strength-text">
                      Strength: <strong>{passwordStrength.charAt(0).toUpperCase() + passwordStrength.slice(1)}</strong>
                    </div>
                  </>
                )}

                {/* Requirements Checklist */}
                {newPassword && (
                  <ul className="ro-requirements">
                    <li>
                      <div className={`ro-req-icon ${requirements.length ? 'met' : ''}`}>
                        {requirements.length ? '✓' : ''}
                      </div>
                      At least 6 characters
                    </li>
                    <li>
                      <div className={`ro-req-icon ${requirements.uppercase ? 'met' : ''}`}>
                        {requirements.uppercase ? '✓' : ''}
                      </div>
                      Uppercase letter
                    </li>
                    <li>
                      <div className={`ro-req-icon ${requirements.lowercase ? 'met' : ''}`}>
                        {requirements.lowercase ? '✓' : ''}
                      </div>
                      Lowercase letter
                    </li>
                    <li>
                      <div className={`ro-req-icon ${requirements.number ? 'met' : ''}`}>
                        {requirements.number ? '✓' : ''}
                      </div>
                      Number
                    </li>
                  </ul>
                )}
              </div>

              {/* Confirm Password */}
              <div className="ro-form-group">
                <label className="ro-label">Confirm Password</label>
                <div className="ro-input-wrapper">
                  <span className="ro-input-icon">✓</span>
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    className={`ro-input ${
                      confirmPassword ? (newPassword === confirmPassword ? 'success' : 'error') : ''
                    }`}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading}
                  />
                  <span
                    className="ro-toggle-icon"
                    onClick={() => setShowConfirm(!showConfirm)}
                    style={{ cursor: 'pointer' }}
                  >
                    {showConfirm ? '👁️' : '👁️‍🗨️'}
                  </span>
                  {confirmPassword && (
                    <div className="ro-match-indicator">
                      {requirements.match ? '✅' : '❌'}
                    </div>
                  )}
                </div>
                {confirmPassword && !requirements.match && (
                  <div style={{
                    color: 'var(--error)',
                    fontSize: '12px',
                    marginTop: '4px'
                  }}>
                    Passwords do not match
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="ro-button"
                disabled={loading || !isValid}
              >
                {loading ? (
                  <>
                    <div className="ro-loader" />
                    Resetting...
                  </>
                ) : (
                  <>🔓 Reset Password</>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="ro-footer">
              <p className="ro-footer-text">
                <Link to="/login" className="ro-footer-link">
                  ← Back to Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordOTP;
