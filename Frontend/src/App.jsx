import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './components/auth/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ForgotPasswordOTP from './components/auth/ForgotPasswordOTP';
import VerifyOTP from './components/auth/VerifyOTP';
import ResetPasswordOTP from './components/auth/ResetPasswordOTP';
import PaymentCheckout from './components/payments/PaymentCheckout';
import PaymentSuccess from './components/payments/PaymentSuccess';
import StudentDashboard from './pages/StudentDashboard';
import StudentHome from './pages/students/StudentHome';
import StudentCourses from './pages/students/StudentCourses';
import StudentVideos from './pages/students/StudentVideos';
import StudentNotes from './pages/students/StudentNotes';
import StudentPaymentHistory from './pages/students/PaymentHistory';
import StudentSupport from './pages/students/StudentSupport';
import AdminDashboard from './pages/AdminDashboard';
import Dashboard from './components/admin/Dashboard';
import SliderManager from './components/admin/SliderManager';
import CourseManager from './components/admin/CourseManager';
import Payments from './components/admin/Payments';
import SupportManager from './components/admin/SupportManager';
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login"  element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password-otp" element={<ForgotPasswordOTP />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/reset-password-otp" element={<ResetPasswordOTP />} />
          <Route path="/checkout" element={<PaymentCheckout />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />

          <Route
            path="/student/*"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<StudentHome />} />
            <Route path="courses" element={<StudentCourses />} />
            <Route path="videos" element={<StudentVideos />} />
            <Route path="notes" element={<StudentNotes />} />
            <Route path="payments-history" element={<StudentPaymentHistory />} />
            <Route path="support" element={<StudentSupport />} />
          </Route>

          {/* Admin layout with nested pages */}
          <Route
            path="/adminDashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          >
            <Route index                element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"     element={<Dashboard />} />
            <Route path="sliders"       element={<SliderManager />} />
            <Route path="course"        element={<CourseManager />} />
            <Route path="payments"      element={<Payments />} />
            <Route path="support"       element={<SupportManager />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;