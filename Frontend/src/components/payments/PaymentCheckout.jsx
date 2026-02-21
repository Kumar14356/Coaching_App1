import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { load } from '@cashfreepayments/cashfree-js';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');

  .payment-container {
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
    max-width: 500px;
    margin: 0 auto;
    padding: 20px;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #f0f4ff 0%, #f9f5ff 100%);
  }

  .payment-card {
    background: var(--surface);
    border-radius: 16px;
    border: 1px solid var(--border);
    padding: 32px;
    box-shadow: 0 10px 30px rgba(99, 102, 241, 0.1);
    width: 100%;
  }

  .payment-header {
    text-align: center;
    margin-bottom: 28px;
  }

  .payment-icon {
    font-size: 48px;
    margin-bottom: 12px;
  }

  .payment-title {
    font-family: 'Syne', sans-serif;
    font-size: 24px;
    font-weight: 800;
    color: var(--text);
    margin-bottom: 4px;
  }

  .payment-subtitle {
    font-size: 14px;
    color: var(--text-muted);
  }

  .course-info {
    padding: 12px 14px;
    background: var(--primary-light);
    border-radius: 8px;
    margin-bottom: 20px;
    font-size: 13px;
    color: var(--primary);
  }

  .course-info-title {
    font-weight: 600;
    margin-bottom: 4px;
  }

  .payment-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--text);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .form-input {
    padding: 12px 14px;
    border: 1.5px solid var(--border);
    border-radius: 8px;
    font-size: 14px;
    font-family: 'Outfit', sans-serif;
    transition: border-color 0.2s;
  }

  .form-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
  }

  .form-input::placeholder {
    color: var(--text-muted);
  }

  .price-display {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: var(--primary-light);
    border-radius: 8px;
    margin: 16px 0;
  }

  .price-label {
    font-size: 13px;
    color: var(--text-muted);
    font-weight: 500;
  }

  .price-amount {
    font-size: 20px;
    font-weight: 700;
    color: var(--primary);
  }

  .payment-button {
    padding: 14px 20px;
    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    font-family: 'Outfit', sans-serif;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.3s ease;
    margin-top: 8px;
  }

  .payment-button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(99, 102, 241, 0.3);
  }

  .payment-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  .loading-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top: 2px solid white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .error-message {
    padding: 12px 14px;
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid var(--error-light);
    border-radius: 6px;
    color: var(--error);
    font-size: 12px;
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin-bottom: 12px;
  }

  .success-message {
    padding: 12px 14px;
    background: rgba(16, 185, 129, 0.08);
    border: 1px solid #d1fae5;
    border-radius: 6px;
    color: var(--success);
    font-size: 12px;
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  .info-box {
    padding: 12px 14px;
    background: var(--primary-light);
    border-radius: 6px;
    font-size: 12px;
    color: var(--primary);
    line-height: 1.5;
    margin-bottom: 12px;
  }
`;

function PaymentCheckout() {
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get('courseId');
  const courseName = searchParams.get('courseName');
  const coursePrice = parseFloat(searchParams.get('amount')) || 0;

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate inputs
      if (!formData.customerName || !formData.customerEmail || !formData.customerPhone) {
        throw new Error('Please fill in all fields');
      }

      if (coursePrice <= 0) {
        throw new Error('Invalid amount');
      }

      // Email validation
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
        throw new Error('Invalid email address');
      }

      // Phone validation (basic)
      if (!/^\d{10}$/.test(formData.customerPhone.replace(/\D/g, ''))) {
        throw new Error('Phone number must be 10 digits');
      }

      console.log('💳 Creating payment order...');

      // Call backend API to create order
      const response = await axios.post(`${BASE_URL}/api/payment/create-order`, {
        orderAmount: coursePrice,
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        courseId: courseId ? parseInt(courseId) : null,
      });

      if (!response.data?.payment_session_id) {
        throw new Error('No payment session received from server');
      }

      console.log('✅ Payment session created:', response.data.payment_session_id);

      // Load Cashfree checkout SDK
      const cashfree = await load({
        mode: 'sandbox',
      });

      // Open Cashfree checkout with the session ID
      cashfree.checkout({
        paymentSessionId: response.data.payment_session_id,
        redirectTarget: '_self',
      });

    } catch (err) {
      console.error('Payment error:', err);
      setError(err.response?.data?.error || err.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-container">
      <style>{css}</style>
      
      <div className="payment-card">
        <div className="payment-header">
          <div className="payment-icon">💳</div>
          <h1 className="payment-title">Secure Payment</h1>
          <p className="payment-subtitle">Complete your enrollment</p>
        </div>

        {courseName && (
          <div className="course-info">
            <div className="course-info-title">📚 {courseName}</div>
            <div>Amount: Rs {coursePrice.toFixed(2)}</div>
          </div>
        )}

        {error && <div className="error-message">❌ {error}</div>}
        {success && <div className="success-message">✅ {success}</div>}

        <form className="payment-form" onSubmit={handlePayment}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="customerName"
              className="form-input"
              placeholder="John Doe"
              value={formData.customerName}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="customerEmail"
              className="form-input"
              placeholder="john@example.com"
              value={formData.customerEmail}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              name="customerPhone"
              className="form-input"
              placeholder="9876543210"
              value={formData.customerPhone}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="price-display">
            <span className="price-label">Total Amount</span>
            <span className="price-amount">Rs {coursePrice.toFixed(2)}</span>
          </div>

          <div className="info-box">
            🔒 Your payment information is secure and will be processed through Cashfree Payment Gateway
          </div>

          <button
            type="submit"
            className="payment-button"
            disabled={loading || coursePrice <= 0}
          >
            {loading && <div className="loading-spinner"></div>}
            {loading ? 'Processing...' : `Proceed to Payment - Rs ${coursePrice.toFixed(2)}`}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PaymentCheckout;
