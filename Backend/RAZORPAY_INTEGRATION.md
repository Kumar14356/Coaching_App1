# Razorpay Integration

This file explains required env vars and shows minimal frontend + backend call flow to use the newly added Razorpay endpoints at `/api/payments/create` and `/api/payments/verify`.

## Env variables
- `RAZORPAY_KEY_ID` — your Razorpay key id
- `RAZORPAY_KEY_SECRET` — your Razorpay key secret

Add them to your `.env` (don't commit secrets).

## Backend endpoints (already added)
- `POST /api/payments/create` (protected) — body: `{ courseId, amount }` → returns `{ razorpay_order_id, razorpay_key, amount, currency }`
- `POST /api/payments/verify` (protected) — body: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId, amount }` → verifies signature, creates payment record, enrolls/updates enrollment

## Frontend flow (example)
1. Request an order from backend:

```js
// obtain authToken via your login flow
const resp = await fetch('/api/payments/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify({ courseId: 123, amount: 499.0 })
});
const data = await resp.json();
// data.data.razorpay_order_id, data.data.razorpay_key, data.data.amount
```

2. Open Razorpay Checkout (client script must be included on page):

```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

```js
const options = {
  key: data.data.razorpay_key,
  amount: data.data.amount, // amount in paise
  currency: data.data.currency,
  name: 'Your App Name',
  description: 'Course purchase',
  order_id: data.data.razorpay_order_id,
  handler: async function (response) {
    // response contains razorpay_payment_id, razorpay_order_id, razorpay_signature
    const verifyResp = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
        courseId: 123,
        amount: data.data.amount
      })
    });
    const verifyData = await verifyResp.json();
    if (verifyData.success) {
      // payment verified — redirect or show success
    } else {
      // handle failure
    }
  }
};

const rzp = new Razorpay(options);
rzp.open();
```

3. On success the backend will create/update payment and enrollment records.

## Next suggestions
- Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to `.env` and restart server.
- Run a manual test using a test key and Razorpay test card details.
- Optionally add a pending payment DB record when creating orders so you can track abandoned checkouts.
