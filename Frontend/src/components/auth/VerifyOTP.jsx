import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

  .verify-otp-container {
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
    --warning: #f59e0b;
    --warning-light: #fef3c7;
    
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

  .verify-otp-container * { box-sizing: border-box; margin: 0; padding: 0; }

  .vo-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.1;
  }

  .vo-blob-1 { width: 300px; height: 300px; top: -50px; left: -50px; animation: float 8s ease-in-out infinite; }
  .vo-blob-2 { width: 250px; height: 250px; bottom: -50px; right: -50px; animation: float 8s ease-in-out infinite 2s; }

  @keyframes float {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(30px, -50px); }
  }

  .vo-wrapper {
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 10;
  }

  .vo-card {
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

  .vo-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
  }

  .vo-icon {
    font-size: 40px;
    margin-bottom: 16px;
    animation: bounce 0.8s ease-in-out infinite;
  }

  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  .vo-title {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .vo-subtitle {
    font-size: 14px;
    opacity: 0.9;
  }

  .vo-content {
    padding: 48px 32px;
  }

  .vo-message {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 24px;
    padding: 14px 16px;
    border-radius: 12px;
    animation: slideDown 0.3s ease;
    font-size: 13px;
  }

  .vo-error {
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid var(--error-light);
    color: var(--error);
  }

  .vo-warning {
    background: rgba(245, 158, 11, 0.08);
    border: 1px solid var(--warning-light);
    color: var(--warning);
  }

  .vo-info {
    background: rgba(99, 102, 241, 0.08);
    border: 1px solid var(--primary-light);
    color: var(--primary);
  }

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .vo-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .vo-form-group {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .vo-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .vo-timer {
    background: #fff3cd;
    color: #856404;
    padding: 4px 10px;
    border-radius: 6px;
    font-weight: 600;
    font-size: 11px;
  }

  .vo-otp-inputs {
    display: flex;
    gap: 10px;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .vo-otp-input {
    width: 50px;
    height: 50px;
    text-align: center;
    font-size: 22px;
    font-weight: 700;
    border: 2px solid var(--border);
    border-radius: 12px;
    font-family: 'Outfit', monospace;
    color: var(--text);
    background: white;
    transition: all 0.2s ease;
    cursor: text;
  }

  .vo-otp-input::placeholder {
    color: var(--text-muted);
    font-size: 18px;
  }

  .vo-otp-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-light);
    transform: scale(1.05);
  }

  .vo-otp-input:disabled {
    background: #f5f5f5;
    cursor: not-allowed;
  }

  .vo-otp-input.filled {
    background: var(--primary-light);
    border-color: var(--primary);
  }

  .vo-otp-input.error {
    border-color: var(--error);
    background: rgba(244, 63, 94, 0.05);
  }

  .vo-hint {
    font-size: 12px;
    color: var(--text-muted);
    text-align: center;
  }

  .vo-button {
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

  .vo-button:hover:not(:disabled) {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(99, 102, 241, 0.35);
  }

  .vo-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .vo-loader {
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

  .vo-actions {
    display: flex;
    gap: 12px;
    margin-top: 16px;
  }

  .vo-link-btn {
    flex: 1;
    padding: 10px;
    background: transparent;
    color: var(--primary);
    border: 1px solid var(--primary);
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: 'Outfit', sans-serif;
  }

  .vo-link-btn:hover {
    background: var(--primary-light);
  }

  .vo-footer {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .vo-footer-text {
    color: var(--text-muted);
    font-size: 14px;
    line-height: 1.6;
  }

  .vo-footer-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s ease;
  }

  .vo-footer-link:hover {
    color: var(--primary-dark);
  }

  .vo-attempts {
    display: flex;
    gap: 4px;
    justify-content: center;
    margin-top: 12px;
  }

  .vo-attempt-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #ccc;
    transition: background 0.2s ease;
  }

  .vo-attempt-dot.used {
    background: var(--error);
  }

  .vo-attempt-dot.remaining {
    background: var(--success);
  }

  .vo-email-display {
    background: var(--primary-light);
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    color: var(--text);
    text-align: center;
    margin-bottom: 20px;
    word-break: break-all;
  }

  .vo-info-box {
    background: rgba(99, 102, 241, 0.05);
    border: 1px solid var(--primary-light);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 24px;
    font-size: 13px;
    color: var(--text-muted);
    line-height: 1.6;
  }

  .vo-info-box strong {
    color: var(--text);
  }
`;

function VerifyOTP() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(600); // 10 minutes
  const [attempts, setAttempts] = useState(0);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      navigate('/forgot-password-otp');
      return;
    }

    // Timer countdown
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Focus first input
    inputRefs.current[0]?.focus();

    return () => clearInterval(interval);
  }, [email, navigate]);

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(0, 1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);

      // Focus previous input
      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text');
    if (!/^\d{6}$/.test(paste)) return;

    const newOtp = paste.split('');
    setOtp(newOtp);
    inputRefs.current[5]?.focus();
  };

  const otpValue = otp.join('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (otpValue.length !== 6) {
        throw new Error('Please enter all 6 digits');
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/verify-otp`,
        {
          email,
          otp: otpValue
        }
      );

      if (response.data.success) {
        // OTP verified, redirect to password reset
        navigate('/reset-password-otp', {
          state: { email, otpVerified: true }
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to verify OTP';
      
      // Check if it's a rate limiting error
      if (err.response?.status === 429) {
        setError('Too many attempts. Please try again later or request a new OTP.');
      } else if (errorMsg.includes('expired')) {
        setError('OTP has expired. Please request a new one.');
      } else if (errorMsg.includes('attempts')) {
        setError(errorMsg);
        setAttempts(err.response?.data?.attempts || attempts + 1);
      } else {
        setError(errorMsg);
        setAttempts(attempts + 1);
      }

      // Shake animation
      const container = document.querySelector('.verify-otp-container');
      container?.classList.add('shake');
      setTimeout(() => container?.classList.remove('shake'), 500);

      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const remainingAttempts = 5 - attempts;

  return (
    <div className="verify-otp-container">
      <style>{css}</style>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        .verify-otp-container.shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>

      <div className="vo-blob vo-blob-1" style={{ backgroundColor: '#667eea' }} />
      <div className="vo-blob vo-blob-2" style={{ backgroundColor: '#764ba2' }} />

      <div className="vo-wrapper">
        <div className="vo-card">
          {/* Header */}
          <div className="vo-header">
            <div className="vo-icon">🔐</div>
            <h1 className="vo-title">Enter OTP</h1>
            <p className="vo-subtitle">6-digit code from your email</p>
          </div>

          {/* Content */}
          <div className="vo-content">
            {/* Email Display */}
            <div className="vo-email-display">
              📧 {email}
            </div>

            {/* Error Message */}
            {error && (
              <div className="vo-message vo-error">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Timer Alert */}
            {timer < 120 && timer > 0 && (
              <div className="vo-message vo-warning">
                <span>⏱️</span>
                <span>OTP expires in {formatTime(timer)}</span>
              </div>
            )}

            {/* Timer Expired */}
            {timer === 0 && (
              <div className="vo-message vo-error">
                <span>⏳</span>
                <span>
                  <strong>OTP Expired!</strong> Please request a new code.
                </span>
              </div>
            )}

            {/* Info Box */}
            <div className="vo-info-box">
              💡 <strong>Check your email</strong> for the 6-digit OTP. Enter it below to reset your password.
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="vo-form">
              <div className="vo-form-group">
                <label className="vo-label">
                  One-Time Password
                  {timer > 0 && (
                    <span className="vo-timer">
                      {formatTime(timer)}
                    </span>
                  )}
                </label>

                {/* OTP Inputs */}
                <div className="vo-otp-inputs" onPaste={handlePaste}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (inputRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      className={`vo-otp-input ${
                        digit ? 'filled' : ''
                      } ${error && !otpValue ? 'error' : ''}`}
                      value={digit}
                      onChange={(e) => handleChange(e.target.value, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      disabled={loading || timer === 0}
                      placeholder="•"
                    />
                  ))}
                </div>

                <div className="vo-hint">
                  Paste or type the 6-digit code
                </div>
              </div>

              {/* Attempt Counter */}
              {attempts > 0 && remainingAttempts > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{
                    fontSize: '12px',
                    color: 'var(--text-muted)',
                    marginBottom: '6px'
                  }}>
                    Remaining attempts: {remainingAttempts}
                  </div>
                  <div className="vo-attempts">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`vo-attempt-dot ${
                          i < attempts ? 'used' : 'remaining'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="vo-button"
                disabled={loading || otpValue.length !== 6 || timer === 0}
              >
                {loading ? (
                  <>
                    <div className="vo-loader" />
                    Verifying...
                  </>
                ) : (
                  <>✓ Verify OTP</>
                )}
              </button>
            </form>

            {/* Action Buttons */}
            <div className="vo-actions">
              <button
                className="vo-link-btn"
                onClick={() => navigate('/forgot-password-otp')}
                disabled={loading}
              >
                🔄 Request New OTP
              </button>
            </div>

            {/* Footer */}
            <div className="vo-footer">
              <p className="vo-footer-text">
                <Link to="/login" className="vo-footer-link">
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

export default VerifyOTP;
