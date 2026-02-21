import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

  .reset-password-container {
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

  .reset-password-container * { box-sizing: border-box; margin: 0; padding: 0; }

  .rp-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.1;
  }

  .rp-blob-1 { width: 300px; height: 300px; top: -50px; left: -50px; animation: float 8s ease-in-out infinite; }
  .rp-blob-2 { width: 250px; height: 250px; bottom: -50px; right: -50px; animation: float 8s ease-in-out infinite 2s; }

  @keyframes float {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(30px, -50px); }
  }

  .rp-wrapper {
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 10;
  }

  .rp-card {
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

  .rp-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
  }

  .rp-icon {
    font-size: 40px;
    margin-bottom: 16px;
  }

  .rp-title {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .rp-subtitle {
    font-size: 14px;
    opacity: 0.9;
  }

  .rp-content {
    padding: 48px 32px;
  }

  .rp-message {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 24px;
    padding: 14px 16px;
    border-radius: 12px;
    animation: slideDown 0.3s ease;
    font-size: 13px;
  }

  .rp-error {
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid var(--error-light);
    color: var(--error);
  }

  .rp-success {
    background: rgba(16, 185, 129, 0.08);
    border: 1px solid var(--success-light);
    color: var(--success);
  }

  .rp-info {
    background: rgba(99, 102, 241, 0.08);
    border: 1px solid var(--primary-light);
    color: var(--primary);
  }

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .rp-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .rp-form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .rp-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
  }

  .rp-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .rp-input {
    width: 100%;
    padding: 12px 16px;
    padding-left: 40px;
    border: 1.5px solid var(--border);
    border-radius: 12px;
    font-size: 14px;
    font-family: 'Outfit', sans-serif;
    color: var(--text);
    background: white;
    transition: all 0.2s ease;
  }

  .rp-input::placeholder {
    color: var(--text-muted);
  }

  .rp-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .rp-input-icon {
    position: absolute;
    left: 12px;
    color: var(--text-muted);
    font-size: 16px;
    pointer-events: none;
  }

  .rp-toggle-password {
    position: absolute;
    right: 12px;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    font-size: 16px;
    padding: 0;
  }

  .rp-button {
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

  .rp-button:hover:not(:disabled) {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(99, 102, 241, 0.35);
  }

  .rp-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .rp-loader {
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

  .rp-footer {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .rp-footer-text {
    color: var(--text-muted);
    font-size: 14px;
  }

  .rp-footer-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s ease;
  }

  .rp-footer-link:hover {
    color: var(--primary-dark);
  }

  .rp-password-strength {
    display: flex;
    gap: 6px;
    margin-top: 8px;
  }

  .rp-strength-bar {
    flex: 1;
    height: 4px;
    background: var(--border);
    border-radius: 2px;
    transition: background 0.2s ease;
  }

  .rp-strength-bar.weak {
    background: #f43f5e;
  }

  .rp-strength-bar.medium {
    background: #f59e0b;
  }

  .rp-strength-bar.strong {
    background: #10b981;
  }

  .rp-strength-text {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-muted);
    margin-top: 4px;
  }
`;

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Get password strength
  const getPasswordStrength = (password) => {
    if (!password) return '';
    if (password.length < 6) return 'weak';
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) return 'strong';
    return 'medium';
  };

  const strength = getPasswordStrength(newPassword);

  useEffect(() => {
    // Get token from URL
    const urlToken = searchParams.get('token');
    if (!urlToken) {
      setError('Invalid or missing reset token. Please request a new password reset.');
      setVerifying(false);
      return;
    }

    setToken(urlToken);

    // Verify token
    const verifyToken = async () => {
      try {
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/verify-reset-token`,
          { token: urlToken }
        );

        if (response.data.success) {
          setVerifying(false);
          setMessage(`Reset password for ${response.data.data.email}`);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid or expired token. Please request a new reset.');
        setVerifying(false);
      }
    };

    verifyToken();
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/reset-password`,
        {
          token,
          newPassword,
          confirmPassword,
        }
      );

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Still verifying token
  if (verifying) {
    return (
      <div className="reset-password-container">
        <style>{css}</style>
        <div className="rp-blob rp-blob-1" style={{ backgroundColor: '#667eea' }} />
        <div className="rp-blob rp-blob-2" style={{ backgroundColor: '#764ba2' }} />

        <div className="rp-wrapper">
          <div className="rp-card">
            <div className="rp-header">
              <div className="rp-icon">⏳</div>
              <h1 className="rp-title">Verifying...</h1>
              <p className="rp-subtitle">Please wait while we verify your reset link</p>
            </div>
            <div className="rp-content">
              <div className="rp-message rp-info" style={{ justifyContent: 'center' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div className="rp-loader" />
                  <span>Verifying token...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Token verification failed
  if (error && !success) {
    return (
      <div className="reset-password-container">
        <style>{css}</style>
        <div className="rp-blob rp-blob-1" style={{ backgroundColor: '#667eea' }} />
        <div className="rp-blob rp-blob-2" style={{ backgroundColor: '#764ba2' }} />

        <div className="rp-wrapper">
          <div className="rp-card">
            <div className="rp-header">
              <div className="rp-icon">❌</div>
              <h1 className="rp-title">Link Expired</h1>
              <p className="rp-subtitle">Reset link is invalid or expired</p>
            </div>
            <div className="rp-content">
              <div className="rp-message rp-error">
                <span>⚠️</span>
                <span>{error}</span>
              </div>

              <div style={{ marginTop: '24px' }}>
                <Link to="/forgot-password" style={{
                  display: 'inline-block',
                  padding: '12px 24px',
                  background: 'var(--primary)',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '12px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease',
                }}>
                  Request New Reset Link
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success
  if (success) {
    return (
      <div className="reset-password-container">
        <style>{css}</style>
        <div className="rp-blob rp-blob-1" style={{ backgroundColor: '#667eea' }} />
        <div className="rp-blob rp-blob-2" style={{ backgroundColor: '#764ba2' }} />

        <div className="rp-wrapper">
          <div className="rp-card">
            <div className="rp-header">
              <div className="rp-icon">✅</div>
              <h1 className="rp-title">Success!</h1>
              <p className="rp-subtitle">Your password has been reset</p>
            </div>
            <div className="rp-content">
              <div className="rp-message rp-success">
                <span>🎉</span>
                <span>
                  <strong>Password reset successful!</strong><br/>
                  You can now log in with your new password. Redirecting to login...
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Reset form
  return (
    <div className="reset-password-container">
      <style>{css}</style>
      <div className="rp-blob rp-blob-1" style={{ backgroundColor: '#667eea' }} />
      <div className="rp-blob rp-blob-2" style={{ backgroundColor: '#764ba2' }} />

      <div className="rp-wrapper">
        <div className="rp-card">
          <div className="rp-header">
            <div className="rp-icon">🔑</div>
            <h1 className="rp-title">Reset Password</h1>
            <p className="rp-subtitle">Create a new strong password</p>
          </div>

          <div className="rp-content">
            {message && (
              <div className="rp-message rp-info">
                <span>ℹ️</span>
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="rp-message rp-error">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="rp-form">
              <div className="rp-form-group">
                <label className="rp-label">New Password</label>
                <div className="rp-input-wrapper">
                  <span className="rp-input-icon">🔒</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="rp-input"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="rp-toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                {newPassword && (
                  <div className="rp-password-strength">
                    <div className={`rp-strength-bar ${strength}`} />
                    <div className={`rp-strength-bar ${strength === 'strong' ? 'strong' : ''}`} />
                    <div className={`rp-strength-bar ${strength === 'strong' ? 'strong' : ''}`} />
                  </div>
                )}
              </div>

              <div className="rp-form-group">
                <label className="rp-label">Confirm Password</label>
                <div className="rp-input-wrapper">
                  <span className="rp-input-icon">✓</span>
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    className="rp-input"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="rp-toggle-password"
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="rp-button"
                disabled={loading || !newPassword || !confirmPassword}
              >
                {loading ? (
                  <>
                    <div className="rp-loader" />
                    Resetting...
                  </>
                ) : (
                  <>🔐 Reset Password</>
                )}
              </button>
            </form>

            <div className="rp-footer">
              <p className="rp-footer-text">
                Remember your password?{' '}
                <Link to="/login" className="rp-footer-link">
                  Back to Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
