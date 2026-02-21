Payment Flow Test

This folder contains a minimal frontend test page to exercise the backend payment endpoints:

Files
- `payment_test.html` — single-page test UI. Opens Cashfree checkout after creating an order.

Preconditions
- Backend server running (default `http://localhost:5000`).
- Set environment variables in your backend `.env`:
  - `CASHFREE_APP_ID` — your Cashfree app ID (from https://dashboard.cashfree.com)
  - `CASHFREE_SECRET_KEY` — your Cashfree secret key
  - `JWT_SECRET` — already used by your auth routes
- You must have a valid JWT token from `POST /api/auth/login` (copy/paste into the page). The test page uses the JWT for calls to the protected endpoints.

How to run
1. Start your backend server:

```powershell
cd "c:\Users\kumar\Desktop\Coaching app\Backend"
npm start
```

2. Open `test_frontend/payment_test.html` in your browser (double-click or open file:// path).

3. Paste a valid JWT token into the token field (from `POST /api/auth/login`) or leave empty if endpoints are unprotected in your environment.

4. Enter `courseId` and `amount` (amount in INR; the page will convert to paise automatically when creating the order).

5. Click `Create Order & Open Cashfree Checkout` and complete the payment using Cashfree test cards.

Notes
- The page loads Cashfree's SDK from CDN; if you are offline it won't work.
- This is a manual test harness (not automated). It demonstrates the full frontend flow: create order -> checkout -> verify.
- For automated testing, you can create scripts that call `/api/payments/create` and then POST to `/api/payments/verify` with the payment session ID from Cashfree.

If you want, I can:
- Add a simple static route to serve this page from the backend at `/test/payment`.
- Create a Postman script to sequentially call create -> (mock) verify for quick CI-style tests.
