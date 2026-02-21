import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

  .forgot-otp-container {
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

  .forgot-otp-container * { box-sizing: border-box; margin: 0; padding: 0; }

  .fo-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.1;
  }

  .fo-blob-1 { width: 300px; height: 300px; top: -50px; left: -50px; animation: float 8s ease-in-out infinite; }
  .fo-blob-2 { width: 250px; height: 250px; bottom: -50px; right: -50px; animation: float 8s ease-in-out infinite 2s; }

  @keyframes float {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(30px, -50px); }
  }

  .fo-wrapper {
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 10;
  }

  .fo-card {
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

  .fo-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
  }

  .fo-icon {
    font-size: 40px;
    margin-bottom: 16px;
  }

  .fo-title {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .fo-subtitle {
    font-size: 14px;
    opacity: 0.9;
  }

  .fo-content {
    padding: 48px 32px;
  }

  .fo-message {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 24px;
    padding: 14px 16px;
    border-radius: 12px;
    animation: slideDown 0.3s ease;
    font-size: 13px;
  }

  .fo-error {
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid var(--error-light);
    color: var(--error);
  }

  .fo-success {
    background: rgba(16, 185, 129, 0.08);
    border: 1px solid var(--success-light);
    color: var(--success);
  }

  .fo-info {
    background: rgba(99, 102, 241, 0.08);
    border: 1px solid var(--primary-light);
    color: var(--primary);
  }

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .fo-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .fo-form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .fo-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
  }

  .fo-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .fo-input {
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

  .fo-input::placeholder {
    color: var(--text-muted);
  }

  .fo-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .fo-input-icon {
    position: absolute;
    left: 12px;
    color: var(--text-muted);
    font-size: 16px;
    pointer-events: none;
  }

  .fo-button {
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

  .fo-button:hover:not(:disabled) {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(99, 102, 241, 0.35);
  }

  .fo-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .fo-loader {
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

  .fo-footer {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .fo-footer-text {
    color: var(--text-muted);
    font-size: 14px;
  }

  .fo-footer-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s ease;
  }

  .fo-footer-link:hover {
    color: var(--primary-dark);
  }

  .fo-info-box {
    background: rgba(99, 102, 241, 0.05);
    border: 1px solid var(--primary-light);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 24px;
    font-size: 13px;
    color: var(--text-muted);
    line-height: 1.6;
  }

  .fo-info-box strong {
    color: var(--text);
  }

  .fo-timer {
    display: inline-block;
    background: #fff3cd;
    color: #856404;
    padding: 8px 12px;
    border-radius: 6px;
    font-weight: 600;
    font-size: 12px;
  }
`;

function ForgotPasswordOTP() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1: Email input | 2: OTP sent confirmation
  const [timer, setTimer] = useState(0);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/send-otp`,
        { email }
      );

      if (response.data.success) {
        setMessage(response.data.message);
        setStep(2);
        setTimer(120); // 2 minutes timer
        
        // Countdown timer
        const interval = setInterval(() => {
          setTimer(prev => {
            if (prev <= 1) {
              clearInterval(interval);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

        // Auto redirect after 5 seconds
        setTimeout(() => {
          navigate('/verify-otp', { 
            state: { email } 
          });
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="forgot-otp-container">
      <style>{css}</style>
      
      <div className="fo-blob fo-blob-1" style={{ backgroundColor: '#667eea' }} />
      <div className="fo-blob fo-blob-2" style={{ backgroundColor: '#764ba2' }} />

      <div className="fo-wrapper">
        <div className="fo-card">
          {/* Header */}
          <div className="fo-header">
            <div className="fo-icon">📱</div>
            <h1 className="fo-title">Forgot Password?</h1>
            <p className="fo-subtitle">
              {step === 1 ? 'We\'ll send you an OTP' : 'OTP sent to your email'}
            </p>
          </div>

          {/* Content */}
          <div className="fo-content">
            {step === 1 ? (
              <>
                {/* Info Box */}
                <div className="fo-info-box">
                  💡 <strong>Enter your email address</strong> and we'll send you a 6-digit OTP to reset your password. The OTP is valid for 10 minutes.
                </div>

                {/* Error Message */}
                {error && (
                  <div className="fo-message fo-error">
                    <span>⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="fo-form">
                  <div className="fo-form-group">
                    <label className="fo-label">Email Address</label>
                    <div className="fo-input-wrapper">
                      <span className="fo-input-icon">✉️</span>
                      <input
                        type="email"
                        className="fo-input"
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
                    className="fo-button"
                    disabled={loading || !email}
                  >
                    {loading ? (
                      <>
                        <div className="fo-loader" />
                        Sending OTP...
                      </>
                    ) : (
                      <>📲 Send OTP</>
                    )}
                  </button>
                </form>

                {/* Footer */}
                <div className="fo-footer">
                  <p className="fo-footer-text">
                    Remember your password?{' '}
                    <Link to="/login" className="fo-footer-link">
                      Back to Login
                    </Link>
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* Success Message */}
                <div className="fo-message fo-success">
                  <span>✅</span>
                  <span>
                    <strong>OTP sent successfully!</strong><br/>
                    Check your email for the 6-digit code. You'll be redirected soon...
                  </span>
                </div>

                {/* Timer */}
                {timer > 0 && (
                  <div style={{ marginBottom: '24px' }}>
                    <div className="fo-timer">
                      ⏱️ OTP expires in: {formatTime(timer)}
                    </div>
                  </div>
                )}

                {/* Info Box */}
                <div className="fo-info-box">
                  📧 <strong>Check your email:</strong><br/>
                  • Check your spam or promotions folder<br/>
                  • Make sure you entered the correct email<br/>
                  • OTP expires in 10 minutes
                </div>

                {/* Button */}
                <button
                  onClick={() => navigate('/verify-otp', { state: { email } })}
                  className="fo-button"
                >
                  ✓ Enter OTP
                </button>

                {/* Footer */}
                <div className="fo-footer">
                  <p className="fo-footer-text">
                    <Link to="/login" className="fo-footer-link">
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

export default ForgotPasswordOTP;
