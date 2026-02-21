import { useState, useEffect } from 'react';
import axios from 'axios';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [refundModal, setRefundModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundMsg, setRefundMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const response = await axios.get(`${BACKEND_URL}/api/admin/payments`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        const paymentData = response.data.data || [];
        console.log('Payments data received:', paymentData);
        console.log('First payment:', paymentData[0]);
        console.log('First payment status:', paymentData[0]?.payment_status);
        setPayments(paymentData);
        setError(null);
      } else {
        setError('Failed to fetch payments');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching payments');
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefund = async () => {
    if (!selectedPayment) return;
    if (!refundReason.trim()) {
      setRefundMsg({ type: 'error', text: 'Please provide a refund reason' });
      return;
    }

    try {
      setRefundLoading(true);
      setRefundMsg({ type: '', text: '' });
      const token = localStorage.getItem('token');
      const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

      const response = await axios.post(
        `${BACKEND_URL}/api/payment/refund`,
        {
          paymentId: selectedPayment.id,
          reason: refundReason,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.success) {
        setRefundMsg({ type: 'success', text: 'Refund processed successfully!' });
        setTimeout(() => {
          setRefundModal(false);
          setSelectedPayment(null);
          setRefundReason('');
          fetchPayments();
        }, 1500);
      } else {
        setRefundMsg({ type: 'error', text: response.data.message || 'Refund failed' });
      }
    } catch (err) {
      setRefundMsg({
        type: 'error',
        text: err.response?.data?.message || 'Error processing refund',
      });
    } finally {
      setRefundLoading(false);
    }
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch =
      payment.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.course_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.id?.toString().includes(searchTerm);

    const matchesStatus = filterStatus === 'all' || payment.payment_status?.toLowerCase() === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalPayments = payments.length;
  const paidPayments = payments.filter(p => p.payment_status?.toLowerCase() === 'completed' || p.payment_status?.toLowerCase() === 'paid').length;
  const pendingPayments = payments.filter(p => p.payment_status?.toLowerCase() === 'pending').length;
  const failedPayments = payments.filter(p => p.payment_status?.toLowerCase() === 'failed').length;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatAmount = (amount) => {
    // Accept amounts that may be stored in paise (e.g. 50000) or rupees (e.g. 500.00)
    let value = amount;
    if (typeof value === 'string') value = parseFloat(value) || 0;
    // If value looks like paise (>= 1000), convert to rupees
    if (Math.abs(value) >= 1000) {
      value = value / 100;
    }

    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(value);
  };

  const styles = `
    .payments-container {
      padding: 32px 28px;
      background: #f0f4ff;
      min-height: 100vh;
      font-family: 'Outfit', sans-serif;
      color: #1a1d2e;
      position: relative;
      z-index: 1;
    }

    @media (max-width: 768px) {
      .payments-container { padding: 20px 16px; }
    }

    .payments-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 28px;
      position: relative;
      z-index: 2;
    }

    .payments-header h1 {
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
      margin: 0;
    }

    .refresh-btn {
      padding: 10px 16px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .refresh-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }

    .stat-card {
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      border-left: 4px solid;
    }

    .stat-card.total { border-left-color: #667eea; }
    .stat-card.paid { border-left-color: #10b981; }
    .stat-card.pending { border-left-color: #f59e0b; }
    .stat-card.failed { border-left-color: #ef4444; }

    .stat-label {
      font-size: 12px;
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }

    .stat-value {
      font-size: 24px;
      font-weight: 700;
      color: #1e293b;
    }

    .filters-section {
      display: flex;
      gap: 12px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }

    .search-box {
      flex: 1;
      min-width: 250px;
      padding: 12px 16px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .search-box:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .status-filter {
      padding: 12px 16px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14px;
      cursor: pointer;
      background: white;
      transition: border-color 0.2s;
    }

    .status-filter:focus {
      outline: none;
      border-color: #667eea;
    }

    .payments-table-wrapper {
      background: white;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .payments-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    .payments-table thead {
      background: #f1f5f9;
      border-bottom: 2px solid #e2e8f0;
    }

    .payments-table th {
      padding: 16px;
      text-align: left;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      font-size: 12px;
      letter-spacing: 0.5px;
    }

    .payments-table td {
      padding: 14px 16px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
    }

    .payments-table tbody tr:hover {
      background: #f8fafc;
    }

    .status-badge {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
    }

    .status-badge.paid {
      background: #d1fae5;
      color: #065f46;
    }

    .status-badge.pending {
      background: #fef3c7;
      color: #92400e;
    }

    .status-badge.failed {
      background: #fee2e2;
      color: #991b1b;
    }

    .loading {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 400px;
      font-size: 16px;
      color: #64748b;
    }

    .error-message {
      background: #fee2e2;
      color: #991b1b;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;
      border-left: 4px solid #dc2626;
    }

    .no-data {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 300px;
      font-size: 16px;
      color: #94a3b8;
    }

    .amount-value {
      font-weight: 600;
      color: #667eea;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 150px;
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .payments-table {
        font-size: 12px;
      }

      .payments-table th,
      .payments-table td {
        padding: 12px;
      }

      .filters-section {
        flex-direction: column;
      }

      .search-box {
        min-width: 100%;
      }
    }
  `;

  return (
    <div className="payments-container">
      <style>{styles}</style>

      {/* Header */}
      <div className="payments-header">
        <h1>💳 Payments</h1>
        <button className="refresh-btn" onClick={fetchPayments} disabled={loading}>
          {loading ? '⏳ Loading...' : '🔄 Refresh'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-label">Total Payments</div>
          <div className="stat-value">{totalPayments}</div>
          <div className="stat-label" style={{ marginTop: '8px', color: '#667eea' }}>
            Total: {formatAmount(totalAmount)}
          </div>
        </div>

        <div className="stat-card paid">
          <div className="stat-label">Paid</div>
          <div className="stat-value">{paidPayments}</div>
        </div>

        <div className="stat-card pending">
          <div className="stat-label">Pending</div>
          <div className="stat-value">{pendingPayments}</div>
        </div>

        <div className="stat-card failed">
          <div className="stat-label">Failed</div>
          <div className="stat-value">{failedPayments}</div>
        </div>
      </div>

      {/* Error Message */}
      {error && <div className="error-message">{error}</div>}

      {/* Filters */}
      <div className="filters-section">
        <input
          type="text"
          placeholder="Search by name, email, or course..."
          className="search-box"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="status-filter"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Table */}
      {loading && !payments.length ? (
        <div className="loading">
          <span>⏳ Loading payments...</span>
        </div>
      ) : filteredPayments.length > 0 ? (
        <div className="payments-table-wrapper">
          <table className="payments-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Student</th>
                <th>Email</th>
                <th>Course</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Payment Method</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <code style={{ fontSize: '11px', color: '#667eea' }}>
                      #{payment.id}
                    </code>
                  </td>
                  <td>{payment.name || 'N/A'}</td>
                  <td style={{ fontSize: '12px', color: '#64748b' }}>{payment.email}</td>
                  <td>{payment.course_title || 'N/A'}</td>
                  <td className="amount-value">{formatAmount(payment.amount)}</td>
                  <td>
                    <span className={`status-badge ${payment.payment_status?.toLowerCase()}`}>
                      {payment.payment_status}
                    </span>
                  </td>
                  <td>{payment.payment_method || 'N/A'}</td>
                  <td style={{ fontSize: '12px', color: '#64748b' }}>
                    {formatDate(payment.created_at)}
                  </td>
                  <td>
                    {(() => {
                      const isRefundable = payment.payment_status?.toLowerCase() === 'completed' || payment.payment_status?.toLowerCase() === 'paid';
                      console.log(`Payment ${payment.id}: status="${payment.payment_status}", isRefundable=${isRefundable}`);
                      return isRefundable ? (
                        <button
                          onClick={() => {
                            setSelectedPayment(payment);
                            setRefundModal(true);
                          }}
                          style={{
                            padding: '6px 12px',
                            background: '#fee2e2',
                            color: '#dc2626',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = '#fecaca';
                            e.target.style.boxShadow = '0 2px 4px rgba(220,38,38,0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = '#fee2e2';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          ↩️ Refund
                        </button>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#94a3b8' }}>-</span>
                      );
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="no-data">
          <span>📭 No payments found</span>
        </div>
      )}

      {/* Refund Modal */}
      {refundModal && selectedPayment && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9994,
            background: 'rgba(15,23,42,0.6)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setRefundModal(false)}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 16,
              boxShadow: '0 24px 64px rgba(0,0,0,0.25)',
              width: '100%',
              maxWidth: 420,
              padding: '28px 24px',
              position: 'relative',
              zIndex: 9995,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: '#0f172a' }}>
                Process Refund
              </h3>
              <p style={{ margin: 0, fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
                Refund {formatAmount(selectedPayment.amount)} to {selectedPayment.name}
              </p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 6, textTransform: 'uppercase' }}>
                Refund Reason
              </label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Enter reason for refund..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: 10,
                  fontSize: 13,
                  color: '#0f172a',
                  outline: 'none',
                  background: '#fafafa',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit',
                  minHeight: 80,
                  resize: 'vertical',
                  transition: 'border-color 0.15s, box-shadow 0.15s',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#ef4444';
                  e.target.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e2e8f0';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {refundMsg.text && (
              <div
                style={{
                  padding: '10px 14px',
                  background: refundMsg.type === 'success' ? '#f0fdf4' : '#fef2f2',
                  border: `1px solid ${refundMsg.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
                  borderRadius: 10,
                  fontSize: 13,
                  color: refundMsg.type === 'success' ? '#16a34a' : '#dc2626',
                  marginBottom: 16,
                }}
              >
                {refundMsg.type === 'success' ? '✓' : '⚠️'} {refundMsg.text}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setRefundModal(false)}
                disabled={refundLoading}
                style={{
                  flex: 1,
                  padding: '11px 0',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: 10,
                  background: '#fff',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#64748b',
                  cursor: refundLoading ? 'not-allowed' : 'pointer',
                  opacity: refundLoading ? 0.6 : 1,
                  transition: 'all 0.15s',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleRefund}
                disabled={refundLoading}
                style={{
                  flex: 1,
                  padding: '11px 0',
                  border: 'none',
                  borderRadius: 10,
                  background: refundLoading ? '#fca5a5' : '#ef4444',
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#fff',
                  cursor: refundLoading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 12px rgba(239,68,68,0.3)',
                  transition: 'all 0.15s',
                }}
              >
                {refundLoading ? 'Processing...' : '↩️ Confirm Refund'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
