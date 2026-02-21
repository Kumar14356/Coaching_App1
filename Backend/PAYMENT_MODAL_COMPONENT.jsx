// Frontend/Components/PaymentModal.jsx
/**
 * Cashfree Payment Integration Modal
 * Handles complete payment flow with notifications
 */

import React, { useState } from 'react';
import Cashfree from 'cashfree-js';
import './PaymentModal.css';

const PaymentModal = ({ 
  courseId, 
  courseName, 
  coursePrice, 
  onSuccess, 
  onCancel, 
  onNotification 
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState('confirm'); // confirm, processing, success, error

  const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('authToken');

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError(null);
      setStep('processing');

      if (!token) {
        throw new Error('Authentication required. Please login first.');
      }

      // Step 1: Create Cashfree Order
      console.log('Creating Cashfree order...');
      const createRes = await fetch(`${API_BASE}/api/payments/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: parseInt(courseId),
          amount: parseFloat(coursePrice),
          currency: 'INR'
        })
      });

      if (!createRes.ok) {
        const errorData = await createRes.json();
        throw new Error(errorData.message || 'Failed to create payment order');
      }

      const orderData = await createRes.json();
      
      if (!orderData.success) {
        throw new Error(orderData.message || 'Order creation failed');
      }

      console.log('Order created:', orderData.data);

      // Step 2: Open Cashfree Checkout
      try {
        Cashfree.setPublicKey(orderData.data.cashfree_app_id);
        const checkoutOptions = {
          paymentSessionId: orderData.data.payment_session_id,
          redirectTarget: '_modal',
        };

        // Open modal and wait for result
        Cashfree.checkout(checkoutOptions).then((response) => {
          console.log('Payment response:', response);
          // Even if dismissed, verify to be sure
          verifyPayment(orderData.data);
        }).catch((error) => {
          console.error('Checkout error:', error);
          setError('Payment cancelled or failed');
          setStep('error');
        });

      } catch (checkoutError) {
        console.error('Checkout error:', checkoutError);
        throw new Error('Failed to open payment checkout');
      }

    } catch (err) {
      console.error('Payment error:', err);
      setError(err.message || 'An error occurred during payment');
      setStep('error');
      onNotification?.({
        type: 'error',
        message: `Payment failed: ${err.message}`
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async (orderData) => {
    try {
      console.log('Verifying payment...');
      
      const verifyRes = await fetch(`${API_BASE}/api/payments/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          cashfree_order_id: orderData.cashfree_order_id,
          payment_session_id: orderData.payment_session_id,
          courseId: parseInt(courseId),
          amount: parseFloat(coursePrice)
        })
      });

      if (!verifyRes.ok) {
        const errorData = await verifyRes.json();
        throw new Error(errorData.message || 'Payment verification failed');
      }

      const verifyData = await verifyRes.json();

      if (verifyData.success) {
        console.log('Payment verified successfully!');
        setStep('success');
        
        // Notify user
        onNotification?.({
          type: 'success',
          message: `Payment successful! You are now enrolled in ${courseName}`
        });

        // Call success callback
        onSuccess?.({
          paymentId: verifyData.data.payment_id,
          orderId: verifyData.data.order_id,
          amount: coursePrice,
          courseName: courseName
        });

        // Close modal after 2 seconds
        setTimeout(() => {
          onCancel?.();
        }, 2000);
      } else {
        throw new Error(verifyData.message || 'Payment verification failed');
      }

    } catch (err) {
      console.error('Verification error:', err);
      setError(`Verification failed: ${err.message}`);
      setStep('error');
      onNotification?.({
        type: 'warning',
        message: `Payment processing issue: ${err.message}`
      });
    }
  };

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <div className="payment-header">
          <h2>Complete Payment</h2>
          {step !== 'processing' && (
            <button className="close-btn" onClick={onCancel}>×</button>
          )}
        </div>

        <div className="payment-body">
          {step === 'confirm' && (
            <div className="payment-confirm">
              <div className="course-details">
                <h3>{courseName}</h3>
                <p className="price">₹{parseFloat(coursePrice).toFixed(2)}</p>
              </div>
              
              <div className="payment-info">
                <p>🔒 Secure payment via Cashfree</p>
                <p>✅ Get instant access after payment</p>
              </div>

              {error && (
                <div className="error-message">
                  ⚠️ {error}
                </div>
              )}

              <button 
                className="btn-pay" 
                onClick={handlePayment} 
                disabled={loading}
              >
                {loading ? '⏳ Processing...' : '💳 Pay with Cashfree'}
              </button>

              <button 
                className="btn-cancel" 
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          )}

          {step === 'processing' && (
            <div className="payment-processing">
              <div className="spinner"></div>
              <p>Processing your payment...</p>
              <p className="small">Please do not close this window</p>
            </div>
          )}

          {step === 'success' && (
            <div className="payment-success">
              <div className="success-icon">✅</div>
              <h3>Payment Successful!</h3>
              <p>You are now enrolled in <strong>{courseName}</strong></p>
              <p className="small">Redirecting...</p>
            </div>
          )}

          {step === 'error' && (
            <div className="payment-error">
              <div className="error-icon">❌</div>
              <h3>Payment Failed</h3>
              <p>{error}</p>
              
              <button 
                className="btn-retry" 
                onClick={() => {
                  setStep('confirm');
                  setError(null);
                }}
              >
                Try Again
              </button>

              <button 
                className="btn-cancel" 
                onClick={onCancel}
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="payment-footer">
          <p className="secure-badge">
            🔒 Payments secured by Cashfree
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
