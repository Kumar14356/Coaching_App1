# QUICK REFERENCE - PAYMENT & ENROLLMENT SYSTEM

## 📋 All APIs at a Glance

### Payment APIs (5)
```
POST   /api/payments/create         - Create payment order
POST   /api/payments/verify         - Verify & auto-enroll user
POST   /api/payments/webhook        - Cashfree notifications
GET    /api/payments/my-payments    - User payment history
GET    /api/payments/:paymentId     - Specific payment details
```

### Enrollment APIs (4)
```
POST   /api/enroll/:courseId        - Enroll in course (free/paid)
GET    /api/enroll/my-courses       - List user's courses
GET    /api/enroll/:courseId/status - Check enrollment status
PUT    /api/enroll/:courseId/complete - Mark course completed
```

---

## 🔑 Key Points to Remember

1. **All APIs require Bearer token** (except webhook)
   ```
   Authorization: Bearer <token>
   ```

2. **Payment verify AUTO-CREATES enrollment** ⭐
   - User doesn't need to call enroll endpoint
   - Enrollment is created automatically
   - Course enrollment count auto-incremented

3. **Free course enrollment**
   ```bash
   POST /api/enroll/:courseId
   (with empty body {})
   ```

4. **Paid course enrollment**
   - Via payment flow only
   - Payment verify automatically creates it

5. **Test card** (Cashfree TEST mode)
   - Number: 4111 1111 1111 1111
   - Expiry: Any future date
   - CVV: Any 3 digits

---

## 📊 Database Tables

```
payments
├─ id, user_id, course_id
├─ amount, payment_method
├─ payment_status: 'pending' → 'completed'
└─ external_payment_id (Cashfree order_id)

enrollments
├─ id, user_id, course_id
├─ payment_status: 1 (paid/free), 0 (free)
├─ completed: 0 (in progress), 1 (finished)
└─ enrolled_at, completed_at

courses
├─ id, title, price, isFree
└─ enrolled_count (incrementing)
```

---

## 🔐 Authentication

```bash
# Get token
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password"
}

# Response
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}

# Use in requests
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

## 💳 Payment Flow (5 Steps)

### Step 1: Create Order
```bash
POST /api/payments/create
Authorization: Bearer <token>

{
  "courseId": 1,
  "amount": 299.99
}

Response:
{
  "order_id": "order_abc123",
  "checkout_link": "https://checkout.cashfree.com/...",
  "amount": 299.99
}
```

### Step 2: Open Checkout
- Copy `checkout_link`
- Open in browser/modal
- User completes payment

### Step 3: Verify Payment
```bash
POST /api/payments/verify
Authorization: Bearer <token>

{
  "order_id": "order_abc123",
  "amount": 299.99,
  "courseId": 1
}

Response:
{
  "verified": true,
  "payment_id": 15
}
```

### Step 4: Enrollment Auto-Created ✅
- Automatic: no additional call needed
- User immediately gets access

### Step 5: Check Status
```bash
GET /api/enroll/1/status
Authorization: Bearer <token>

Response:
{
  "enrolled": true,
  "is_paid": 1
}
```

---

## 📝 Enrollment Flow

### Enroll in FREE Course
```bash
POST /api/enroll/:courseId
Authorization: Bearer <token>

{}

Response:
{
  "enrollment_id": 46,
  "course_id": 2
}
```

### Get Enrolled Courses
```bash
GET /api/enroll/my-courses
Authorization: Bearer <token>

Response:
[
  {
    "id": 1,
    "title": "Web Dev",
    "price": 299.99,
    "isFree": false,
    "completed": 0,
    "enrolled_at": "2024-01-15T10:30:45Z",
    "total_videos": 25,
    "total_notes": 10
  }
]
```

### Mark Course Completed
```bash
PUT /api/enroll/:courseId/complete
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Course marked as completed"
}
```

---

## ✅ Testing Commands

```bash
# 1. Create payment
curl -X POST http://localhost:5000/api/payments/create \
  -H "Authorization: Bearer <token>" \
  -d '{"courseId": 1, "amount": 99.99}'

# 2. Get checkout link (from response above)
# Open in browser and complete payment

# 3. Verify payment
curl -X POST http://localhost:5000/api/payments/verify \
  -H "Authorization: Bearer <token>" \
  -d '{"order_id": "order_xyz", "amount": 99.99, "courseId": 1}'

# 4. Check enrollment
curl -X GET http://localhost:5000/api/enroll/1/status \
  -H "Authorization: Bearer <token>"

# 5. Get my courses
curl -X GET http://localhost:5000/api/enroll/my-courses \
  -H "Authorization: Bearer <token>"
```

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| 401 Unauthorized | Check Bearer token, get fresh token from login |
| Route not found | Check endpoint URL spelling, verify routes mounted |
| Payment fails | Check Cashfree in .env, verify amount, check server logs |
| Enrollment not created | Call /verify endpoint (not just /create) |
| DB connection error | Check MySQL is running, verify config/database.js |

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| routes/payments.js | Payment endpoints |
| routes/enrollments.js | Enrollment endpoints |
| controllers/PaymentController.js | Payment logic |
| controllers/EnrollmentController.js | Enrollment logic |
| models/PaymentModel.js | Payment DB operations |
| models/EnrollmentModel.js | Enrollment DB operations |
| PaymentModal_CORRECTED.jsx | Frontend component |
| server.js | Server setup & route mounting |
| config/database.js | MySQL connection |

---

## 📚 Full Documentation

- [COMPLETE_FLOW_VERIFICATION.md](COMPLETE_FLOW_VERIFICATION.md) - Technical details
- [API_TEST_CHECKLIST.md](API_TEST_CHECKLIST.md) - Testing guide
- [PAYMENT_ENROLLMENT_FLOW_DIAGRAM.md](PAYMENT_ENROLLMENT_FLOW_DIAGRAM.md) - Flow diagrams
- [SYSTEM_VERIFICATION_SUMMARY.md](SYSTEM_VERIFICATION_SUMMARY.md) - Full summary

---

## ⚡ Quick Start

**Verify system is working (5 minutes)**:

1. Get token from login
2. Create payment order
3. Complete payment with test card
4. Verify payment
5. Check enrollment exists

**Then**: User can access course

**Status**: ✅ READY FOR PRODUCTION

---

*Last Updated: 2024-01-15*
