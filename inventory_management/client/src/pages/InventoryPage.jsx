import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import { clearAuth, getUser } from '../services/auth.js';

const InventoryPage = ({ onLogout }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    id: null,
    name: '',
    sku: '',
    quantity: 0,
    minQuantity: 0,
  });

  const isEditing = !!form.id;
  const currentUser = useMemo(() => getUser(), []);
  const role = currentUser?.role || 'staff';
  const isViewer = role === 'viewer';

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/items');
      setItems(res.data);
    } catch (err) {
      setError('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const resetForm = () => {
    setForm({ id: null, name: '', sku: '', quantity: 0, minQuantity: 0 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isViewer) return;
    setError('');
    try {
      if (isEditing) {
        await api.put(`/items/${form.id}`, {
          name: form.name,
          sku: form.sku,
          quantity: Number(form.quantity),
          minQuantity: Number(form.minQuantity),
        });
      } else {
        await api.post('/items', {
          name: form.name,
          sku: form.sku,
          quantity: Number(form.quantity),
          minQuantity: Number(form.minQuantity),
        });
      }
      resetForm();
      loadItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleEdit = (item) => {
    if (isViewer) return;
    setForm({
      id: item._id,
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      minQuantity: item.minQuantity,
    });
  };

  const handleDelete = async (id) => {
    if (isViewer) return;
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.delete(`/items/${id}`);
      loadItems();
    } catch (err) {
      setError('Delete failed');
    }
  };

  const handleLogout = () => {
    clearAuth();
    onLogout?.();
  };

  return (
    <div className="page">
      <header className="topbar">
        <h1>Inventory Management</h1>
        <span className="muted">Role: {role}</span>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <main className="layout">
        <section className="card">
          <h2>{isViewer ? 'View Items' : isEditing ? 'Edit Item' : 'Add Item'}</h2>
          {error && <div className="error">{error}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Name
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label>
              SKU
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                required
              />
            </label>
            <label>
              Quantity
              <input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                required
              />
            </label>
            <label>
              Min Quantity
              <input
                type="number"
                value={form.minQuantity}
                onChange={(e) => setForm({ ...form, minQuantity: e.target.value })}
              />
            </label>
            <div className="form-actions">
              <button type="submit">{isEditing ? 'Update' : 'Add'}</button>
              {isEditing && !isViewer && (
                <button type="button" onClick={resetForm} className="secondary">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card">
          <h2>Items</h2>
          {loading ? (
            <p>Loading...</p>
          ) : items.length === 0 ? (
            <p className="muted">No items yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Min</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const low = item.quantity <= item.minQuantity;
                  return (
                    <tr key={item._id} className={low ? 'row-low' : ''}>
                      <td>{item.name}</td>
                      <td>{item.sku}</td>
                      <td>{item.quantity}</td>
                      <td>{item.minQuantity}</td>
                      <td>{low ? 'LOW' : 'OK'}</td>
                      <td>
                        {isViewer ? (
                          <span className="muted">Read only</span>
                        ) : (
                          <>
                            <button onClick={() => handleEdit(item)}>Edit</button>
                            <button
                              onClick={() => handleDelete(item._id)}
                              className="danger"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
};

export default InventoryPage;
