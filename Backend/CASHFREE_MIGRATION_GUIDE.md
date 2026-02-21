# Razorpay to Cashfree Migration Guide

## Overview
This document outlines all changes made to migrate your payment system from Razorpay to Cashfree.

## ✅ Completed Changes

### 1. **Dependencies (package.json)**
- **Removed**: `razorpay` package (`^2.9.6`)
- **Added**: `axios` package for HTTP requests (`^1.6.0`)
- **Note**: `crypto` package added (for signature generation)

### 2. **Database Schema (database.sql)**
The `payments` table has been updated with new columns:

**Changes:**
- Default `payment_method`: Changed from `'razorpay'` → `'cashfree'`
- Replaced columns:
  - `razorpay_order_id` → `cashfree_order_id`
  - `razorpay_payment_id` → `cashfree_payment_id`
  - `razorpay_signature` → `cashfree_signature`
- Updated indexes for new column names

**Migration Note**: You'll need to run:
```sql
ALTER TABLE payments 
CHANGE COLUMN razorpay_order_id cashfree_order_id VARCHAR(500),
CHANGE COLUMN razorpay_payment_id cashfree_payment_id VARCHAR(500),
CHANGE COLUMN razorpay_signature cashfree_signature VARCHAR(500),
DROP INDEX idx_razorpay_order_id,
DROP INDEX idx_razorpay_payment_id,
ADD INDEX idx_cashfree_order_id (cashfree_order_id),
ADD INDEX idx_cashfree_payment_id (cashfree_payment_id);
```

### 3. **Payment Routes (routes/payments.js)**
Complete rewrite of payment processing logic:

**Removed:**
- Razorpay SDK initialization
- Razorpay order creation logic
- Razorpay signature verification

**Added:**
- Cashfree API integration using axios
- Order creation through Cashfree REST API
- Payment verification via Cashfree order status check
- Webhook endpoint (`POST /api/payments/webhook`) for payment notifications

**New API Endpoints:**
- `POST /api/payments/create` - Creates Cashfree order
- `POST /api/payments/verify` - Verifies payment status
- `POST /api/payments/webhook` - Receives payment status updates from Cashfree

**Key Features:**
- Uses Cashfree v3 API with headers:
  - `x-api-version`: `2023-08-01`
  - `x-client-id`: Your Cashfree App ID
  - `x-client-secret`: Your Cashfree Secret Key
- Amount handling: Direct currency (₹) instead of paise
- Signature verification using SHA256 HMAC

### 4. **Payment Model (models/PaymentModel.js)**
Added new method:
```javascript
static async getByCashfreeOrderId(orderId)
```
Retrieves payment records by Cashfree order ID for webhook processing.

### 5. **Frontend HTML (test_frontend/payment_test.html)**
Complete rewrite using Cashfree SDK:

**Changes:**
- Removed: Razorpay checkout script
- Added: Cashfree SDK script (`https://sdk.cashfree.com/js/core/cashfree.js`)
- Updated: Checkout flow to use `Cashfree.checkout()` instead of `new Razorpay()`
- Modified payment verification logic for Cashfree response

**Frontend Integration:**
```javascript
// Initialize Cashfree
Cashfree.setPublicKey(publicKey);

// Create checkout
const checkoutOptions = {
    paymentSessionId: order.payment_session_id,
    redirectTarget: '_modal',
};

Cashfree.checkout(checkoutOptions);
```

### 6. **Environment Variables (.env.example)**
Updated configuration:

**Replaced:**
```
RAZORPAY_KEY_ID=xxx
RAZORPAY_KEY_SECRET=xxx
```

**With:**
```
CASHFREE_APP_ID=your_cashfree_app_id_here
CASHFREE_SECRET_KEY=your_cashfree_secret_key_here
CASHFREE_API_ENDPOINT=https://api.cashfree.com/pg
```

**New Variables:**
- `FRONTEND_URL`: Frontend base URL for return redirects
- `BACKEND_URL`: Backend base URL for webhook notifications

### 7. **Test Files**
- `test-payment-flow.js`: Updated payment method from 'razorpay' → 'cashfree'
- `test_frontend/README.md`: Updated documentation with Cashfree setup instructions

### 8. **Postman Collections**
- `Postman_Payments_Collection.json`: Updated verify payment request body
- `Postman_Collection_updated.json`: Updated with Cashfree fields

