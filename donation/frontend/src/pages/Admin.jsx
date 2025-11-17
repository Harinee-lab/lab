import React, { useEffect, useState } from 'react';
import api from '../services/api.js';

export default function Admin() {
  const [donations, setDonations] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/api/donations');
        setDonations(data.donations);
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load');
      }
    })();
  }, []);

  return (
    <div className="card">
      <h2>All Donations</h2>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Donor</th>
            <th>Organization</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {donations.map(d => (
            <tr key={d._id}>
              <td>{d.donor?.name} ({d.donor?.email})</td>
              <td>{d.organization}</td>
              <td>{d.amount} {d.currency}</td>
              <td>{d.status}</td>
              <td>{new Date(d.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
