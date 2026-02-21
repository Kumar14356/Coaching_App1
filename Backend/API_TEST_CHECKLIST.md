# Complete API Test Checklist - Payment & Enrollment Flow

## Prerequisites
- ✅ Backend running on port 5000
- ✅ MySQL database connected
- ✅ Cashfree credentials configured in .env
- ✅ JWT token available (from login)

---

## SECTION 1: PAYMENT API TESTING

### Test 1.1: Create Payment Order
**Endpoint**: `POST /api/payments/create`  
**Required**: Bearer Token

```bash
curl -X POST http://localhost:5000/api/payments/create \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "courseId": 1,
    "amount": 99.99
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "order_id": "order_xyz123",
    "checkout_link": "https://checkout.cashfree.com/pay/...",
    "amount": 99.99,
    "currency": "INR"
  }
}
```

**Verification**:
- [ ] Response code is 200
- [ ] Contains order_id (unique)
- [ ] Contains checkout_link (Cashfree URL)
- [ ] Amount matches request
- [ ] Database has pending payment record

**Troubleshooting**:
- If `401`: Token invalid or missing
- If `400`: Invalid courseId or amount
- If `500`: Server error, check logs with `npm run logs`

---

### Test 1.2: Simulate Payment Completion
**Manual Step**: Open checkout_link in browser and complete payment

**Steps**:
1. Copy `checkout_link` from Test 1.1 response
2. Open in browser: `https://checkout.cashfree.com/pay/...`
3. Enter test card: `4111 1111 1111 1111`
4. Enter any future date and any 3-digit CVV
5. Complete payment

---

### Test 1.3: Verify Payment
**Endpoint**: `POST /api/payments/verify`  
**Required**: Bearer Token + order_id from Test 1.1

```bash
curl -X POST http://localhost:5000/api/payments/verify \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "order_xyz123",
    "amount": 99.99,
    "courseId": 1
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "payment_id": 15,
    "order_id": "order_xyz123",
    "verified": true
  }
}
```

**Verification**:
- [ ] Response code is 200
- [ ] Success is true
- [ ] Returns payment_id
- [ ] Database payment status = 'completed'
- [ ] **CRITICAL**: Enrollment record automatically created
- [ ] Course enrollment count increased

---

### Test 1.4: Get User Payment History
**Endpoint**: `GET /api/payments/my-payments`  
**Required**: Bearer Token

```bash
curl -X GET http://localhost:5000/api/payments/my-payments \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

**Expected Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 15,
      "course_id": 1,
      "amount": 99.99,
      "payment_method": "cashfree",
      "payment_status": "completed",
      "created_at": "2024-01-15T10:30:45.000Z"
    }
  ]
}
```

**Verification**:
- [ ] Response code is 200
- [ ] Array contains payment from Test 1.1
- [ ] Status shows 'completed'
- [ ] Only shows user's payments (not other users)

---

### Test 1.5: Get Specific Payment
**Endpoint**: `GET /api/payments/:paymentId`  
**Required**: Bearer Token

```bash
curl -X GET http://localhost:5000/api/payments/15 \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "id": 15,
    "user_id": 5,
    "course_id": 1,
    "amount": 99.99,
    "payment_method": "cashfree",
    "payment_status": "completed",
    "external_payment_id": "order_xyz123",
    "created_at": "2024-01-15T10:30:45.000Z",
    "updated_at": "2024-01-15T10:30:50.000Z"
  }
}
```

**Verification**:
- [ ] Response code is 200
- [ ] Returns correct payment details
- [ ] Matches data from Test 1.4

---

## SECTION 2: ENROLLMENT API TESTING

### Test 2.1: Check Enrollment Status (After Payment)
**Endpoint**: `GET /api/enroll/:courseId/status`  
**Required**: Bearer Token

