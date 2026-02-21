import React, { useState } from 'react';

const PaymentButton = ({ amount = 499, customerName = "Test User", customerEmail = "test@gmail.com", customerPhone = "9999999999" }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("http://localhost:5000/api/payment/create-order", {
        method: "POST",
        headers: {
           "x-client-id": process.env.CASHFREE_APP_ID,
  "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderAmount: amount,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });

      const data = await response.json();

      if (data.payment_session_id) {
        window.location.href = data.payment_session_id;
      } else {
        setError("Failed to create payment session");
      }
    } catch (err) {
      console.error("Payment error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button
        onClick={handlePayment}
        disabled={loading}
        style={{
          padding: "12px 30px",
          fontSize: "16px",
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? "Processing..." : `Pay Rs ${amount}`}
      </button>
    </div>
  );
};

export default PaymentButton;