**Old Fields:**
```json
{
  "razorpay_order_id": "xxx",
  "razorpay_payment_id": "xxx",
  "razorpay_signature": "xxx"
}
```

**New Fields:**
```json
{
  "cashfree_order_id": "xxx",
  "payment_session_id": "xxx"
}
```

---

## 🔧 Next Steps to Complete Integration

### 1. **Install Dependencies**
```bash
npm install
npm install axios
```

### 2. **Update Database**
```bash
# Run migration script or execute the ALTER TABLE commands above
mysql -u root -p coaching_app < database.sql
```

### 3. **Get Cashfree Credentials**
1. Go to https://dashboard.cashfree.com
2. Register/Login to your account
3. Navigate to Settings → API Keys
4. Copy your App ID and Secret Key
5. Add to `.env` file:
```
CASHFREE_APP_ID=your_app_id
CASHFREE_SECRET_KEY=your_secret_key
```

### 4. **Update Frontend Integration**
If you have a React/Vue frontend:
- Replace Razorpay checkout script with Cashfree SDK
- Update payment creation call to receive `payment_session_id` instead of `razorpay_order_id`
- Use `Cashfree.checkout()` instead of `new Razorpay()`

### 5. **Configure Webhooks in Cashfree Dashboard**
1. Go to Settings → Webhooks
2. Add webhook URL: `https://your-backend.com/api/payments/webhook`
3. Select events: Payment completed, failed, cancelled
4. Verify webhook signature in your endpoint

### 6. **Test the Integration**
```bash
# 1. Start your backend
npm start

# 2. Test with provided HTML frontend
open test_frontend/payment_test.html

# 3. Or use Postman collection
# Import: Postman_Payments_Collection.json
```

---

## 📋 API Response Format Changes

### Create Order Response

**Old (Razorpay):**
```json
{
  "success": true,
  "data": {
    "razorpay_order_id": "order_xxx",
    "razorpay_key": "rzp_test_xxx",
    "amount": 49900,
    "currency": "INR"
  }
}
```

**New (Cashfree):**
```json
{
  "success": true,
  "data": {
    "cashfree_order_id": "ORD_xxx",
    "payment_session_id": "session_xxx",
    "order_amount": 499.00,
    "order_currency": "INR",
    "cashfree_app_id": "xxx"
  }
}
```

### Verify Payment Response

**Old:**
```json
{
  "success": true,
  "data": {
    "payment_id": 123,
    "order_id": "order_xxx",
    "verified": true
  }
}
```

**New:**
```json
{
  "success": true,
  "data": {
    "payment_id": 123,
    "order_id": "ORD_xxx",
    "verified": true
  }
}
```

---

## 🔐 Security Considerations

1. **Signature Verification**: Cashfree uses SHA256 HMAC (same as Razorpay but different structure)
2. **API Keys**: Keep `CASHFREE_SECRET_KEY` in `.env` and never expose it
3. **Webhook Verification**: Always verify webhook sender is Cashfree
4. **HTTPS**: Use HTTPS in production for all payment URLs

---

## 🐛 Common Issues and Solutions

### Issue: 401 Unauthorized from Cashfree
**Solution**: Verify your `CASHFREE_APP_ID` and `CASHFREE_SECRET_KEY` are correct

### Issue: Payment verification fails
**Solution**: Check webhook configuration and ensure `order_status` is 'PAID'

### Issue: Session ID mismatch
**Solution**: Ensure the `payment_session_id` is passed correctly from create to verify endpoint

### Issue: Webhook not triggering
**Solution**: 
1. Verify webhook URL is publicly accessible
2. Check Cashfree dashboard webhook logs
3. Ensure endpoint returns HTTP 200

---

## 📊 Testing Checklist

- [ ] Install dependencies (`npm install`)
- [ ] Update database schema
- [ ] Add Cashfree credentials to `.env`
- [ ] Test payment creation endpoint
- [ ] Test payment verification endpoint
- [ ] Test webhook endpoint
- [ ] Test frontend checkout flow
- [ ] Verify enrollment is created after payment
- [ ] Test with actual Cashfree test account
- [ ] Check all payments recorded in database

---

## 💡 Support

For Cashfree integration support:
- Official Docs: https://docs.cashfree.com
- Dashboard: https://dashboard.cashfree.com
- Support: https://support.cashfree.com

---

**Migration Date**: 20 February 2026
**Status**: ✅ Complete
