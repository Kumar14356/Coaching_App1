# 💳 Payment Flow - Complete Integration Guide

## Overview
The payment system now includes complete CRUD operations with a new status endpoint for real-time payment status tracking. The frontend integrates with Razorpay for payment processing.

---

## ✅ Backend Changes Made

### 1. **New Route: `/api/payments/status/:paymentId`** (GET)
- **File**: [routes/payments.js](routes/payments.js)
- **Controller Method**: `getPaymentStatus()`
- **Authentication**: Required (JWT token)
- **Purpose**: Get payment status for frontend polling

**Request**:
```
GET /api/payments/status/1
Authorization: Bearer <token>
```

**Response**:
```json
{
  "success": true,
  "message": "Payment status retrieved successfully",
  "data": {
    "id": 1,
    "status": "pending",
    "amount": 499.99,
    "courseId": 1,
    "transactionId": "test_1771517..."
  }
}
```

### 2. **Updated Routes** [routes/payments.js](routes/payments.js)
```
POST   /api/payments/create              - Create payment (auto-enrolls)
GET    /api/payments/my-payments         - Get user's payments
GET    /api/payments/:paymentId          - Get payment details
GET    /api/payments/status/:paymentId   - Get payment status (NEW)
PUT    /api/payments/:paymentId/status   - Admin: Update status
DELETE /api/payments/:paymentId          - Admin: Delete payment
```

### 3. **New Controller Method** [controllers/PaymentController.js](controllers/PaymentController.js)
```javascript
exports.getPaymentStatus = async(req, res) => {
  // Returns: { id, status, amount, courseId, transactionId }
  // Used by frontend to poll payment status
}
```

---

## ✅ Frontend Changes Made

### 1. **Updated PaymentModal.jsx**
- **File**: `src/components/students/PaymentModal.jsx`
- **Changes**:
  - Removed mock Paytm/PhonePe payment gateway UI
  - Simplified to single "Razorpay" payment method
  - Removed polling logic (will use real Razorpay callback)
  - Cleaner status messaging

**New Payment Methods Available**:
- ✅ Razorpay (real integration ready)

**Previous Methods Removed**:
- ❌ Paytm (mock)
- ❌ PhonePe (mock)

### 2. **Payment Flow Architecture**

```
StudentCourses.jsx
    ↓ (Paid course detected)
PAY: {amount, courseId} → PaymentPage.jsx
    ↓ (Query params received)
    → Opens PaymentModal.jsx
        ↓
        → POST /api/payments/create
        ↓ (Returns paymentId)
        → Opens real Razorpay checkout
        ↓
        → On success: POST /api/enroll/{courseId}
        ↓
        → Redirect to /student/courses
```

---

## 📋 Complete Endpoint Documentation

### **1. Create Payment**
```
POST /api/payments/create
Authorization: Bearer <token>

{
  "courseId": 1,
  "amount": 499.99,
  "paymentMethod": "razorpay",
  "transactionId": "razorpay_1234..." (optional, set by payment gateway)
}

Response:
{
  "success": true,
  "data": {
    "payment_id": 5,
    "user_id": 12,
    "course_id": 1,
    "amount": 499.99,
    "payment_method": "razorpay",
    "transaction_id": null
  }
}

Auto-enrolls student:
  ✓ Creates enrollment record
  ✓ Increments course enrollment count
```

### **2. Get Payment Status** ⭐ NEW
```
GET /api/payments/status/{paymentId}
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "id": 5,
    "status": "pending",
    "amount": 499.99,
    "courseId": 1,
    "transactionId": "razorpay_1234..."
  }
}

Status Values:
  - pending: Initial state
  - success: Payment completed
  - failed: Payment declined
  - refunded: Refund processed
```

### **3. Get Payment Details**
```
GET /api/payments/{paymentId}
Authorization: Bearer <token>

Response includes: id, user_id, course_id, amount, status, 
                   payment_method, transaction_id, created_at
```

### **4. Get My Payments**
```
GET /api/payments/my-payments
Authorization: Bearer <token>

Response: Array of payment objects for current user
```

### **5. Update Payment Status** (Admin Only)
```
PUT /api/payments/{paymentId}/status
Authorization: Bearer <admin-token>

{
  "status": "success" | "failed" | "refunded"
}
```

### **6. Delete Payment** (Admin Only)
```
DELETE /api/payments/{paymentId}
Authorization: Bearer <admin-token>
```

---

## 🔄 Payment Status Lifecycle

```
User initiates payment
         ↓
    CREATE /api/payments/create
         ↓
  Payment record created (status: "pending")
         ↓
  Frontend opens Razorpay checkout
         ↓
  User completes/fails payment
         ↓
    GET /api/payments/status/{id}
         ↓
  Update status based on Razorpay response
         ↓
  If success → POST /api/enroll/{courseId}
         ↓
  Student can access course
```

