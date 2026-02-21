# Frontend Integration Guide - Cashfree Payment System

**Last Updated**: 20 February 2026

---

## 📋 Quick Summary

Your backend is **100% ready** with:
- ✅ Cashfree credentials configured
- ✅ Payment APIs implemented
- ✅ Notification system ready
- ✅ Database schema with all tables
- ✅ Error handling & logging

**What's remaining**: Frontend integration (React/Vue/Angular)

---

## 🚀 Step 1: Setup React Environment

### Install Dependencies
```bash
npm install cashfree-js axios
```

### Add to .env
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_CASHFREE_PUBLIC_KEY=YOUR_PUBLIC_KEY
```

### Get Public Key from Cashfree
1. Go to https://dashboard.cashfree.com
2. Settings → API Keys
3. Copy the **Public Key** (different from Secret Key)
4. Add to your .env file

---

## 🔧 Step 2: Copy Frontend Components

### Copy Files to Your Project
```bash
# Copy Payment Modal Component
cp PAYMENT_MODAL_COMPONENT.jsx src/Components/PaymentModal.jsx

# Copy Styles
cp PAYMENT_MODAL_STYLE.css src/Components/PaymentModal.css

# Create Notifications Component (uses template below)
# Create Enrollment Component (uses template below)
```

---

## 📱 Step 3: Create Notifications Component

Create `src/Components/NotificationCenter.jsx`:

```jsx
import React, { useState, useEffect } from 'react';
import './NotificationCenter.css';

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    if (!token) return;

    // Fetch unread count
    fetchUnreadCount();

    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [token]);

  const fetchUnreadCount = async () => {
    try {
      const res = await fetch(`${API_URL}/api/notifications/unread/count`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setUnreadCount(data.data.unread_count);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_URL}/api/notifications/unread`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setNotifications(data.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      fetchNotifications();
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️',
      payment: '💳',
      ticket: '🎫',
      enrollment: '📚'
    };
    return icons[type] || 'ℹ️';
  };

  return (
    <div className="notification-center">
      <button className="notification-bell" onClick={handleOpen}>
        🔔
        {unreadCount > 0 && (
          <span className="badge">{unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            <button className="close-btn" onClick={handleOpen}>×</button>
          </div>
          
          <div className="notification-list">
            {notifications.length === 0 ? (
              <p className="empty">No new notifications</p>
            ) : (
              notifications.map(notif => (
                <div key={notif.id} className={`notification-item type-${notif.type}`}>
                  <span className="icon">{getNotificationIcon(notif.type)}</span>
                  <div className="content">
                    <p className="message">{notif.message}</p>
                    <span className="time">{new Date(notif.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
```

Create `src/Components/NotificationCenter.css`:

```css
.notification-center {
  position: relative;
}

.notification-bell {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  position: relative;
}

.badge {
  position: absolute;
  top: -5px;
  right: -8px;
  background: #dc3545;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.notification-dropdown {
  position: absolute;
  top: 40px;
  right: 0;
  width: 350px;
  max-height: 500px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
}

.notification-header h3 {
  margin: 0;
}

.notification-header .close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
}

.notification-list {
  overflow-y: auto;
  max-height: 400px;
}

.notification-item {
  display: flex;
  gap: 10px;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
}

.notification-item:hover {
  background: #f9f9f9;
}

.notification-item .icon {
  font-size: 20px;
  flex-shrink: 0;
}

.notification-item .content {
  flex: 1;
}

.notification-item .message {
  margin: 0;
  font-size: 14px;
  color: #333;
}

.notification-item .time {
  display: block;
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.notification-item.type-success {
  border-left: 3px solid #28a745;
}

.notification-item.type-error {
  border-left: 3px solid #dc3545;
}

.notification-item.type-payment {
  border-left: 3px solid #667eea;
}

.empty {
  text-align: center;
  padding: 20px;
  color: #999;
  margin: 0;
}
```

---

## 🛒 Step 4: Create Enrollment/Course Card Component

Create `src/Components/CourseCard.jsx`:

```jsx
import React, { useState } from 'react';
import PaymentModal from './PaymentModal';
import './CourseCard.css';

const CourseCard = ({ course, isEnrolled, onEnrollSuccess }) => {
  const [showPayment, setShowPayment] = useState(false);
  const [notification, setNotification] = useState(null);

  const handleEnrollClick = () => {
    if (isEnrolled) return;
    setShowPayment(true);
  };

  const handlePaymentSuccess = async (paymentData) => {
    setShowPayment(false);
    setNotification({
      type: 'success',
      message: `Successfully enrolled in ${paymentData.courseName}!`
    });
    
    // Callback to parent to update enrollment status
    onEnrollSuccess?.(course.id);
  };

  return (
    <>
      <div className="course-card">
        <div className="course-image">
          <img src={course.thumbnail} alt={course.title} />
          {isEnrolled && <span className="enrolled-badge">✓ Enrolled</span>}
        </div>

        <div className="course-content">
          <h3>{course.title}</h3>
          <p className="description">{course.description}</p>
          
          <div className="course-footer">
            <span className="price">₹{parseFloat(course.price).toFixed(2)}</span>
            <button
              className={`btn-enroll ${isEnrolled ? 'enrolled' : ''}`}
              onClick={handleEnrollClick}
              disabled={isEnrolled}
            >
              {isEnrolled ? '✓ Enrolled' : 'Enroll Now'}
            </button>
          </div>
        </div>
      </div>

      {showPayment && (
        <PaymentModal
          courseId={course.id}
          courseName={course.title}
          coursePrice={course.price}
          onSuccess={handlePaymentSuccess}
          onCancel={() => setShowPayment(false)}
          onNotification={setNotification}
        />
      )}
    </>
  );
};

export default CourseCard;
```

Create `src/Components/CourseCard.css`:

```css
.course-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.course-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.course-image {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
  background: #f0f0f0;
}

.course-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.enrolled-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #28a745;
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
}

.course-content {
  padding: 20px;
}

.course-content h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
  color: #333;
}

.course-content .description {
  margin: 0 0 15px 0;
  font-size: 14px;
  color: #666;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.course-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 22px;
  font-weight: bold;
  color: #667eea;
}

.btn-enroll {
  padding: 10px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.btn-enroll:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-enroll:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.btn-enroll.enrolled {
  background: #28a745;
}
```

---

## 🔗 Step 5: Integrate into Main App

Update your `src/App.jsx` or main component:

```jsx
import React, { useState, useEffect } from 'react';
import NotificationCenter from './Components/NotificationCenter';
import CourseCard from './Components/CourseCard';

function App() {
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    fetchCourses();
    if (token) {
      fetchEnrollments();
    }
  }, [token]);

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_URL}/api/courses`);
      const data = await res.json();
      setCourses(data.data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollments = async () => {
    try {
      const res = await fetch(`${API_URL}/api/enrollments/my-enrollments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const courseIds = data.data.map(e => e.course_id);
      setEnrolledCourses(courseIds);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    }
  };

  const handleEnrollSuccess = (courseId) => {
    setEnrolledCourses([...enrolledCourses, courseId]);
  };

  return (
    <div className="app">
      <header>
        <h1>Coaching App</h1>
        <NotificationCenter />
      </header>

      <main>
        <div className="courses-grid">
          {courses.map(course => (
            <CourseCard
              key={course.id}
              course={course}
              isEnrolled={enrolledCourses.includes(course.id)}
              onEnrollSuccess={handleEnrollSuccess}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
```

---

## 🎨 Step 6: Add Styles for Grid Layout

Add to your global CSS:

```css
.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  padding: 20px;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

main {
  min-height: calc(100vh - 80px);
}
```

---

## 🧪 Step 7: Testing

### Test Payment Flow
1. Get token via login endpoint
2. Click "Enroll Now" on a course
3. Complete Cashfree payment with test card:
   - Card: 4111 1111 1111 1111
   - Expiry: 12/25
   - CVV: 123
   - OTP: 123456

4. Verify:
   - ✅ Payment success notification
   - ✅ Course shows as "Enrolled"
   - ✅ User can access course content

---

## 🔐 Security Best Practices

1. **Never expose API_URL** with sensitive info
2. **Store token securely** (localStorage is basic, consider sessionStorage)
3. **Use HTTPS in production**
4. **Validate payment** server-side (we do this)
5. **Handle errors gracefully** (we provide error states)

---

## 📊 API Reference for Frontend

### Authentication
```javascript
POST /api/auth/login
{
  email: "user@example.com",
  password: "password"
}
Response: { token, user }
```

### Courses
```javascript
GET /api/courses
Response: [{ id, title, price, description, ... }]
```

### Payments
```javascript
POST /api/payments/create
Headers: { Authorization: "Bearer {token}" }
Body: { courseId, amount, currency }
Response: { cashfree_order_id, payment_session_id, ... }

POST /api/payments/verify
Body: { cashfree_order_id, payment_session_id, courseId, amount }
Response: { success, payment_id, ... }
```

### Enrollments
```javascript
GET /api/enrollments/my-enrollments
Headers: { Authorization: "Bearer {token}" }
Response: [{ user_id, course_id, payment_status, ... }]
```

### Notifications
```javascript
GET /api/notifications/unread
GET /api/notifications/unread/count
Response: { unread_count } or [{ id, title, message, type, ... }]
```

---

## 🚀 Deployment Checklist

- [ ] Update `REACT_APP_API_URL` for production
- [ ] Get live Cashfree credentials
- [ ] Update Cashfree public key in .env
- [ ] Configure webhook URL in Cashfree
- [ ] Test payment flow end-to-end
- [ ] Set up error monitoring (Sentry, LogRocket)
- [ ] Enable HTTPS for all requests
- [ ] Test on mobile devices
- [ ] Performance testing

---

## 📞 Common Issues

### Issue: "Cashfree SDK not loading"
**Solution**: Ensure Cashfree SDK script is loaded in index.html or package.json

### Issue: "Payment modal not opening"
**Solution**: Check browser console for errors, verify token is valid

### Issue: "CORS errors"
**Solution**: Verify backend has CORS enabled (already done)

### Issue: "Notification not showing"
**Solution**: Check if token is valid, API is reachable

---

## 📚 Additional Resources

- [Cashfree Documentation](https://docs.cashfree.com)
- [React Best Practices](https://react.dev)
- [Payment Security Guide](https://owasp.org/www-community/vulnerabilities/Sensitive_Data_Exposure)

---

**Status**: ✅ Backend Ready | 📝 Frontend In Progress

**Questions?** Check the backend logs at `console.log()` output
