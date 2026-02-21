import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const [status, setStatus] = useState('Verifying payment...');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      // Payment was redirected back from Cashfree
      // Show success message
      setStatus('Payment successful! Your order has been placed.');
      setLoading(false);
      
      // You can verify the payment with your backend here if needed
      console.log('Order ID:', orderId);
    } else {
      setStatus('No order found');
      setLoading(false);
    }
  }, [orderId]);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        textAlign: 'center',
        maxWidth: '500px',
      }}>
        {loading ? (
          <>
            <div style={{ fontSize: '40px', marginBottom: '20px' }}>⏳</div>
            <h2>{status}</h2>
          </>
        ) : (
          <>
            <div style={{ fontSize: '50px', marginBottom: '20px' }}>✅</div>
            <h2 style={{ color: 'green' }}>Payment Successful!</h2>
            <p style={{ fontSize: '16px', color: '#666' }}>{status}</p>
            {orderId && <p style={{ color: '#999', fontSize: '12px' }}>Order ID: {orderId}</p>}
            <button
              onClick={() => window.location.href = '/'}
              style={{
                marginTop: '20px',
                padding: '10px 20px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              Back to Home
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccess;
