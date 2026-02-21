# 🎯 QUICK FIX - Payment Endpoint & Remove Razorpay

## ✅ Problem Identified

**What you tried**:
```
POST http://localhost:5000/api/payments/cashfree/create
```

**Error you got**:
```json
{
  "success": false,
  "message": "Route not found"
}
```

**Why it failed**:
- ❌ There is NO `/api/payments/cashfree/create` endpoint
- ✅ The correct endpoint is `/api/payments/create`

---

## 🔧 Solution

### 1. Use Correct Endpoint

**❌ WRONG**:
```javascript
fetch('http://localhost:5000/api/payments/cashfree/create', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer TOKEN' },
  body: JSON.stringify({ courseId: 1, amount: 999 })
})
```

**✅ CORRECT**:
```javascript
fetch('http://localhost:5000/api/payments/create', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer TOKEN' },
  body: JSON.stringify({ courseId: 1, amount: 999 })
})
```

---

## 🚀 Backend Endpoints (FINAL)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/payments/create` | Create payment order |
| POST | `/api/payments/verify` | Verify payment & enroll |
| POST | `/api/payments/webhook` | Handle Cashfree webhook |
| GET | `/api/payments/user/:userId` | Get payment history |

---

## 📋 Frontend: Remove Razorpay

### Step 1: Remove Razorpay Package
```bash
npm uninstall razorpay
```

### Step 2: Remove Razorpay Script Tag
**❌ REMOVE from HTML/index.html**:
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

**✅ REPLACE with Cashfree**:
```html
<script src="https://sdk.cashfree.com/js/core/cashfree.js"></script>
```

### Step 3: Remove Environment Variables
**❌ DELETE from .env**:
```env
VITE_RAZORPAY_KEY_ID=xxx
VITE_RAZORPAY_KEY_SECRET=xxx
```

**✅ ADD instead**:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_CASHFREE_PUBLIC_KEY=YOUR_PUBLIC_KEY
```

### Step 4: Update Payment Component

**❌ OLD CODE (Razorpay)**:
```javascript
const openRazorpay = async () => {
  const options = {
    key: process.env.VITE_RAZORPAY_KEY_ID,
    amount: coursePrice * 100,
    currency: 'INR',
    name: courseName,
    handler: (response) => {
      // Handle payment
    }
  };
  new window.Razorpay(options).open();
}
```

**✅ NEW CODE (Cashfree)**:
```javascript
const createPayment = async () => {
  const response = await fetch('/api/payments/create', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ courseId, amount: coursePrice })
  });
  
  const data = await response.json();
  Cashfree.checkout({
    paymentSessionId: data.data.payment_session_id,
    redirectTarget: '_modal'
  });
}
```

---

## 📝 Checklist for Frontend

- [ ] Uninstall Razorpay: `npm uninstall razorpay`
- [ ] Update HTML script tags (remove Razorpay, add Cashfree)
- [ ] Update .env variables
- [ ] Replace payment component code
- [ ] Update API endpoint from `/cashfree/create` to `/create`
- [ ] Test with `/api/payments/create` endpoint
- [ ] Install Cashfree SDK: `npm install cashfree-js`
- [ ] Verify payment flow works end-to-end

---

## 🧪 Test the Fix

### Using cURL
```bash
# 1. Get token
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass","name":"Test"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# 2. Call CORRECT endpoint
curl -X POST http://localhost:5000/api/payments/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"courseId":1,"amount":999}'

# Expected response (success: true)
```

### Using React/JavaScript
```javascript
const enrollCourse = async (courseId, price) => {
  try {
    // CORRECT endpoint
    const response = await fetch('http://localhost:5000/api/payments/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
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
      alert('Error: ' + data.message);
      return;
    }

    // Open Cashfree checkout
    Cashfree.checkout({
      paymentSessionId: data.data.payment_session_id,
      redirectTarget: '_modal'
    });

  } catch (error) {
    console.error('Payment failed:', error);
  }
}
```

---

## 📚 Reference Files

| File | Purpose |
|------|---------|
| `PAYMENT_ENDPOINT_FIX.md` | Detailed endpoint documentation (in workspace) |
| `PaymentModal_CORRECTED.jsx` | React component with correct URLs (in workspace) |
| `CASHFREE_COMPLETE_SUMMARY.md` | Full integration details |
| `FRONTEND_INTEGRATION_GUIDE.md` | Step-by-step frontend setup |

---

## ✨ Summary

| What | Change |
|------|--------|
| **Endpoint Path** | `/cashfree/create` → `/create` |
| **Gateway** | Razorpay → Cashfree |
| **Payment Script** | Razorpay SDK → Cashfree SDK |
| **Verification** | Razorpay signature → Cashfree signature |
| **Status** | ✅ Backend ready, frontend needs update |

---

## 🎯 Next Steps

1. **Update Frontend URL** from `/api/payments/cashfree/create` to `/api/payments/create`
2. **Remove Razorpay** code from frontend
3. **Add Cashfree** SDK script tag
4. **Test payment** with correct endpoint
5. **Verify enrollment** works end-to-end

---

**File Created**: 20 Feb 2026
**Status**: ✅ Ready to implement
**Difficulty**: Easy (just change URL path)