```bash
curl -X GET http://localhost:5000/api/enroll/1/status \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

**Expected Response** (after payment in Test 1.3):
```json
{
  "success": true,
  "data": {
    "enrolled": true,
    "is_paid": 1,
    "completed": 0,
    "completed_at": null,
    "enrolled_at": "2024-01-15T10:30:45.000Z"
  }
}
```

**Verification**:
- [ ] Response code is 200
- [ ] enrolled = true (auto-created by payment verify)
- [ ] is_paid = 1 (payment marked it as paid)
- [ ] completed = 0 (not yet completed)
- [ ] enrolled_at matches payment completion time

---

### Test 2.2: Get User's Enrolled Courses
**Endpoint**: `GET /api/enroll/my-courses`  
**Required**: Bearer Token

```bash
curl -X GET http://localhost:5000/api/enroll/my-courses \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Student courses retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Web Development Basics",
      "description": "Learn HTML, CSS, JavaScript",
      "thumbnail": "http://...",
      "rating": 4.5,
      "price": 99.99,
      "isFree": false,
      "completed": 0,
      "enrolled_at": "2024-01-15T10:30:45.000Z",
      "total_videos": 25,
      "total_notes": 10
    }
  ]
}
```

**Verification**:
- [ ] Response code is 200
- [ ] Array contains course purchased in Test 1.1
- [ ] Shows course metadata (videos, notes count)
- [ ] Shows enrollment date
- [ ] Can use thumbnail and pricing for UI

---

### Test 2.3: Enroll in Free Course
**Endpoint**: `POST /api/enroll/:courseId`  
**Required**: Bearer Token, Student role  
**Note**: Use a different course that is_free = true

```bash
curl -X POST http://localhost:5000/api/enroll/2 \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Expected Response** (if course is free and not already enrolled):
```json
{
  "success": true,
  "message": "Enrolled successfully",
  "data": {
    "enrollment_id": 46,
    "course_id": 2
  }
}
```

**Verification**:
- [ ] Response code is 201
- [ ] Returns enrollment_id
- [ ] No payment required for free courses
- [ ] Immediate enrollment possible

**Error Case**: Already enrolled
```json
{
  "success": false,
  "message": "Already enrolled in this course"
}
```
- [ ] Returns 400
- [ ] Clear error message

---

### Test 2.4: Mark Course as Completed
**Endpoint**: `PUT /api/enroll/:courseId/complete`  
**Required**: Bearer Token

```bash
curl -X PUT http://localhost:5000/api/enroll/1/complete \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Course marked as completed"
}
```

**Verification**:
- [ ] Response code is 200
- [ ] Database updated: completed = 1, completed_at = NOW()

**Verify Completion**:
```bash
curl -X GET http://localhost:5000/api/enroll/1/status \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

Response should show:
```json
{
  "success": true,
  "data": {
    "enrolled": true,
    "completed": 1,
    "completed_at": "2024-01-15T11:45:30.000Z"
  }
}
```

---

## SECTION 3: SECURITY & AUTHENTICATION TESTING

### Test 3.1: Missing Authorization Header
**Endpoint**: `GET /api/enroll/my-courses` (without token)

```bash
curl -X GET http://localhost:5000/api/enroll/my-courses
```

**Expected Response**:
```json
{
  "success": false,
  "message": "Unauthorized"
}
```

**Verification**:
- [ ] Response code is 401
- [ ] Returns error message
- [ ] Doesn't return user data

---

### Test 3.2: Invalid Token
**Endpoint**: `GET /api/enroll/my-courses` (with invalid token)

```bash
curl -X GET http://localhost:5000/api/enroll/my-courses \
  -H "Authorization: Bearer invalid_token_xyz"
```

**Expected Response**:
```json
{
  "success": false,
  "message": "Invalid token"
}
```

**Verification**:
- [ ] Response code is 401
- [ ] Rejects malformed or expired tokens

---

### Test 3.3: Non-Student User (if you have admin account)
**Endpoint**: `POST /api/enroll/:courseId`

```bash
curl -X POST http://localhost:5000/api/enroll/1 \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Expected Response** (if not student):
```json
{
  "success": false,
  "message": "Access denied"
}
```

