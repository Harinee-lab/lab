import React, { useEffect, useState } from 'react';
import api, { setAuthToken } from '../services/api.js';
import { useAuth } from '../store/auth.jsx';

export default function Bookings() {
  const { token } = useAuth();
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { setAuthToken(token); }, [token]);

  useEffect(() => { (async () => {
    try {
      const { data } = await api.get('/bookings');
      setList(data);
    } catch (e) { setError(e?.response?.data?.message || 'Failed to load bookings'); }
  })(); }, []);

  return (
    <div style={{ maxWidth: 900, margin: '20px auto' }}>
      <h2>Bookings</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul>
        {list.map(b => (
          <li key={b._id}>
            {b.car?.make} {b.car?.model} from {new Date(b.startDate).toLocaleDateString()} to {new Date(b.endDate).toLocaleDateString()} - ${'{'}b.totalPrice{'}'} - {b.status}
          </li>
        ))}
      </ul>
    </div>
  );
}
