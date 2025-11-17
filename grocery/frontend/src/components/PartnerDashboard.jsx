import { useEffect, useState } from 'react';
import api from '../utils/api.js';
import { useAuth } from '../state/AuthContext.jsx';

export default function PartnerDashboard() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const authHeader = { Authorization: `Bearer ${token}` };

  const loadData = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.get('/orders/partner/assigned', { headers: authHeader });
      setOrders(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const updateStatus = async (orderId, status) => {
    setError('');
    try {
      await api.patch(
        `/orders/${orderId}/status`,
        { status },
        { headers: authHeader }
      );
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div className="dashboard-grid">
      {loading && <p>Loading...</p>}
      {error && <p className="error-text">{error}</p>}

      <section className="card">
        <h3>Assigned Orders</h3>
        {!orders.length && <p>No orders yet.</p>}
        <ul className="list">
          {orders.map((o) => (
            <li key={o._id} className="list-item">
              <div>
                <p>
                  <strong>Customer:</strong> {o.user?.name} ({o.user?.email})
                </p>
                <p>
                  <strong>Status:</strong> {o.status} • <strong>Total:</strong> ₹ {o.total}
                </p>
                <p className="muted">{new Date(o.createdAt).toLocaleString()}</p>
                <select
                  value={o.status}
                  onChange={(e) => updateStatus(o._id, e.target.value)}
                >
                  <option value="pending">pending</option>
                  <option value="preparing">preparing</option>
                  <option value="on_the_way">on_the_way</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
