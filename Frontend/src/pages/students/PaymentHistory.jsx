import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../components/auth/AuthContext';

const StudentPaymentHistory = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      
      // Fetch payments for current student via query param or get all and filter
      const response = await axios.get(`${BACKEND_URL}/api/payment/student-history`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        setPayments(response.data.data || []);
        setError(null);
      } else {
        setError('Failed to fetch payment history');
      }
    } catch (err) {
      // If endpoint doesn't exist, show helpful message
      if (err.response?.status === 404) {
        setError('Payment history endpoint not yet created on backend');
      } else {
        setError(err.response?.data?.message || 'Unable to fetch payment history');
      }
      console.error('Error fetching payment history:', err);
    } finally {
      setLoading(false);
    }
  };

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
    .payment-history-container {
      padding: 24px;
      background: #f8fafc;
      min-height: calc(100vh - 200px);
    }

    .ph-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 28px;
    }

    .ph-header h1 {
      font-size: 28px;
      font-weight: 700;
      color: #1e293b;
      margin: 0;
    }

    .ph-refresh-btn {
      padding: 10px 16px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .ph-refresh-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .ph-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }

    .ph-stat-card {
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      border-left: 4px solid;
    }

    .ph-stat-card.total { border-left-color: #667eea; }
    .ph-stat-card.paid { border-left-color: #10b981; }
    .ph-stat-card.pending { border-left-color: #f59e0b; }

    .ph-stat-label {
      font-size: 12px;
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }

    .ph-stat-value {
      font-size: 24px;
      font-weight: 700;
      color: #1e293b;
    }

    .ph-error {
      background: #fee2e2;
      color: #991b1b;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;
      border-left: 4px solid #dc2626;
    }

    .ph-loading {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 400px;
      font-size: 16px;
      color: #64748b;
    }

    .ph-table-wrapper {
      background: white;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .ph-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    .ph-table thead {
      background: #f1f5f9;
      border-bottom: 2px solid #e2e8f0;
    }

    .ph-table th {
      padding: 16px;
      text-align: left;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      font-size: 12px;
      letter-spacing: 0.5px;
    }

    .ph-table td {
      padding: 14px 16px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
    }

    .ph-table tbody tr:hover {
      background: #f8fafc;
    }

    .ph-status-badge {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
    }

    .ph-status-badge.completed {
      background: #d1fae5;
      color: #065f46;
    }

    .ph-status-badge.pending {
      background: #fef3c7;
      color: #92400e;
    }

    .ph-status-badge.failed {
      background: #fee2e2;
      color: #991b1b;
    }

    .ph-amount-value {
      font-weight: 600;
      color: #667eea;
    }

    .ph-no-data {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 300px;
      font-size: 16px;
      color: #94a3b8;
    }

    @media (max-width: 768px) {
      .payment-history-container {
        padding: 16px;
      }

      .ph-header {
        flex-direction: column;
        gap: 12px;
      }

      .ph-stats {
        grid-template-columns: 1fr 1fr;
      }

      .ph-table {
        font-size: 12px;
      }

      .ph-table th,
      .ph-table td {
        padding: 10px;
      }
    }
  `;

  const totalPayments = payments.length;
  const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const paidPayments = payments.filter(p => p.payment_status === 'completed').length;
  const pendingPayments = payments.filter(p => p.payment_status === 'pending').length;

  return (
    <div className="payment-history-container">
      <style>{styles}</style>

      {/* Header */}
      <div className="ph-header">
        <h1>💳 Payment History</h1>
        <button className="ph-refresh-btn" onClick={fetchPayments} disabled={loading}>
          {loading ? '⏳ Loading...' : '🔄 Refresh'}
        </button>
      </div>

      {/* Stats */}
      <div className="ph-stats">
        <div className="ph-stat-card total">
          <div className="ph-stat-label">Total Payments</div>
          <div className="ph-stat-value">{totalPayments}</div>
          <div className="ph-stat-label" style={{ marginTop: '8px', color: '#667eea' }}>
            Total: {formatAmount(totalAmount)}
          </div>
        </div>

        <div className="ph-stat-card paid">
          <div className="ph-stat-label">Paid</div>
          <div className="ph-stat-value">{paidPayments}</div>
        </div>

        <div className="ph-stat-card pending">
          <div className="ph-stat-label">Pending</div>
          <div className="ph-stat-value">{pendingPayments}</div>
        </div>
      </div>

      {/* Error Message */}
      {error && <div className="ph-error">{error}</div>}

      {/* Content */}
      {loading ? (
        <div className="ph-loading">
          <span>⏳ Loading payment history...</span>
        </div>
      ) : payments.length > 0 ? (
        <div className="ph-table-wrapper">
          <table className="ph-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Payment Method</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.course_title || 'N/A'}</td>
                  <td className="ph-amount-value">{formatAmount(payment.amount)}</td>
                  <td>
                    <span className={`ph-status-badge ${payment.payment_status?.toLowerCase()}`}>
                      {payment.payment_status || 'unknown'}
                    </span>
                  </td>
                  <td>{payment.payment_method || 'N/A'}</td>
                  <td style={{ fontSize: '12px', color: '#64748b' }}>
                    {formatDate(payment.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="ph-no-data">
          <span>📭 No payments yet</span>
        </div>
      )}
    </div>
  );
};

export default StudentPaymentHistory;
