import { useState } from 'react';
import { useAuth } from './AuthContext';
import { Link } from 'react-router-dom';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

  .signup-container {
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

  .signup-container * { box-sizing: border-box; margin: 0; padding: 0; }

  /* Background blobs */
  .signup-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.1;
    animation: float 8s ease-in-out infinite;
  }

  .signup-blob-1 { width: 300px; height: 300px; top: -50px; left: -50px; animation-delay: 0s; }
  .signup-blob-2 { width: 250px; height: 250px; bottom: -50px; right: -50px; animation-delay: 2s; }

  @keyframes float {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(30px, -50px); }
  }

  .signup-wrapper {
    width: 100%;
    max-width: 480px;
    position: relative;
    z-index: 10;
  }

  .signup-card {
    background: var(--surface);
    border-radius: 24px;
    box-shadow: 0 20px 60px rgba(99, 102, 241, 0.25);
    overflow: hidden;
    animation: slideUp 0.6s ease;
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(40px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .signup-header {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
  }

  .signup-icon {
    font-size: 40px;
    margin-bottom: 16px;
  }

  .signup-title {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .signup-subtitle {
    font-size: 14px;
    opacity: 0.9;
  }

  .signup-content {
    padding: 48px 32px;
  }

  .signup-alert {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 24px;
    padding: 14px 16px;
    border-radius: 12px;
    animation: slideDown 0.3s ease;
  }

  .signup-alert.error {
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid var(--error-light);
  }

  .signup-alert.success {
    background: rgba(16, 185, 129, 0.08);
    border: 1px solid var(--success-light);
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .signup-alert-icon {
    font-size: 18px;
    flex-shrink: 0;
  }

  .signup-alert-text {
    font-size: 13px;
    font-weight: 500;
  }

  .signup-alert.error .signup-alert-text {
    color: var(--error);
  }

  .signup-alert.success .signup-alert-text {
    color: var(--success);
  }

  .signup-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
  }

  .form-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .form-input {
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

  .form-input::placeholder {
    color: var(--text-muted);
  }

  .form-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .form-input-icon {
    position: absolute;
    left: 12px;
    color: var(--text-muted);
    font-size: 16px;
    pointer-events: none;
  }

  .signup-button {
    width: 100%;
    padding: 14px;
    margin-top: 8px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    font-family: 'Outfit', sans-serif;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.25);
  }

  .signup-button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(16, 185, 129, 0.35);
  }

  .signup-button:active:not(:disabled) {
    transform: translateY(0);
  }

  .signup-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .signup-spinner {
    display: inline-block;
    width: 14px;
    height: 14px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin-right: 8px;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .signup-loading {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .signup-divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 28px 0;
  }

  .signup-divider-line {
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  .signup-divider-text {
    font-size: 13px;
    color: var(--text-muted);
    font-weight: 500;
  }

  .signup-footer {
    text-align: center;
    font-size: 13px;
    color: var(--text-muted);
  }

  .signup-footer-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s ease;
  }

  .signup-footer-link:hover {
    color: var(--primary-dark);
  }

  .signup-security {
    text-align: center;
    color: rgba(255, 255, 255, 0.7);
    font-size: 12px;
    margin-top: 24px;
    font-weight: 500;
  }

  @media (max-width: 480px) {
    .signup-content {
      padding: 32px 24px;
    }

    .signup-header {
      padding: 32px 24px;
    }

    .signup-title {
      font-size: 24px;
    }

    .signup-form {
      gap: 16px;
    }
  }
`;

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
      setSuccess('Account created successfully! Redirecting to login...');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-blob signup-blob-1" style={{ background: 'white' }}></div>
      <div className="signup-blob signup-blob-2" style={{ background: '#f093fb' }}></div>

      <div className="signup-wrapper">
        <div className="signup-card">
          {/* Header */}
          <div className="signup-header">
            <div className="signup-icon">✨</div>
            <h1 className="signup-title">Join Us Today</h1>
            <p className="signup-subtitle">Start your learning adventure</p>
          </div>

          {/* Content */}
          <div className="signup-content">
            {error && (
              <div className="signup-alert error">
                <span className="signup-alert-icon">⚠️</span>
                <p className="signup-alert-text">{error}</p>
              </div>
            )}

            {success && (
              <div className="signup-alert success">
                <span className="signup-alert-icon">✅</span>
                <p className="signup-alert-text">{success}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="signup-form">
              {/* Full Name */}
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="form-input-wrapper">
                  <span className="form-input-icon">👤</span>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="form-input-wrapper">
                  <span className="form-input-icon">✉️</span>
                  <input
                    type="email"
                    name="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="form-input-wrapper">
                  <span className="form-input-icon">🔒</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="form-input"
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    style={{
                      position: 'absolute',
                      right: '12px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      fontSize: '16px',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <div className="form-input-wrapper">
                  <span className="form-input-icon">🔐</span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    className="form-input"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    style={{
                      position: 'absolute',
                      right: '12px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      fontSize: '16px',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    title={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="signup-button"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="signup-loading">
                    <span className="signup-spinner"></span>
                    Creating Account...
                  </span>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="signup-divider">
              <div className="signup-divider-line"></div>
              <span className="signup-divider-text">Already registered?</span>
              <div className="signup-divider-line"></div>
            </div>

            {/* Login Link */}
            <p className="signup-footer">
              Already have an account?{' '}
              <Link to="/login" className="signup-footer-link">
                Sign in now
              </Link>
            </p>
          </div>
        </div>

        {/* Security message */}
        <p className="signup-security">
          🔐 Your password is securely encrypted. We'll never share your data.
        </p>
      </div>

      <style>{css}</style>
    </div>
  );
};

export default Signup;