**Verification**:
- [ ] Response code is 403
- [ ] Admin cannot enroll (role-based access control)

---

## SECTION 4: ERROR HANDLING TESTING

### Test 4.1: Invalid Course ID
**Endpoint**: `POST /api/payments/create`

```bash
curl -X POST http://localhost:5000/api/payments/create \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "courseId": 99999,
    "amount": 99.99
  }'
```

**Expected Response**:
```json
{
  "success": false,
  "message": "Course not found"
}
```

**Verification**:
- [ ] Returns 400 or 404
- [ ] Prevents payment for non-existent course

---

### Test 4.2: Amount Mismatch
**Endpoint**: `POST /api/payments/verify`

```bash
curl -X POST http://localhost:5000/api/payments/verify \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "order_xyz123",
    "amount": 50.00,
    "courseId": 1
  }'
```

**Expected Response**:
```json
{
  "success": false,
  "message": "Payment amount does not match"
}
```

**Verification**:
- [ ] Returns 400
- [ ] Prevents fraudulent payment verification
- [ ] Security feature: amount must match exactly

---

### Test 4.3: Invalid Order ID
**Endpoint**: `POST /api/payments/verify`

```bash
curl -X POST http://localhost:5000/api/payments/verify \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "invalid_order_id",
    "amount": 99.99,
    "courseId": 1
  }'
```

**Expected Response**:
```json
{
  "success": false,
  "message": "Payment verification failed - Order not found"
}
```

**Verification**:
- [ ] Returns 400
- [ ] Verifies with Cashfree before marking complete

---

## SECTION 5: DATA FLOW VERIFICATION

### Test 5.1: Complete User Journey
**Scenario**: New user purchases course and accesses it

**Steps**:
1. ✅ [Test 1.1] Create payment order
2. ✅ [Test 1.2] Complete payment in Cashfree checkout
3. ✅ [Test 1.3] Verify payment (enrollment auto-created)
4. ✅ [Test 2.1] Check enrollment status (should be enrolled)
5. ✅ [Test 2.2] Get enrolled courses (course appears)
6. ✅ [Test 2.4] Mark course as completed
7. ✅ [Test 1.4] View payment in history

**Result**: ✅ Complete flow works end-to-end

---

### Test 5.2: Multiple Purchases
**Scenario**: User buys multiple courses

**Steps**:
1. ✅ Complete Test 5.1 with courseId=1
2. ✅ Complete Test 5.1 again with courseId=3
3. ✅ [Test 2.2] Get enrolled courses (both appear)
4. ✅ [Test 1.4] Payment history (both payments shown)

**Result**: ✅ User can purchase multiple courses

---

### Test 5.3: Free + Paid Mix
**Scenario**: User enrolls in free course, then paid course

**Steps**:
1. ✅ [Test 2.3] Enroll in free course (courseId=2)
2. ✅ [Test 1.1] Purchase paid course (courseId=1)
3. ✅ [Test 2.2] Get enrolled courses (both appear)

**Result**: ✅ Both free and paid enrollments work together

---

## SECTION 6: DATABASE VERIFICATION

### Test 6.1: Check Payments Table
```sql
SELECT * FROM payments ORDER BY created_at DESC LIMIT 1;
```

**Verification**:
- [ ] Latest payment from Test 1.1 is present
- [ ] user_id matches logged-in user
- [ ] course_id = 1
- [ ] amount = 99.99
- [ ] payment_method = 'cashfree'
- [ ] payment_status = 'completed' (after verify)
- [ ] external_payment_id matches order_id

---

### Test 6.2: Check Enrollments Table
```sql
SELECT * FROM enrollments WHERE course_id = 1 ORDER BY enrolled_at DESC LIMIT 1;
```

