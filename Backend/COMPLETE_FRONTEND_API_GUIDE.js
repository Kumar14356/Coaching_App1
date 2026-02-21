/**
 * ✅ COMPLETE FRONTEND - All APIs with Cashfree Payment
 * ❌ RAZORPAY COMPLETELY REMOVED
 * 
 * This file contains ALL the APIs your frontend needs
 * Copy-paste ready for React/Vue/Angular
 */

// ============================================================
// 🔧 CONFIGURATION
// ============================================================

const API_BASE_URL = 'http://localhost:5000'; // Change to your backend URL
const CASHFREE_PUBLIC_KEY = 'YOUR_CASHFREE_PUBLIC_KEY'; // Get from Cashfree dashboard

// Set Cashfree public key
window.Cashfree && window.Cashfree.setPublicKey(CASHFREE_PUBLIC_KEY);

// ============================================================
// 📋 AUTHENTICATION APIs
// ============================================================

/**
 * Register a new user
 */
async function registerUser(name, email, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await response.json();
    if (data.success) {
      // Store token in localStorage
      localStorage.setItem('authToken', data.data.token);
      localStorage.setItem('userId', data.data.id);
      console.log('✅ User registered:', data.data.email);
    }
    return data;
  } catch (error) {
    console.error('❌ Register error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Login user
 */
async function loginUser(email, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (data.success) {
      localStorage.setItem('authToken', data.data.token);
      localStorage.setItem('userId', data.data.id);
      console.log('✅ User logged in:', data.data.email);
    }
    return data;
  } catch (error) {
    console.error('❌ Login error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Logout user
 */
function logoutUser() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userId');
  console.log('✅ User logged out');
}

/**
 * Get current user profile
 */
async function getCurrentUser() {
  const token = localStorage.getItem('authToken');
  if (!token) return null;

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('❌ Get current user error:', error);
    return null;
  }
}

/**
 * Update user profile
 */
async function updateUserProfile(updates) {
  const token = localStorage.getItem('authToken');
  if (!token) {
    alert('Please login first');
    return { success: false };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates)
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Update profile error:', error);
    return { success: false, message: error.message };
  }
}

// ============================================================
// 📚 COURSES APIs
// ============================================================

/**
 * Get all courses
 */
async function getAllCourses() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/courses`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    console.log('✅ Courses fetched:', data.data?.length || 0);
    return data;
  } catch (error) {
    console.error('❌ Get courses error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Get single course by ID
 */
async function getCourseById(courseId) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/courses/${courseId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Get course error:', error);
    return { success: false, message: error.message };
  }
}

// ============================================================
// 💳 PAYMENT APIs (CASHFREE - NO RAZORPAY)
// ============================================================

/**
 * Create Cashfree payment order
 * Step 1 of payment process
 */
async function createPaymentOrder(courseId, amount) {
  const token = localStorage.getItem('authToken');
  if (!token) {
    alert('Please login first');
    return { success: false, message: 'Not authenticated' };
  }

  try {
    console.log('🔄 Creating Cashfree payment order...');
    
    // ✅ CORRECT ENDPOINT - /api/payments/create (NOT /cashfree/create)
    const response = await fetch(`${API_BASE_URL}/api/payments/create`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        courseId: Number(courseId),
        amount: Number(amount),
        currency: 'INR'
      })
    });

    const data = await response.json();

    if (!data.success) {
      console.error('❌ Payment creation failed:', data.message);
      return data;
    }

    console.log('✅ Payment order created:', data.data.cashfree_order_id);
    return data;
  } catch (error) {
    console.error('❌ Create payment error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Open Cashfree checkout modal
 * Step 2 of payment process
 */
async function openCashfreeCheckout(paymentOrder) {
  return new Promise((resolve, reject) => {
    try {
      if (!window.Cashfree) {
        reject(new Error('Cashfree SDK not loaded'));
        return;
      }

      console.log('🔄 Opening Cashfree checkout...');

      const checkoutOptions = {
        paymentSessionId: paymentOrder.payment_session_id,
        redirectTarget: '_modal'
      };

      window.Cashfree.checkout(checkoutOptions)
        .then((result) => {
          if (result.error) {
            console.error('❌ Cashfree error:', result.error);
            reject(new Error(result.error.message));
          }
          if (result.redirect) {
            console.log('✅ Payment completed in Cashfree');
            resolve(result);
          }
        })
        .catch((err) => {
          console.error('❌ Cashfree checkout error:', err);
          reject(err);
        });
    } catch (error) {
      console.error('❌ Open checkout error:', error);
      reject(error);
    }
  });
}

/**
 * Verify Cashfree payment and confirm enrollment
 * Step 3 of payment process
 */
async function verifyPaymentAndEnroll(paymentOrder, courseId, amount) {
  const token = localStorage.getItem('authToken');
  if (!token) {
    alert('Please login first');
    return { success: false, message: 'Not authenticated' };
  }

  try {
    console.log('🔄 Verifying payment...');

    // ✅ CORRECT ENDPOINT - /api/payments/verify
    const response = await fetch(`${API_BASE_URL}/api/payments/verify`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        cashfree_order_id: paymentOrder.cashfree_order_id,
        payment_session_id: paymentOrder.payment_session_id,
        courseId: Number(courseId),
        amount: Number(amount)
      })
    });

    const data = await response.json();

    if (data.success) {
      console.log('✅ Payment verified! Enrollment confirmed:', data.data.payment_id);
    } else {
      console.error('❌ Payment verification failed:', data.message);
    }

    return data;
  } catch (error) {
    console.error('❌ Verify payment error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Complete payment flow (All 3 steps in one function)
 */
async function processPayment(courseId, courseName, amount) {
  try {
    // Step 1: Create order
    const orderResponse = await createPaymentOrder(courseId, amount);
    if (!orderResponse.success) {
      alert('Failed to create payment: ' + orderResponse.message);
      return { success: false };
    }

    const paymentOrder = orderResponse.data;

    // Step 2: Open checkout
    try {
      await openCashfreeCheckout(paymentOrder);
    } catch (error) {
      console.warn('Checkout closed or error:', error.message);
      // Continue to verification anyway
    }

    // Step 3: Verify payment
    const verifyResponse = await verifyPaymentAndEnroll(paymentOrder, courseId, amount);

    if (verifyResponse.success) {
      alert(`✅ Payment successful! You're now enrolled in ${courseName}`);
      return verifyResponse;
    } else {
      alert('Failed to verify payment: ' + verifyResponse.message);
      return verifyResponse;
    }
  } catch (error) {
    console.error('❌ Payment process error:', error);
    alert('Payment failed: ' + error.message);
    return { success: false, message: error.message };
  }
}

