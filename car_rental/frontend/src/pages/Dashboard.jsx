import React, { useEffect, useState } from 'react';
import api, { setAuthToken } from '../services/api.js';
import { useAuth } from '../store/auth.jsx';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { token, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { setAuthToken(token); }, [token]);

  useEffect(() => {
    const load = async () => {
      try {
        if (user.role === 'admin') {
          const { data } = await api.get('/admin/users');
          setUsers(data);
        }
      } catch (e) { setError(e?.response?.data?.message || 'Failed to load'); }
    };
    load();
  }, [user]);

  return (
    <div style={{ maxWidth: 900, margin: '20px auto' }}>
      <h2>Dashboard ({user.role})</h2>
      <div style={{ display: 'flex', gap: 12 }}>
        <Link to="/cars">View Cars</Link>
        <Link to="/bookings">My Bookings</Link>
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {user.role === 'admin' && (
        <div>
          <h3>All Users</h3>
          <ul>
            {users.map(u => <li key={u._id}>{u.name} - {u.email} - {u.role}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