**Verification**:
- [ ] Enrollment record exists
- [ ] user_id matches logged-in user
- [ ] course_id = 1
- [ ] payment_status = 1 (true)
- [ ] enrolled_at = payment completion time
- [ ] completed = 0 (until marked complete)

---

### Test 6.3: Check Course Enrollment Count
```sql
SELECT id, title, enrolled_count FROM courses WHERE id = 1;
```

**Verification**:
- [ ] enrolled_count increased by 1
- [ ] Incremented at payment verification

---

## SECTION 7: FRONTEND INTEGRATION TEST

### Test 7.1: Payment Modal Component
**File**: [PaymentModal_CORRECTED.jsx](PaymentModal_CORRECTED.jsx)

**Verification**:
- [ ] Component receives courseId and amount
- [ ] Uses correct endpoint: `/api/payments/create`
- [ ] Includes Bearer token in headers
- [ ] Opens Cashfree checkout
- [ ] Calls verify endpoint after payment
- [ ] Shows success/error messages

---

### Test 7.2: Test HTML Page
**URL**: `http://localhost:5000/test-cashfree`

**Steps**:
1. Open browser to `http://localhost:5000/test-cashfree`
2. Click "Get Auth Token"
3. Enter valid credentials
4. Click "Create Order"
5. Copy checkout link and open in new tab
6. Complete payment with test card
7. Return to test page
8. Enter order_id and click "Verify Payment"

**Verification**:
- [ ] All buttons work correctly
- [ ] Responses display in console

---

## SUMMARY CHECKLIST

### Payment Testing: ✅
- [ ] Create payment order
- [ ] Verify payment
- [ ] Get payment history
- [ ] Get specific payment

### Enrollment Testing: ✅
- [ ] Check enrollment status
- [ ] Get enrolled courses
- [ ] Enroll in free course
- [ ] Mark course completed

### Security Testing: ✅
- [ ] Missing auth header returns 401
- [ ] Invalid token returns 401
- [ ] Non-student role denied
- [ ] Invalid course rejected
- [ ] Amount mismatch rejected
- [ ] Invalid order rejected

### Data Flow: ✅
- [ ] Complete journey end-to-end
- [ ] Multiple purchases working
- [ ] Free + Paid mix working
- [ ] Database records correct

### Frontend: ✅
- [ ] Payment modal component ready
- [ ] Test page functional

---

## If Tests Fail

### Issue: "Route not found"
**Solution**: 
- Check endpoint URL spelling
- Verify Bearer token is included
- Restart server if routes changed

### Issue: 401 Unauthorized
**Solution**:
- Get fresh token from login endpoint
- Verify token format: `Authorization: Bearer <token>`
- Check token expiration

### Issue: Payment not completing
**Solution**:
- Verify Cashfree credentials in .env
- Check test card: 4111 1111 1111 1111
- Use future expiry date
- Check console logs: `npm run logs` or `tail -f server.log`

### Issue: Enrollment not auto-creating
**Solution**:
- Verify verify endpoint is called (not just create)
- Check DB logs for errors
- Verify payment_status in response is 'PAID'
- Check enrollments table for record

### Issue: Database errors
**Solution**:
- Verify MySQL is running
- Check database.js connection
- Run: `mysql -u root -p coaching_app_db`
- Verify tables exist: `SHOW TABLES;`

---

## Test Results Log

| Test | Course | Amount | Status | Date | Notes |
|------|--------|--------|--------|------|-------|
| 1.1 | 1 | 99.99 | ✅ | | |
| 1.3 | 1 | 99.99 | ✅ | | |
| 2.2 | - | - | ✅ | | |
| | | | | | |

---

## Notes
- Always use Bearer token from login endpoint
- Test card: 4111 1111 1111 1111 (any future date, any CVV)
- Replace `<YOUR_TOKEN>` with actual token
- Database must have course with id=1
- Server must be running on port 5000

---

*Last Updated: 2024-01-15*  
*System: Cashfree Payment Integration*
