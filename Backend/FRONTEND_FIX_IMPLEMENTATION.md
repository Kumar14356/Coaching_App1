# 🔧 IMPLEMENTATION GUIDE - Fix Payment & Remove Razorpay

**Problem**: `http://localhost:5000/api/payments/cashfree/create` returns "Route not found"  
**Solution**: Use `http://localhost:5000/api/payments/create` instead  
**Bonus**: Remove all Razorpay code from frontend

---

## 📍 Files to Update in Your Frontend

### 1. HTML/index.html

**FIND** this line:
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

**REPLACE** with:
```html
<script src="https://sdk.cashfree.com/js/core/cashfree.js"></script>
```

---

### 2. Your React Component (where payment happens)

**FIND** any code like:
```javascript
// ❌ FIND AND DELETE THIS
fetch('http://localhost:5000/api/payments/cashfree/create', {
  // OR
fetch('/api/payments/cashfree/create', {
  // OR
const razorpayURL = '/api/payments/cashfree/create'
```

**REPLACE** with (copy-paste this):
```javascript
// ✅ USE THIS INSTEAD
fetch('http://localhost:5000/api/payments/create', {
  // OR for relative URL:
fetch('/api/payments/create', {
  // OR store as variable:
const cashfreeURL = '/api/payments/create'
```

---

### 3. Find and Replace All Razorpay Code

#### Search for all these patterns:

```javascript
// ❌ FIND THESE - DELETE/REPLACE THEM

new window.Razorpay(
window.Razorpay
razorpay_
RAZORPAY_
Razorpay
import Razorpay
'razorpay'
"razorpay"
.razorpay
_razorpay
```

---

### 4. Payment Function - Complete Replacement

#### OLD CODE (DELETE THIS):
```javascript
const handlePayment = async (courseId, price) => {
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  document.body.appendChild(script);

  const razorpayKey = process.env.VITE_RAZORPAY_KEY_ID;
  const options = {
    key: razorpayKey,
    amount: price * 100,
    currency: 'INR',
    name: 'Coaching App',
    handler: (response) => {
      // verify with backend
    }
  };
  
  const rzp = new window.Razorpay(options);
  rzp.open();
}
```

#### NEW CODE (COPY THIS):
```javascript
const handlePayment = async (courseId, price, courseName) => {
  try {
    // Step 1: Create payment order at backend
    const token = localStorage.getItem('authToken');
    
    const createResponse = await fetch('http://localhost:5000/api/payments/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        courseId: courseId,
        amount: price,
        currency: 'INR'
      })
    });

    const createData = await createResponse.json();

    if (!createData.success) {
      alert('Failed to create payment: ' + createData.message);
      return;
    }

    // Step 2: Open Cashfree checkout
    const paymentSessionId = createData.data.payment_session_id;
    
    window.Cashfree.checkout({
      paymentSessionId: paymentSessionId,
      redirectTarget: '_modal'
    }).then((response) => {
      if (response.redirect) {
        // Payment completed, verify it
        verifyPayment(courseId, price, createData.data.cashfree_order_id);
      } else if (response.error) {
        alert('Payment failed: ' + response.error.message);
      }
    });

  } catch (error) {
    alert('Payment error: ' + error.message);
  }
}

// Add this verification function too
const verifyPayment = async (courseId, amount, orderId) => {
  try {
    const token = localStorage.getItem('authToken');
    
    const verifyResponse = await fetch('http://localhost:5000/api/payments/verify', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        cashfree_order_id: orderId,
        courseId: courseId,
        amount: amount
      })
    });

    const verifyData = await verifyResponse.json();

    if (verifyData.success) {
      alert('Payment successful! Course access granted.');
      // Refresh enrollments or redirect
      window.location.reload();
    } else {
      alert('Payment verification failed: ' + verifyData.message);
    }
  } catch (error) {
    alert('Verification error: ' + error.message);
  }
}
```

---

### 5. .env File

#### DELETE these lines:
```env
VITE_RAZORPAY_KEY_ID=xxx
VITE_RAZORPAY_KEY_SECRET=xxx
```

#### ADD these lines:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_CASHFREE_PUBLIC_KEY=YOUR_PUBLIC_KEY
```

---

### 6. package.json

#### REMOVE:
```bash
npm uninstall razorpay
```

#### ADD (if not already installed):
```bash
npm install cashfree-js axios
```

---

## 🎬 Complete Example - React Payment Component

### Create file: `src/components/PaymentButton.jsx`

```jsx
import React, { useState } from 'react';

