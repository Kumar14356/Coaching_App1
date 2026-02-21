import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .ps-root {
    min-height: 100vh;
    background: #f0f4ff;
    font-family: 'Plus Jakarta Sans', sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    position: relative;
    overflow: hidden;
  }

  /* Soft background blobs */
  .ps-blob {
    position: fixed;
    border-radius: 50%;
    filter: blur(80px);
    pointer-events: none;
    z-index: 0;
  }
  .ps-blob-1 {
    width: 500px; height: 500px;
    background: rgba(139,92,246,0.18);
    top: -120px; left: -100px;
    animation: blob1 14s ease-in-out infinite alternate;
  }
  .ps-blob-2 {
    width: 400px; height: 400px;
    background: rgba(59,130,246,0.15);
    bottom: -80px; right: -80px;
    animation: blob2 10s ease-in-out infinite alternate;
  }
  .ps-blob-3 {
    width: 280px; height: 280px;
    background: rgba(167,139,250,0.12);
    top: 50%; left: 50%;
    transform: translate(-50%,-50%);
    animation: blob3 16s ease-in-out infinite alternate;
  }
  @keyframes blob1 { from { transform: translate(0,0); } to { transform: translate(30px,25px); } }
  @keyframes blob2 { from { transform: translate(0,0); } to { transform: translate(-25px,-20px); } }
  @keyframes blob3 { from { transform: translate(-50%,-50%) scale(1); } to { transform: translate(calc(-50% + 20px),calc(-50% + 15px)) scale(1.08); } }

  /* Floating icons */
  .ps-float {
    position: fixed;
    pointer-events: none;
    z-index: 0;
    font-size: 22px;
    user-select: none;
    opacity: 0.22;
  }
  @keyframes floatA {
    0%   { transform: translateY(0)    rotate(0deg); }
    33%  { transform: translateY(-20px) rotate(8deg); }
    66%  { transform: translateY(-10px) rotate(-4deg); }
    100% { transform: translateY(0)    rotate(0deg); }
  }
  @keyframes floatB {
    0%   { transform: translateY(0)    rotate(0deg); }
    40%  { transform: translateY(-16px) rotate(-7deg); }
    70%  { transform: translateY(-6px)  rotate(5deg); }
    100% { transform: translateY(0)    rotate(0deg); }
  }
  @keyframes floatC {
    0%   { transform: translateY(0)    scale(1); }
    50%  { transform: translateY(-22px) scale(1.1); }
    100% { transform: translateY(0)    scale(1); }
  }

  /* Card */
  .ps-card {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 480px;
    background: rgba(255,255,255,0.88);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255,255,255,0.95);
    border-radius: 28px;
    overflow: hidden;
    box-shadow:
      0 4px 6px rgba(139,92,246,0.06),
      0 20px 60px rgba(59,130,246,0.13),
      0 0 0 1px rgba(139,92,246,0.07);
    animation: cardIn 0.55s cubic-bezier(0.22,1,0.36,1) both;
  }
  @keyframes cardIn {
    from { opacity: 0; transform: translateY(28px) scale(0.96); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  /* Top stripe */
  .ps-stripe { height: 5px; width: 100%; }
  .ps-stripe.paid    { background: linear-gradient(90deg, #6366f1, #3b82f6, #06b6d4); }
  .ps-stripe.pending { background: linear-gradient(90deg, #f59e0b, #fb923c); }
  .ps-stripe.failed  { background: linear-gradient(90deg, #ef4444, #f43f5e); }
  .ps-stripe.loading {
    background: linear-gradient(90deg, #a5b4fc 0%, #818cf8 40%, #a5b4fc 80%);
    background-size: 200% 100%;
    animation: shimmer 1.5s linear infinite;
  }
  @keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }

  /* Header */
  .ps-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 28px 0;
  }
  .ps-brand { font-size: 13px; font-weight: 700; color: #6366f1; letter-spacing: 0.07em; }
  .ps-tag   { font-size: 11px; color: #94a3b8; background: #f1f5f9; padding: 4px 10px; border-radius: 20px; font-weight: 500; }

  /* Body */
  .ps-body { padding: 32px 32px 28px; }

  /* Icon wrap */
  .ps-icon-wrap {
    width: 80px; height: 80px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 20px;
    font-size: 34px;
    animation: iconPop 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.2s both;
  }
  @keyframes iconPop {
    from { transform: scale(0.4) rotate(-20deg); opacity: 0; }
    to   { transform: scale(1) rotate(0deg); opacity: 1; }
  }
  .ps-icon-wrap.paid {
    background: linear-gradient(135deg, #ede9fe, #dbeafe);
    box-shadow: 0 8px 24px rgba(99,102,241,0.2), 0 0 0 8px rgba(99,102,241,0.06);
    animation: iconPop 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.2s both, paidPulse 3s ease-in-out 0.7s infinite;
  }
  @keyframes paidPulse {
    0%,100% { box-shadow: 0 8px 24px rgba(99,102,241,0.2), 0 0 0 8px rgba(99,102,241,0.06); }
    50%     { box-shadow: 0 8px 32px rgba(99,102,241,0.35), 0 0 0 16px rgba(99,102,241,0.07); }
  }
  .ps-icon-wrap.pending {
    background: linear-gradient(135deg, #fef3c7, #fed7aa);
    box-shadow: 0 8px 24px rgba(245,158,11,0.2), 0 0 0 8px rgba(245,158,11,0.07);
  }
  .ps-icon-wrap.failed {
    background: linear-gradient(135deg, #fee2e2, #fce7f3);
    box-shadow: 0 8px 24px rgba(239,68,68,0.18), 0 0 0 8px rgba(239,68,68,0.06);
  }
  .ps-icon-wrap.loading {
    background: linear-gradient(135deg, #ede9fe, #e0e7ff);
    box-shadow: 0 8px 20px rgba(99,102,241,0.14), 0 0 0 8px rgba(99,102,241,0.05);
  }

  /* Spinner */
  .ps-spinner {
    width: 38px; height: 38px;
    border: 3px solid rgba(99,102,241,0.15);
    border-top-color: #6366f1;
    border-radius: 50%;
    animation: spin 0.9s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Text */
  .ps-title { font-size: 24px; font-weight: 800; color: #1e1b4b; margin-bottom: 6px; letter-spacing: -0.02em; }
  .ps-subtitle { font-size: 14px; color: #64748b; margin-bottom: 28px; line-height: 1.6; }

  /* Detail rows */
  .ps-details {
    background: #f8faff;
    border: 1px solid #e8eeff;
    border-radius: 16px;
    overflow: hidden;
    margin-bottom: 22px;
  }
  .ps-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 13px 18px;
    border-bottom: 1px solid #eef2ff;
    animation: rowSlide 0.35s ease both;
  }
  .ps-row:last-child { border-bottom: none; }
  @keyframes rowSlide {
    from { opacity: 0; transform: translateX(-10px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .ps-row-label { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.09em; }
  .ps-row-value { font-size: 13px; font-weight: 600; color: #334155; text-align: right; max-width: 60%; word-break: break-all; }
  .ps-row-value.amount { font-size: 15px; font-weight: 800; color: #6366f1; }

  /* Badge */
  .ps-badge {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 9px 14px; border-radius: 10px;
    font-size: 13px; font-weight: 600; margin-bottom: 24px;
  }
  .ps-badge.enrolled { background: #f0fdf4; border: 1px solid #bbf7d0; color: #15803d; }
  .ps-badge.manual   { background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; }
  .ps-badge-dot {
    width: 7px; height: 7px; border-radius: 50%;
    background: currentColor; flex-shrink: 0;
    animation: dotPulse 2s ease-in-out infinite;
  }
  @keyframes dotPulse {
    0%,100% { opacity:1; transform:scale(1); }
    50%     { opacity:0.5; transform:scale(1.4); }
  }

  /* Error */
  .ps-error {
    background: #fff1f2; border: 1px solid #fecdd3; border-radius: 12px;
    padding: 14px 16px; font-size: 13px; color: #be123c;
    margin-bottom: 22px; line-height: 1.5; font-weight: 500;
  }

  /* Buttons */
  .ps-actions { display: flex; gap: 10px; }
  .ps-btn {
    flex: 1; padding: 14px 18px; border-radius: 14px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14px; font-weight: 700;
    cursor: pointer; border: none;
    transition: all 0.18s ease;
  }
  .ps-btn:active { transform: scale(0.97); }
  .ps-btn.primary {
    background: linear-gradient(135deg, #6366f1, #3b82f6);
    color: white;
    box-shadow: 0 4px 18px rgba(99,102,241,0.35);
  }
  .ps-btn.primary:hover { box-shadow: 0 6px 24px rgba(99,102,241,0.48); transform: translateY(-1px); }
  .ps-btn.secondary {
    background: white; color: #6366f1;
    border: 1.5px solid #e0e7ff;
  }
  .ps-btn.secondary:hover { background: #f5f3ff; border-color: #c7d2fe; }

  /* Footer */
  .ps-footer {
    padding: 14px 28px 16px;
    border-top: 1px solid #eef2ff;
    display: flex; align-items: center; justify-content: space-between;
  }
  .ps-footer-ts { font-size: 11px; color: #94a3b8; font-weight: 500; }
  .ps-secure { display: flex; align-items: center; gap: 5px; font-size: 11px; color: #94a3b8; font-weight: 600; }
  .ps-secure-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #22c55e; box-shadow: 0 0 6px #22c55e;
    animation: dotPulse 2s ease-in-out infinite;
  }
`;

const FLOATERS = [
  { icon: '💳', style: { top: '8%',  left: '6%',  animation: 'floatA 6s ease-in-out infinite' } },
  { icon: '🔒', style: { top: '12%', right: '8%', animation: 'floatB 7s ease-in-out infinite' } },
  { icon: '✨', style: { top: '70%', left: '4%',  animation: 'floatC 5s ease-in-out infinite' } },
  { icon: '🛡️', style: { top: '75%', right: '5%', animation: 'floatA 8s ease-in-out infinite' } },
  { icon: '💜', style: { top: '40%', left: '2%',  animation: 'floatB 9s ease-in-out infinite' } },
  { icon: '🔵', style: { top: '35%', right: '3%', animation: 'floatC 6.5s ease-in-out infinite' } },
  { icon: '⭐', style: { top: '88%', left: '30%', animation: 'floatA 7.5s ease-in-out infinite', animationDelay: '-3s' } },
  { icon: '💎', style: { top: '5%',  left: '50%', animation: 'floatB 8.5s ease-in-out infinite', animationDelay: '-2s' } },
];

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId  = searchParams.get('order_id')  || searchParams.get('orderId');
  const courseId = searchParams.get('courseId') || searchParams.get('course_id');

  const [status, setStatus] = useState('loading');
  const [order, setOrder]   = useState(null);
  const [error, setError]   = useState(null);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  useEffect(() => {
    if (!orderId) { setError('Missing order_id in query params'); setStatus('FAILED'); return; }
    const verify = async () => {
      try {
        setStatus('loading');
        const url = `${BACKEND_URL}/api/payment/verify/${encodeURIComponent(orderId)}${courseId ? `?courseId=${encodeURIComponent(courseId)}` : ''}`;
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(url, { headers });
        setOrder(res.data);
        const s = (res.data && res.data.order_status) || 'PENDING';
        if (s === 'PAID' || s === 'SUCCESS') setStatus('PAID');
        else if (s === 'PENDING' || s === 'INITIATED') setStatus('PENDING');
        else setStatus('FAILED');
      } catch (err) {
        setError(err?.response?.data?.message || err.message || 'Verification failed');
        setStatus('FAILED');
      }
    };
    verify();
  }, [orderId, courseId]);

  const downloadInvoice = () => {
    if (!orderId) return;
    window.open(`${BACKEND_URL}/api/payment/invoice/${encodeURIComponent(orderId)}`, '_blank');
  };

  const now = new Date();
  const timestamp =
    now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) +
    ' · ' +
    now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <>
      <style>{styles}</style>
      <div className="ps-root">

        {/* Blobs */}
        <div className="ps-blob ps-blob-1" />
        <div className="ps-blob ps-blob-2" />
        <div className="ps-blob ps-blob-3" />

        {/* Floating icons */}
        {FLOATERS.map((f, i) => (
          <div key={i} className="ps-float" style={f.style}>{f.icon}</div>
        ))}

        {/* Card */}
        <div className="ps-card">
          <div className={`ps-stripe ${status === 'loading' ? 'loading' : status.toLowerCase()}`} />

          <div className="ps-header">
            <div className="ps-brand">PAYGATE</div>
            <div className="ps-tag">RECEIPT</div>
          </div>

          <div className="ps-body">

            {status === 'loading' && (
              <>
                <div className="ps-icon-wrap loading"><div className="ps-spinner" /></div>
                <div className="ps-title">Verifying Payment</div>
                <div className="ps-subtitle">Securely confirming your transaction with the payment gateway…</div>
              </>
            )}

            {status === 'PAID' && (
              <>
                <div className="ps-icon-wrap paid">✅</div>
                <div className="ps-title">Payment Successful!</div>
                <div className="ps-subtitle">Your transaction was completed. You're all set.</div>

                <div className="ps-details">
                  {order?.order_id && (
                    <div className="ps-row" style={{ animationDelay: '0.05s' }}>
                      <span className="ps-row-label">Order ID</span>
                      <span className="ps-row-value">{order.order_id}</span>
                    </div>
                  )}
                  {order?.order_amount && (
                    <div className="ps-row" style={{ animationDelay: '0.10s' }}>
                      <span className="ps-row-label">Amount Paid</span>
                      <span className="ps-row-value amount">Rs {order.order_amount}</span>
                    </div>
                  )}
                  {order?.payment_method && (
                    <div className="ps-row" style={{ animationDelay: '0.15s' }}>
                      <span className="ps-row-label">Method</span>
                      <span className="ps-row-value">{order.payment_method}</span>
                    </div>
                  )}
                  {(order?.customer_details?.customer_name || order?.customer_details?.customer_email) && (
                    <div className="ps-row" style={{ animationDelay: '0.20s' }}>
                      <span className="ps-row-label">Customer</span>
                      <span className="ps-row-value">
                        {order.customer_details.customer_name || order.customer_details.customer_email}
                      </span>
                    </div>
                  )}
                </div>

                {order?.enrolled === true && (
                  <div className="ps-badge enrolled"><div className="ps-badge-dot" /> Enrolled in course automatically</div>
                )}
                {order?.enrolled === false && (
                  <div className="ps-badge manual"><div className="ps-badge-dot" /> Visit dashboard to complete enrollment</div>
                )}

                <div className="ps-actions">
                  <button className="ps-btn primary"    onClick={downloadInvoice}>↓ Invoice</button>
                  <button className="ps-btn secondary"  onClick={() => navigate('/student/courses')}>My Courses →</button>
                </div>
              </>
            )}

            {status === 'PENDING' && (
              <>
                <div className="ps-icon-wrap pending">⏳</div>
                <div className="ps-title">Payment Pending</div>
                <div className="ps-subtitle">Payments can take a few minutes. Please wait or re-check below.</div>

                <div className="ps-details">
                  {order?.order_id && (
                    <div className="ps-row">
                      <span className="ps-row-label">Order ID</span>
                      <span className="ps-row-value">{order.order_id}</span>
                    </div>
                  )}
                  {order?.order_amount && (
                    <div className="ps-row">
                      <span className="ps-row-label">Amount</span>
                      <span className="ps-row-value amount">Rs {order.order_amount}</span>
                    </div>
                  )}
                </div>

                <div className="ps-actions">
                  <button className="ps-btn primary"   onClick={() => window.location.reload()}>↻ Re-check</button>
                  <button className="ps-btn secondary" onClick={() => navigate('/student/courses')}>Back</button>
                </div>
              </>
            )}

            {status === 'FAILED' && (
              <>
                <div className="ps-icon-wrap failed">❌</div>
                <div className="ps-title">Payment Failed</div>
                <div className="ps-subtitle">We couldn't verify your payment. Please try again.</div>

                {error && <div className="ps-error">⚠ {error}</div>}

                <div className="ps-details">
                  <div className="ps-row">
                    <span className="ps-row-label">Order ID</span>
                    <span className="ps-row-value">{order?.order_id || orderId || '—'}</span>
                  </div>
                  <div className="ps-row">
                    <span className="ps-row-label">Amount</span>
                    <span className="ps-row-value amount">{order?.order_amount ? `Rs ${order.order_amount}` : '—'}</span>
                  </div>
                </div>

                <div className="ps-actions">
                  <button className="ps-btn primary"   onClick={() => window.location.reload()}>Try Again</button>
                  <button className="ps-btn secondary" onClick={() => navigate('/student/courses')}>Back to Courses</button>
                </div>
              </>
            )}

          </div>

          <div className="ps-footer">
            <div className="ps-footer-ts">{timestamp}</div>
            <div className="ps-secure"><div className="ps-secure-dot" /> SSL Secured</div>
          </div>
        </div>

      </div>
    </>
  );
}