---

## 🔒 Authentication & Authorization

| Endpoint | Auth Required | Admin Only | Notes |
|----------|:-------------:|:----------:|-------|
| POST /create | ✅ | ❌ | User must be logged in as student |
| GET /my-payments | ✅ | ❌ | Returns only user's payments |
| GET /:id | ✅ | ❌ | Can access own payment OR admin |
| GET /status/:id | ✅ | ❌ | Frontend polls for status updates |
| PUT /:id/status | ✅ | ✅ | Admin updates payment status |
| DELETE /:id | ✅ | ✅ | Admin removes payment record |

---

## 🧪 Testing the Payment Flow

### Quick Test with PowerShell:
```powershell
# 1. Register user
$register = @{
  name = "Test User"
  email = "test@example.com"
  password = "Test@123456"
} | ConvertTo-Json

$reg = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" `
  -Method POST -ContentType "application/json" -Body $register `
  -UseBasicParsing | ConvertFrom-Json

$token = $reg.data.token

# 2. Create payment
$payment = @{
  courseId = 1
  amount = 499.99
  paymentMethod = "razorpay"
} | ConvertTo-Json

$headers = @{
  Authorization = "Bearer $token"
  "Content-Type" = "application/json"
}

$pay = Invoke-WebRequest -Uri "http://localhost:5000/api/payments/create" `
  -Method POST -Headers $headers -Body $payment `
  -UseBasicParsing | ConvertFrom-Json

$paymentId = $pay.data.payment_id
Write-Host "Payment ID: $paymentId"

# 3. Get payment status
$status = Invoke-WebRequest -Uri "http://localhost:5000/api/payments/status/$paymentId" `
  -Headers $headers -UseBasicParsing | ConvertFrom-Json

Write-Host "Status: $($status.data.status)"
```

---

## 🎯 Integration Checklist

### Backend ✅
- [x] Create payment endpoint (auto-enrolls)
- [x] Get payment status endpoint (NEW)
- [x] Get payment details endpoint
- [x] Get user payments endpoint
- [x] Update payment status (admin)
- [x] Delete payment (admin)
- [x] Permission validation
- [x] Database schema ready

### Frontend 🟡
- [x] PaymentModal.jsx simplified (Razorpay only)
- [x] PaymentPage.jsx query param handling
- [x] StudentCourses.jsx enrollment detection
- [ ] Real Razorpay API integration (key setup)
- [ ] Razorpay checkout window
- [ ] Transaction ID capture
- [ ] Error handling for failed payments

### Razorpay Setup ⏳
1. Get Razorpay Key ID from dashboard
2. Add to frontend `.env.local`: `VITE_RAZORPAY_KEY=rzp_live_xxxxx`
3. Update PaymentModal.jsx to use real Razorpay SDK
4. Test end-to-end flow

---

## 📝 Next Steps

### For Frontend Razorpay Integration:
```javascript
// Example: Real Razorpay implementation
const openRazorpay = (paymentId, amount) => {
  const options = {
    key: import.meta.env.VITE_RAZORPAY_KEY,
    amount: amount * 100, // Convert to paise
    currency: "INR",
    name: "Coaching App",
    description: "Course Payment",
    payment_id: paymentId,
    handler: (response) => {
      // Call backend to verify signature
      verifyRazorpayPayment(response);
    },
  };
  const rzp = new Razorpay(options);
  rzp.open();
};
```

### Verify Signature (Backend):
```javascript
// In PaymentController.js
const crypto = require('crypto');

const verifyRazorpaySignature = (paymentId, orderId, signature) => {
  const key = process.env.RAZORPAY_KEY_SECRET;
  const data = paymentId + "|" + orderId;
  const generated_signature = crypto
    .createHmac("sha256", key)
    .update(data)
    .digest("hex");
  
  return generated_signature === signature;
};
```

---

## 🔗 Related Files
- Backend routes: [routes/payments.js](routes/payments.js)
- Backend controller: [controllers/PaymentController.js](controllers/PaymentController.js)
- Backend model: [models/PaymentModel.js](models/PaymentModel.js)
- Frontend modal: `Coaching_frontend/src/components/students/PaymentModal.jsx`
- Frontend page: `Coaching_frontend/src/pages/students/PaymentPage.jsx`
- Student courses: `Coaching_frontend/src/pages/students/StudentCourses.jsx`

---

## ✨ Summary

✅ **Complete backend payment API** with status endpoint
✅ **Frontend ready** for Razorpay integration  
✅ **Auto-enrollment** on payment creation
✅ **MySQL database** schema ready
✅ **Permission validation** in place
✅ **Test endpoints** documented

🎯 **Next**: Add real Razorpay API key and implement checkout in PaymentModal.jsx