/**
 * Get user's payment history
 */
async function getUserPayments() {
  const token = localStorage.getItem('authToken');
  if (!token) return { success: false, data: [] };

  try {
    const response = await fetch(`${API_BASE_URL}/api/payments/my-payments`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Get payments error:', error);
    return { success: false, message: error.message };
  }
}

// ============================================================
// 📖 ENROLLMENTS APIs
// ============================================================

/**
 * Get user's enrollments
 */
async function getUserEnrollments() {
  const token = localStorage.getItem('authToken');
  if (!token) return { success: false, data: [] };

  try {
    const response = await fetch(`${API_BASE_URL}/api/enroll/my-enrollments`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('✅ Enrollments fetched:', data.data?.length || 0);
    return data;
  } catch (error) {
    console.error('❌ Get enrollments error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Check if user is enrolled in course
 */
async function isEnrolledInCourse(courseId) {
  const enrollments = await getUserEnrollments();
  if (!enrollments.success) return false;
  return enrollments.data?.some(e => e.course_id === courseId) || false;
}

// ============================================================
// 🎥 VIDEOS APIs
// ============================================================

/**
 * Get videos for a course
 */
async function getCourseVideos(courseId) {
  const token = localStorage.getItem('authToken');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_BASE_URL}/api/videos/${courseId}`, {
      method: 'GET',
      headers
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Get videos error:', error);
    return { success: false, message: error.message };
  }
}

// ============================================================
// 📝 NOTES APIs
// ============================================================

/**
 * Get notes for a course
 */
async function getCourseNotes(courseId) {
  const token = localStorage.getItem('authToken');
  if (!token) return { success: false };

  try {
    const response = await fetch(`${API_BASE_URL}/api/notes/${courseId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Get notes error:', error);
    return { success: false, message: error.message };
  }
}

// ============================================================
// 🔔 NOTIFICATIONS APIs
// ============================================================

/**
 * Get unread notifications count
 */
async function getUnreadNotificationsCount() {
  const token = localStorage.getItem('authToken');
  if (!token) return 0;

  try {
    const response = await fetch(`${API_BASE_URL}/api/notifications/unread/count`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data.success ? data.data.unread_count : 0;
  } catch (error) {
    console.error('❌ Get notifications count error:', error);
    return 0;
  }
}

/**
 * Get unread notifications
 */
async function getUnreadNotifications() {
  const token = localStorage.getItem('authToken');
  if (!token) return { success: false, data: [] };

  try {
    const response = await fetch(`${API_BASE_URL}/api/notifications/unread`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Get unread notifications error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Get all notifications
 */
async function getAllNotifications() {
  const token = localStorage.getItem('authToken');
  if (!token) return { success: false, data: [] };

  try {
    const response = await fetch(`${API_BASE_URL}/api/notifications`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Get all notifications error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Mark notification as read
 */
async function markNotificationAsRead(notificationId) {
  const token = localStorage.getItem('authToken');
  if (!token) return { success: false };

  try {
    const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Mark notification as read error:', error);
    return { success: false, message: error.message };
  }
}

// ============================================================
// 💬 SUPPORT TICKET APIs
// ============================================================

/**
 * Create support ticket
 */
async function createSupportTicket(subject, message, category) {
  const token = localStorage.getItem('authToken');
  if (!token) {
    alert('Please login first');
    return { success: false };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/support`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ subject, message, category })
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Create ticket error:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Get user's support tickets
 */
async function getUserTickets() {
  const token = localStorage.getItem('authToken');
  if (!token) return { success: false, data: [] };

  try {
    const response = await fetch(`${API_BASE_URL}/api/support/my-tickets`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Get tickets error:', error);
    return { success: false, message: error.message };
  }
}

// ============================================================
// ✅ USAGE EXAMPLES IN REACT
// ============================================================

/*
// In React Component:

import { useState, useEffect } from 'react';
import * as API from './api'; // Import this file

function CourseCard({ course }) {
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkEnrollment();
  }, [course.id]);

  const checkEnrollment = async () => {
    const enrolled = await API.isEnrolledInCourse(course.id);
    setIsEnrolled(enrolled);
  };

  const handleEnroll = async () => {
    if (isEnrolled) return;
    
    setLoading(true);
    try {
      // This calls createPaymentOrder + openCheckout + verifyPayment
      const result = await API.processPayment(
        course.id,
        course.title,
        course.price
      );
      
      if (result.success) {
        setIsEnrolled(true);
        // Refresh page or update UI
        window.location.reload();
      }
    } catch (error) {
      alert('Payment failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="course-card">
      <h3>{course.title}</h3>
      <p>₹{course.price}</p>
      <button 
        onClick={handleEnroll} 
        disabled={isEnrolled || loading}
      >
        {isEnrolled ? '✓ Enrolled' : loading ? 'Processing...' : 'Enroll Now'}
      </button>
    </div>
  );
}

export default CourseCard;
*/
