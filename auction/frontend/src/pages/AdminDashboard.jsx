import React, { useEffect, useState } from 'react';
import { listUsers, listAllAuctions, createAdminUser } from '../services/adminApi.js';
import { closeAuction } from '../services/auctionApi.js';

const AdminDashboard = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const loadData = async () => {
    try {
      const [u, a] = await Promise.all([listUsers(token), listAllAuctions(token)]);
      setUsers(u);
      setAuctions(a);
    } catch (err) {
      setError('Failed to load admin data');
    }
  };

  const handleCloseAuction = async (auctionId) => {
    try {
      await closeAuction(auctionId, token);
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to close auction');
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await createAdminUser(form, token);
      setMessage('Admin user created');
      setForm({ name: '', email: '', password: '' });
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create admin');
    }
  };

  return (
    <div className="card">
      <h2>Welcome, {user.name} (Admin)</h2>
      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}

      <section style={{ marginBottom: '2rem' }}>
        <h3>Create Admin User</h3>
        <form onSubmit={handleSubmit} className="form">
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>
          <button type="submit" className="btn-primary">Create Admin</button>
        </form>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h3>Users</h3>
        <ul>
          {users.map((u) => (
            <li key={u._id}>
              {u.name} - {u.email} ({u.role})
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Auctions</h3>
        {auctions.length === 0 ? (
          <p className="muted">No auctions.</p>
        ) : (
          <div className="auction-list">
            {auctions.map((a) => (
              <div key={a._id} className="auction-item">
                <div className="auction-main">
                  {a.art?.imageUrl && (
                    <img
                      src={a.art.imageUrl}
                      alt={a.art.title}
                      className="auction-image"
                    />
                  )}
                  <h3>{a.art?.title}</h3>
                  <p className="muted">Seller: {a.seller?.name}</p>
                  <p>Status: {a.status}</p>
                  <p>Current Price: ₹{a.currentPrice}</p>
                  {a.status === 'open' && (
                    <button
                      className="btn-secondary"
                      style={{ marginTop: '0.5rem' }}
                      onClick={() => handleCloseAuction(a._id)}
                    >
                      Close Auction
                    </button>
                  )}
                </div>
                <div className="auction-bids">
                  <strong>Bid history</strong>
                  {(!a.bids || a.bids.length === 0) && (
                    <p className="muted">No bids.</p>
                  )}
                  {a.bids && a.bids.length > 0 && (
                    <ul>
                      {a.bids
                        .slice()
                        .reverse()
                        .map((b) => (
                          <li key={b._id}>
                            ₹{b.amount} by {b.bidder?.name || 'Unknown'} on{' '}
                            {new Date(b.createdAt).toLocaleString()}
                          </li>
                        ))}
                    </ul>
                  )}
                  {a.status === 'closed' && a.bids && a.bids.length > 0 && (
                    <p className="muted" style={{ marginTop: '0.5rem' }}>
                      Winner: {
                        a.bids.reduce(
                          (max, b) => (b.amount > max.amount ? b : max),
                          a.bids[0]
                        ).bidder?.name || 'Unknown'
                      }{' '}
                      with ₹{
                        a.bids.reduce(
                          (max, b) => (b.amount > max.amount ? b : max),
                          a.bids[0]
                        ).amount
                      }
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;
