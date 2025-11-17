import React, { useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../state/AuthContext.jsx';

export default function HistoryPage() {
  const { user, token } = useAuth();
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');

  const apiWithAuth = () => {
    return api.create({
      baseURL: api.defaults.baseURL,
      headers: { Authorization: `Bearer ${token}` },
    });
  };

  useEffect(() => {
    const load = async () => {
      try {
        const client = apiWithAuth();
        const res = await client.get('/history');
        setRecords(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load history');
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="dashboard">
      <h2>History</h2>
      {error && <p className="error">{error}</p>}
      <div className="card">
        <table className="books-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Book</th>
              <th>Author</th>
              <th>Action</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id}>
                <td>{r.user?.name}</td>
                <td>{r.user?.role}</td>
                <td>{r.book?.title}</td>
                <td>{r.book?.author}</td>
                <td>{r.action}</td>
                <td>{new Date(r.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
