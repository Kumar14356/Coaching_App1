import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

  .forgot-password-container {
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

  .forgot-password-container * { box-sizing: border-box; margin: 0; padding: 0; }

  .fp-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.1;
  }

  .fp-blob-1 { width: 300px; height: 300px; top: -50px; left: -50px; animation: float 8s ease-in-out infinite; }
  .fp-blob-2 { width: 250px; height: 250px; bottom: -50px; right: -50px; animation: float 8s ease-in-out infinite 2s; }

  @keyframes float {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(30px, -50px); }
  }

  .fp-wrapper {
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 10;
  }

  .fp-card {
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

  .fp-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
  }

  .fp-icon {
    font-size: 40px;
    margin-bottom: 16px;
  }

  .fp-title {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .fp-subtitle {
    font-size: 14px;
    opacity: 0.9;
  }

  .fp-content {
    padding: 48px 32px;
  }

  .fp-message {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 24px;
    padding: 14px 16px;
    border-radius: 12px;
    animation: slideDown 0.3s ease;
    font-size: 13px;
  }

  .fp-error {
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid var(--error-light);
    color: var(--error);
  }

  .fp-success {
    background: rgba(16, 185, 129, 0.08);
    border: 1px solid var(--success-light);
    color: var(--success);
  }

  .fp-info {
    background: rgba(99, 102, 241, 0.08);
    border: 1px solid var(--primary-light);
    color: var(--primary);
  }

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .fp-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .fp-form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .fp-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
  }

  .fp-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .fp-input {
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

  .fp-input::placeholder {
    color: var(--text-muted);
  }

  .fp-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .fp-input-icon {
    position: absolute;
    left: 12px;
    color: var(--text-muted);
    font-size: 16px;
    pointer-events: none;
  }

  .fp-button {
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

  .fp-button:hover:not(:disabled) {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(99, 102, 241, 0.35);
  }

  .fp-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .fp-loader {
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

  .fp-footer {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .fp-footer-text {
    color: var(--text-muted);
    font-size: 14px;
  }

  .fp-footer-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s ease;
  }

  .fp-footer-link:hover {
    color: var(--primary-dark);
  }

  .fp-info-box {
    background: rgba(99, 102, 241, 0.05);
    border: 1px solid var(--primary-light);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 24px;
    font-size: 13px;
    color: var(--text-muted);
    line-height: 1.6;
  }

  .fp-info-box strong {
    color: var(--text);
  }
`;

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1: Email input | 2: Email sent
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/forgot-password`,
        { email }
      );

      if (response.data.success) {
        setMessage(response.data.message);
        setStep(2);
        setTimeout(() => {
          navigate('/login');
        }, 5000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <style>{css}</style>
      
      <div className="fp-blob fp-blob-1" style={{ backgroundColor: '#667eea' }} />
      <div className="fp-blob fp-blob-2" style={{ backgroundColor: '#764ba2' }} />

      <div className="fp-wrapper">
        <div className="fp-card">
          {/* Header */}
          <div className="fp-header">
            <div className="fp-icon">🔐</div>
            <h1 className="fp-title">Forgot Password?</h1>
            <p className="fp-subtitle">
              {step === 1 ? 'Reset your password easily' : 'Check your email'}
            </p>
          </div>

          {/* Content */}
          <div className="fp-content">
            {step === 1 ? (
              <>
                {/* Info Box */}
                <div className="fp-info-box">
                  💡 <strong>Enter your email address</strong> and we'll send you a link to reset your password. The link will expire in 1 hour.
                </div>

                {/* Error Message */}
                {error && (
                  <div className="fp-message fp-error">
                    <span>⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="fp-form">
                  <div className="fp-form-group">
                    <label className="fp-label">Email Address</label>
                    <div className="fp-input-wrapper">
                      <span className="fp-input-icon">✉️</span>
                      <input
                        type="email"
                        className="fp-input"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="fp-button"
                    disabled={loading || !email}
                  >
                    {loading ? (
                      <>
                        <div className="fp-loader" />
                        Sending...
                      </>
                    ) : (
                      <>📧 Send Reset Link</>
                    )}
                  </button>
                </form>

                {/* Footer */}
                <div className="fp-footer">
                  <p className="fp-footer-text">
                    Remember your password?{' '}
                    <Link to="/login" className="fp-footer-link">
                      Back to Login
                    </Link>
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* Success Message */}
                <div className="fp-message fp-success">
                  <span>✅</span>
                  <span>
                    <strong>Email sent successfully!</strong><br/>
                    Check your email for the password reset link. You'll be redirected to login shortly.
                  </span>
                </div>

                {/* Info Box */}
                <div className="fp-info-box">
                  📧 <strong>Didn't receive the email?</strong><br/>
                  • Check your spam or promotions folder<br/>
                  • Make sure you entered the correct email<br/>
                  • Try requesting another reset email
                </div>

                {/* Button */}
                <button
                  onClick={() => {
                    setStep(1);
                    setEmail('');
                    setMessage('');
                  }}
                  className="fp-button"
                >
                  🔄 Try Another Email
                </button>

                {/* Footer */}
                <div className="fp-footer">
                  <p className="fp-footer-text">
                    <Link to="/login" className="fp-footer-link">
                      ← Back to Login
                    </Link>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
