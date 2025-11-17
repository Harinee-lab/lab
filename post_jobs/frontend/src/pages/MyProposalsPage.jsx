import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../lib/api.js';

export default function MyProposalsPage() {
  const { token } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await api.get('/proposals/my', { token });
        setProposals(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  if (loading) return <p>Loading proposals...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <h2>My Proposals</h2>
      {proposals.length === 0 && <p>You have not submitted any proposals yet.</p>}
      <div className="list">
        {proposals.map((p) => (
          <div key={p.id} className="card list-item">
            <p><strong>Job ID:</strong> {p.jobId}</p>
            <p><strong>Bid:</strong> ${p.bidAmount}</p>
            <p>{p.coverLetter}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
