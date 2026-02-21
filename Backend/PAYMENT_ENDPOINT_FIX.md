# ✅ Payment Endpoint Fix - Correct URLs

## 🔴 WRONG URLs (Don't use these)
```
❌ POST http://localhost:5000/api/payments/cashfree/create
❌ POST http://localhost:5000/api/payments/razorpay/create
❌ POST http://localhost:5000/api/payments/checkout
```

## 🟢 CORRECT URLs (Use these)
```
✅ POST http://localhost:5000/api/payments/create
✅ POST http://localhost:5000/api/payments/verify
✅ POST http://localhost:5000/api/payments/webhook
```

---

## ✅ API Endpoints Reference

### 1. Create Payment Order
```bash
POST /api/payments/create
Headers:
  Authorization: Bearer {JWT_TOKEN}
  Content-Type: application/json

Body:
{
  "courseId": 1,
  "amount": 999,
  "currency": "INR"
}

Response:
{
  "success": true,
  "data": {
    "cashfree_order_id": "ORD_...",
    "payment_session_id": "SESSION_...",
    "amount": 999,
    "currency": "INR"
  }
}
```

### 2. Verify Payment
```bash
POST /api/payments/verify
Headers:
  Authorization: Bearer {JWT_TOKEN}
  Content-Type: application/json

Body:
{
  "cashfree_order_id": "ORD_...",
  "payment_session_id": "SESSION_...",
  "courseId": 1,
  "amount": 999
}

Response:
{
  "success": true,
  "data": {
    "cashfree_payment_id": "PAY_...",
    "status": "completed",
    "enrollment_created": true
  }
}
```

### 3. Webhook (Automatically Called)
```bash
POST /api/payments/webhook
(Cashfree will call this automatically)
```

---

## 🧪 Test Endpoint with cURL

```bash
# 1. Get auth token
TOKEN=$(curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  | jq -r '.data.token')

# 2. Create payment
curl -X POST http://localhost:5000/api/payments/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"courseId":1,"amount":999,"currency":"INR"}'

# 3. Verify payment (after successful Cashfree checkout)
curl -X POST http://localhost:5000/api/payments/verify \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"cashfree_order_id":"ORD_123","payment_session_id":"SESSION_123","courseId":1,"amount":999}'
```

---

## 🚀 Correct Payment Flow

1. **Frontend**: User clicks "Enroll" → Calls `/api/payments/create`
2. **Backend**: Creates Cashfree order → Returns `payment_session_id`
3. **Frontend**: Opens Cashfree checkout with `payment_session_id`
4. **User**: Enters card details → Completes payment
5. **Cashfree**: Sends webhook to `/api/payments/webhook`
6. **Frontend**: Calls `/api/payments/verify` → Confirms enrollment
7. **Backend**: Updates database → Enrollment confirmed ✅

---

## ❌ Remove Razorpay From Frontend

If you have any of these in your frontend code, **REMOVE THEM**:

### Remove Razorpay Script
```html
<!-- ❌ REMOVE THIS -->
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

### Remove Razorpay Package
```bash
npm uninstall razorpay
```

### Remove Razorpay API Calls
```javascript
// ❌ REMOVE THIS CODE
new window.Razorpay({
  key: RAZORPAY_KEY_ID,
  amount: amount * 100,
  // ...
})
```

### Remove Razorpay Environment Variables
```env
# ❌ REMOVE THESE LINES
VITE_RAZORPAY_KEY_ID=xxx
VITE_RAZORPAY_KEY_SECRET=xxx
```

---

## ✅ Use Cashfree Instead

### Use Cashfree Script
```html
<!-- ✅ USE THIS -->
<script src="https://sdk.cashfree.com/js/core/cashfree.js"></script>
```

### Use Cashfree Package (if needed)
```bash
npm install cashfree-js
```

### Use Cashfree API Calls
```javascript
// ✅ USE THIS CODE
Cashfree.checkout({
  paymentSessionId: order.payment_session_id,
  redirectTarget: '_modal'
})
```

---

## 📋 Frontend Migration Checklist

- [ ] Remove Razorpay script tags from HTML
- [ ] Remove `npm install razorpay`
- [ ] Remove Razorpay environment variables
- [ ] Remove old Razorpay payment code
- [ ] Add Cashfree script: `https://sdk.cashfree.com/js/core/cashfree.js`
- [ ] Update payment endpoint: `/api/payments/create` (not `/cashfree/create`)
- [ ] Update verification endpoint: `/api/payments/verify`
- [ ] Add Cashfree public key to localStorage or component
- [ ] Test payment flow: Register → Browse → Enroll → Pay → Verify

---

## 🔍 Verify Your Setup

### Check Backend Routes Are Working
```bash
# Should return 200
curl http://localhost:5000/api/health

# Should return list of courses
curl http://localhost:5000/api/courses
```

### Check Payment Route Exists
```bash
# First get token
TOKEN=$(curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  | jq -r '.data.token')

# Then test payment endpoint
curl -X POST http://localhost:5000/api/payments/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"courseId":1,"amount":999}'
```

If you get `success: true`, the backend is working correctly. ✅

---

## 🎯 Quick Reference

| What? | Where? | URL |
|-------|--------|-----|
| Create Payment | Backend | POST `/api/payments/create` |
| Verify Payment | Backend | POST `/api/payments/verify` |
| Get Courses | Backend | GET `/api/courses` |
| Login | Backend | POST `/api/auth/login` |
| Payment Modal | Frontend | See `PAYMENT_MODAL_COMPONENT.jsx` |

---

**Status**: ✅ Endpoints are correct at `/api/payments/create` and `/api/payments/verify`

**Next Step**: Use the correct URLs in your frontend code