const PaymentButton = ({ courseId, courseName, price }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Please login first');
      }

      // ✅ CORRECT URL - /api/payments/create (NOT /cashfree/create)
      const response = await fetch('http://localhost:5000/api/payments/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          courseId: courseId,
          amount: price,
          currency: 'INR'
        })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Payment creation failed');
      }

      // Open Cashfree checkout
      window.Cashfree.checkout({
        paymentSessionId: data.data.payment_session_id,
        redirectTarget: '_modal'
      }).then((result) => {
        if (result.redirect) {
          // Verify payment after checkout
          verifyPayment(courseId, price, data.data.cashfree_order_id, token);
        } else if (result.error) {
          setError('Checkout error: ' + result.error.message);
        }
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async (courseId, amount, orderId, token) => {
    try {
      const response = await fetch('http://localhost:5000/api/payments/verify', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cashfree_order_id: orderId,
          courseId: courseId,
          amount: amount
        })
      });

      const data = await response.json();
      if (data.success) {
        alert('✓ Payment successful! Enrolled in ' + courseName);
        // Reload or update UI
        window.location.reload();
      } else {
        alert('✕ Payment verification failed: ' + data.message);
      }
    } catch (err) {
      alert('Verification error: ' + err.message);
    }
  };

  return (
    <div>
      <button
        onClick={handlePayment}
        disabled={loading}
        style={{
          padding: '10px 20px',
          backgroundColor: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? '⏳ Processing...' : `💳 Pay ₹${price}`}
      </button>
      {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
    </div>
  );
};

export default PaymentButton;
```

### Use it in your page:
```jsx
import PaymentButton from './components/PaymentButton';

function CoursePage() {
  return (
    <div>
      <h1>JavaScript Course</h1>
      <p>Price: ₹999</p>
      <PaymentButton 
        courseId={1} 
        courseName="JavaScript Basics"
        price={999}
      />
    </div>
  );
}
```

---

## ✅ Verification Checklist

After making changes, verify:

### Frontend Checklist
- [ ] Removed all Razorpay script tags
- [ ] Removed all Razorpay package references
- [ ] Added Cashfree script tag
- [ ] Updated URL from `/cashfree/create` to `/create`
- [ ] Payment button shows correctly
- [ ] No console errors for Razorpay

### Testing Checklist
- [ ] Start backend: `npm start` (in Backend_file folder)
- [ ] Start frontend: `npm start` (in your React app)
- [ ] Login/Register in frontend
- [ ] Click "Pay" button on a course
- [ ] Cashfree modal opens (not Razorpay)
- [ ] Can enter test card: 4111 1111 1111 1111
- [ ] After payment, enrollment confirms
- [ ] No "Route not found" error

---

## 🧪 Before & After Comparison

| Aspect | BEFORE (Razorpay) ❌ | AFTER (Cashfree) ✅ |
|--------|----------------------|---------------------|
| **Script URL** | checkout.razorpay.com | sdk.cashfree.com |
| **API Endpoint** | /api/payments/cashfree/create | /api/payments/create |
| **SDK Initialization** | new window.Razorpay() | window.Cashfree.checkout() |
| **Package** | razorpay | cashfree-js |
| **Error Type** | "Route not found" | ✓ Works |

---

## 📞 Troubleshooting

### Still getting "Route not found"?
- [ ] Are you using `/cashfree/create` in URL? Change to `/create`
- [ ] Is backend running? Check: `curl http://localhost:5000/api/health`
- [ ] Is token valid? Check: `localStorage.getItem('authToken')`
- [ ] Clear browser cache: Ctrl+Shift+Delete

### Cashfree modal not opening?
- [ ] Did you add the Cashfree script tag?
- [ ] Is `window.Cashfree` available? Check browser console
- [ ] Is the payment_session_id valid? Check network tab

### Payment verification fails?
- [ ] Check backend logs (where you ran `npm start`)
- [ ] Verify database connection
- [ ] Check if course_id is correct
- [ ] Verify amount matches

---

## 🚀 Done! Now You Can:

✅ Accept Cashfree payments (not Razorpay)  
✅ Use correct endpoint: `/api/payments/create`  
✅ No more "Route not found" errors  
✅ Auto-enroll students after payment  
✅ Track transactions in database  
✅ Send notifications to users  

---

**Status**: Ready to implement | Time needed: 10-15 minutes

