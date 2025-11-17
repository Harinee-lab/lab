import React, { useEffect, useState } from 'react';
import api from '../services/api.js';

export default function Donations() {
  const [donations, setDonations] = useState([]);
  const [form, setForm] = useState({ amount: 100, currency: 'INR', organization: '', message: '' });
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/api/donations/me');
      setDonations(data.donations);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load');
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/api/donations', form);
      setForm({ amount: 100, currency: 'INR', organization: '', message: '' });
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to donate');
    }
  };

  return (
    <div className="grid">
      <div className="card">
        <h3>New Donation</h3>
        {error && <p className="error">{error}</p>}
        <form onSubmit={submit}>
          <input type="number" placeholder="Amount" value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} />
          <input placeholder="Organization" value={form.organization} onChange={e => setForm({ ...form, organization: e.target.value })} />
          <input placeholder="Message (optional)" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
          <button type="submit">Donate</button>
        </form>
      </div>
      <div className="card">
        <h3>My Donations</h3>
        <ul>
          {donations.map(d => (
            <li key={d._id}>{d.amount} {d.currency} - {d.organization} <small>({new Date(d.createdAt).toLocaleString()})</small></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
