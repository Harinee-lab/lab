import React, { useEffect, useState } from 'react';
import api, { setAuthToken } from '../services/api.js';
import { useAuth } from '../store/auth.jsx';

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [error, setError] = useState('');
  const { token, user } = useAuth();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => { (async () => {
    try {
      const { data } = await api.get('/cars');
      setCars(data);
    } catch (e) { setError('Failed to load cars'); }
  })(); }, []);

  useEffect(() => { setAuthToken(token); }, [token]);

  const addCar = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    payload.year = Number(payload.year);
    payload.dailyRate = Number(payload.dailyRate);
    try {
      const { data } = await api.post('/cars', payload);
      setCars([data, ...cars]);
      e.currentTarget.reset();
    } catch (e) { setError(e?.response?.data?.message || 'Failed to add car'); }
  };

  const bookCar = async (carId) => {
    setError('');
    try {
      if (!startDate || !endDate) {
        setError('Please select start and end dates');
        return;
      }
      const { data } = await api.post('/bookings', { carId, startDate, endDate });
      // Mark the car as unavailable locally
      setCars((prev) => prev.map((c) => (c._id === carId ? { ...c, available: false } : c)));
      alert('Booking created');
    } catch (e) { setError(e?.response?.data?.message || 'Failed to create booking'); }
  };

  return (
    <div style={{ maxWidth: 900, margin: '20px auto' }}>
      <h2>Cars</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {user && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <label>
            Start
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label>
            End
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>
        </div>
      )}
      {(user?.role === 'admin' || user?.role === 'manager') && (
        <form onSubmit={addCar} style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(6, 1fr)' }}>
          <input name="make" placeholder="Make" required />
          <input name="model" placeholder="Model" required />
          <input name="year" placeholder="Year" type="number" required />
          <input name="registrationNumber" placeholder="Reg No" required />
          <input name="dailyRate" placeholder="Rate" type="number" step="0.01" required />
          <button type="submit">Add</button>
        </form>
      )}
      <ul>
        {cars.map(c => (
          <li key={c._id}>
            {c.make} {c.model} {c.year} | Reg: {c.registrationNumber} | ${'{'}c.dailyRate{'}'} | {c.available ? 'Available' : 'Unavailable'}
            {user && c.available && (
              <button style={{ marginLeft: 8 }} onClick={() => bookCar(c._id)}>Book</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
