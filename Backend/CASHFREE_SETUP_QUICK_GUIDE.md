# Cashfree Payment Gateway - Quick Setup Guide

## 🚀 Quick Start (5 minutes)

### Step 1: Register Cashfree Account (2 mins)
1. Go to https://dashboard.cashfree.com
2. Click "Sign Up" 
3. Fill in details (Email, Password, Company Name)
4. Verify email
5. Login to dashboard

### Step 2: Get API Credentials (1 min)
1. Click on **Settings** (gear icon)
2. Select **API Keys**
3. You'll see two "Public Key" and "Secret Key" sections
4. Look for **Test environment** keys
5. Copy the following:
   - **App ID** (also called Merchant ID or Business ID)
   - **Secret Key**

### Step 3: Update Environment File (30 secs)
Edit `/Users/naveen/Desktop/ANKIT/Coaching/Backend_file/.env`:

```bash
# Replace these lines:
CASHFREE_APP_ID=test_app_id_123456
CASHFREE_SECRET_KEY=test_secret_key_123456

# With your actual credentials:
CASHFREE_APP_ID=your_actual_app_id_from_dashboard
CASHFREE_SECRET_KEY=your_actual_secret_key_from_dashboard
CASHFREE_API_ENDPOINT=https://api.cashfree.com/pg
```

### Step 4: Restart Server (30 secs)
```bash
# Stop current server (Ctrl+C)
# Then restart:
npm start
```

### Step 5: Test Payment Integration (1 min)
```bash
node test-all-apis-cashfree.js
```

**Expected Output**: ✅ All payment tests should pass

---

## 📋 Environment Variables

### Required
```bash
# Cashfree Credentials (get from https://dashboard.cashfree.com)
CASHFREE_APP_ID=xxxx
CASHFREE_SECRET_KEY=xxxx

# URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
```

### Optional
```bash
CASHFREE_API_ENDPOINT=https://api.cashfree.com/pg  # Default is set
```

---

## 🧪 Test Payment Flow

After setup, test payment creation:
```bash
curl -X POST http://localhost:5000/api/payments/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "courseId": 1,
    "amount": 499.99,
    "currency": "INR"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "cashfree_order_id": "ORD_xxxx",
    "payment_session_id": "session_xxxx",
    "order_amount": 499.99,
    "order_currency": "INR"
  }
}
```

---

## 🔗 Webhook Setup (Optional but Recommended)

### In Cashfree Dashboard:
1. Settings → **Webhooks**
2. Click "Add Webhook"
3. Enter URL: `https://your-domain.com/api/payments/webhook`
4. Select events:
   - Payment succeeded
   - Payment failed
   - Payment cancelled
5. Click Create

### In Your Backend:
The webhook endpoint is already implemented at:
- **Endpoint**: `POST /api/payments/webhook`
- **Status**: ✅ Ready to receive events

---

## 💳 Test Card Details

After integrating, use these for testing:

### Visa (Success)
- Card: `4111 1111 1111 1111`
- Expiry: `12/25`
- CVV: `123`

### MasterCard (Success)
- Card: `5555 5555 5555 4444`
- Expiry: `12/25`
- CVV: `123`

### Always Fails
- Card: `4000 0000 0000 0002`
- Expiry: `12/25`
- CVV: `123`

---

## ❓ Troubleshooting

### "Cashfree keys not configured"
**Solution**: 
- Verify `.env` file has credentials
- Restart server: `npm start`
- Check credentials are correct

### "Invalid API Credentials"
**Solution**:
- Double-check App ID and Secret Key
- Ensure no extra spaces in `.env`
- Verify using Test environment keys (not Live)

### "Payment creation failed"
**Solution**:
- Check network connectivity
- Verify Cashfree status page: https://status.cashfree.com
- Check rate limits aren't exceeded

---

## 📊 Current Status

| Component | Status | Notes |
|-----------|--------|-------|
| Backend | ✅ Running | Port 5000 |
| Auth APIs | ✅ Working | Registration, Login functional |
| Course APIs | ✅ Working | Can retrieve courses |
| Cashfree Code | ✅ Implemented | Ready for activation |
| Credentials | 🟡 Pending | Needs configuration |
| Payment Tests | 🟡 Ready | Will pass after credentials |

---

## 🎯 Next Steps

1. ✅ Get Cashfree credentials (5 mins)
2. ✅ Update `.env` file
3. ✅ Restart server
4. ✅ Test payment flow
5. ✅ Deploy to production

---

## 📞 Support

- **Cashfree Docs**: https://docs.cashfree.com
- **Cashfree Dashboard**: https://dashboard.cashfree.com
- **Status Page**: https://status.cashfree.com
- **API Reference**: https://dev.cashfree.com

---

## 🔒 Security Best Practices

1. **Never commit `.env`** with real credentials
2. **Use Test Keys** initially
3. **Rotate keys** periodically
4. **Keep Secret Key private** (never expose to frontend)
5. **Use HTTPS** in production
6. **Validate webhook signatures** (already implemented)

---

**Last Updated**: 20 February 2026
**Setup Time**: ~5 minutes
**Difficulty**: 🟢 Easy
