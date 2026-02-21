import { useState } from 'react';
import { useAuth } from './AuthContext';
import { Link } from 'react-router-dom';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

  .login-container {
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

  .login-container * { box-sizing: border-box; margin: 0; padding: 0; }

  /* Background blobs */
  .login-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.1;
    animation: float 8s ease-in-out infinite;
  }

  .login-blob-1 { width: 300px; height: 300px; top: -50px; left: -50px; animation-delay: 0s; }
  .login-blob-2 { width: 250px; height: 250px; bottom: -50px; right: -50px; animation-delay: 2s; }

  @keyframes float {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(30px, -50px); }
  }

  .login-wrapper {
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 10;
  }

  .login-card {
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

  .login-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
  }

  .login-icon {
    font-size: 40px;
    margin-bottom: 16px;
  }

  .login-title {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .login-subtitle {
    font-size: 14px;
    opacity: 0.9;
  }

  .login-content {
    padding: 48px 32px;
  }

  .login-error {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 24px;
    padding: 14px 16px;
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid var(--error-light);
    border-radius: 12px;
    animation: slideDown 0.3s ease;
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

  .login-error-icon {
    font-size: 18px;
    flex-shrink: 0;
  }

  .login-error-text {
    color: var(--error);
    font-size: 13px;
    font-weight: 500;
  }

  .login-form {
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

  .form-input-action {
    position: absolute;
    right: 12px;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    font-size: 16px;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 0.2s ease;
  }

  .form-input-action:hover {
    color: var(--text);
  }

  .form-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    gap: 12px;
  }

  .form-checkbox {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text);
    cursor: pointer;
    user-select: none;
  }

  .form-checkbox input {
    width: 16px;
    height: 16px;
    cursor: pointer;
    accent-color: var(--primary);
  }

  .form-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s ease;
  }

  .form-link:hover {
    color: var(--primary-dark);
  }

  .login-button {
    width: 100%;
    padding: 14px;
    margin-top: 8px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    font-family: 'Outfit', sans-serif;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.25);
  }

  .login-button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(102, 126, 234, 0.35);
  }

  .login-button:active:not(:disabled) {
    transform: translateY(0);
  }

  .login-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .login-spinner {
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

  .login-loading {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .login-divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 28px 0;
  }

  .login-divider-line {
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  .login-divider-text {
    font-size: 13px;
    color: var(--text-muted);
    font-weight: 500;
  }

  .login-footer {
    text-align: center;
    font-size: 13px;
    color: var(--text-muted);
  }

  .login-footer-text {
    color: var(--text);
  }

  .login-security {
    text-align: center;
    color: rgba(255, 255, 255, 0.7);
    font-size: 12px;
    margin-top: 24px;
    font-weight: 500;
  }

  @media (max-width: 480px) {
    .login-content {
      padding: 32px 24px;
    }

    .login-header {
      padding: 32px 24px;
    }

    .login-title {
      font-size: 24px;
    }

    .login-form {
      gap: 16px;
    }
  }
`;

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-blob login-blob-1" style={{ background: 'white' }}></div>
      <div className="login-blob login-blob-2" style={{ background: '#f093fb' }}></div>

      <div className="login-wrapper">
        <div className="login-card">
          {/* Header */}
          <div className="login-header">
            <div className="login-icon">📚</div>
            <h1 className="login-title">Welcome Back</h1>
            <p className="login-subtitle">Sign in to your learning journey</p>
          </div>

          {/* Content */}
          <div className="login-content">
            {error && (
              <div className="login-error">
                <span className="login-error-icon">⚠️</span>
                <p className="login-error-text">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              {/* Email */}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="form-input-wrapper">
                  <span className="form-input-icon">✉️</span>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                    className="form-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="form-input-action"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              {/* Remember & Forgot */}
              <div className="form-footer">
                <label className="form-checkbox">
                  <input type="checkbox" />
                  Remember me
                </label>
                <Link to="/forgot-password-otp" className="form-link">
                  Forgot password?
                </Link>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="login-button"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="login-loading">
                    <span className="login-spinner"></span>
                    Logging in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="login-divider">
              <div className="login-divider-line"></div>
              <span className="login-divider-text">New here?</span>
              <div className="login-divider-line"></div>
            </div>

            {/* Sign Up */}
            <p className="login-footer">
              Don't have an account?{' '}
              <Link to="/signup" className="form-link login-footer-text">
                Create one now
              </Link>
            </p>
          </div>
        </div>

        {/* Security message */}
        <p className="login-security">
          🔐 Keep your credentials secure. Never share your password.
        </p>
      </div>

      <style>{css}</style>
    </div>
  );
};

export default Login;