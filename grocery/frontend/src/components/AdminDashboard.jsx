import { useEffect, useState } from 'react';
import api from '../utils/api.js';
import { useAuth } from '../state/AuthContext.jsx';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const authHeader = { Authorization: `Bearer ${token}` };

  const loadData = async () => {
    setError('');
    setLoading(true);
    try {
      const [prodRes, orderRes, partnersRes] = await Promise.all([
        api.get('/products', { headers: authHeader }),
        api.get('/orders', { headers: authHeader }),
        api.get('/auth/partners', { headers: authHeader }),
      ]);
      setProducts(prodRes.data);
      setOrders(orderRes.data);
      setPartners(partnersRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const createProduct = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(
        '/products',
        {
          name: form.name,
          description: form.description,
          price: Number(form.price),
          stock: Number(form.stock) || 0,
        },
        { headers: authHeader }
      );
      setForm({ name: '', description: '', price: '', stock: '' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create product');
    }
  };

  const deleteProduct = async (id) => {
    setError('');
    try {
      await api.delete(`/products/${id}`, { headers: authHeader });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const assignPartner = async (orderId, partnerId) => {
    setError('');
    try {
      await api.patch(
        `/orders/${orderId}/status`,
        { assignedPartner: partnerId },
        { headers: authHeader }
      );
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign partner');
    }
  };

  return (
    <div className="dashboard-grid">
      {loading && <p>Loading...</p>}
      {error && <p className="error-text">{error}</p>}

      <section className="card">
        <h3>Create Product</h3>
        <form className="form-grid" onSubmit={createProduct}>
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
          />
          <input
            name="price"
            type="number"
            step="0.01"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            required
          />
          <input
            name="stock"
            type="number"
            placeholder="Stock"
            value={form.stock}
            onChange={handleChange}
          />
          <button type="submit">Save</button>
        </form>
      </section>

      <section className="card">
        <h3>Products</h3>
        {!products.length && <p>No products yet.</p>}
        <ul className="list">
          {products.map((p) => (
            <li key={p._id} className="list-item">
              <div>
                <strong>{p.name}</strong>
                {p.description && <p className="muted">{p.description}</p>}
                <p>
                  ₹ {p.price} • Stock: {p.stock}
                </p>
              </div>
              <button onClick={() => deleteProduct(p._id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3>All Orders</h3>
        {!orders.length && <p>No orders yet.</p>}
        <ul className="list">
          {orders.map((o) => (
            <li key={o._id} className="list-item">
              <div>
                <p>
                  <strong>User:</strong> {o.user?.name} ({o.user?.email})
                </p>
                <p>
                  <strong>Status:</strong> {o.status} • <strong>Total:</strong> ₹ {o.total}
                </p>
                <p className="muted">{new Date(o.createdAt).toLocaleString()}</p>
                <p>
                  <strong>Partner:</strong>{' '}
                  {o.assignedPartner ? `${o.assignedPartner.name} (${o.assignedPartner.email})` : 'Not assigned'}
                </p>
                {partners.length > 0 && (
                  <select
                    value={o.assignedPartner?._id || ''}
                    onChange={(e) => assignPartner(o._id, e.target.value)}
                  >
                    <option value="">Select partner</option>
                    {partners.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.email})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
