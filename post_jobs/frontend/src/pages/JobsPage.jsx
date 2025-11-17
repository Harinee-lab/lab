import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../lib/api.js';

export default function JobsPage() {
  const { token, user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [proposalJobId, setProposalJobId] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [bidAmount, setBidAmount] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await api.get('/jobs', { token });
        setJobs(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const openProposal = (jobId) => {
    setProposalJobId(jobId);
    setCoverLetter('');
    setBidAmount('');
  };

  const submitProposal = async (e) => {
    e.preventDefault();
    if (!proposalJobId) return;
    try {
      await api.post('/proposals', { jobId: proposalJobId, coverLetter, bidAmount: Number(bidAmount) }, { token });
      alert('Proposal submitted');
      setProposalJobId(null);
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p>Loading jobs...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <h2>Available Jobs</h2>
      {jobs.length === 0 && <p>No jobs yet.</p>}
      <div className="list">
        {jobs.map((job) => (
          <div key={job._id} className="card list-item">
            <h3>{job.title}</h3>
            <p>{job.description}</p>
            <p><strong>Budget:</strong> ${job.budget}</p>
            {user.role === 'freelancer' && (
              <button onClick={() => openProposal(job._id)}>Submit Proposal</button>
            )}
          </div>
        ))}
      </div>

      {proposalJobId && (
        <div className="card mt">
          <h3>Submit Proposal for Job #{proposalJobId}</h3>
          <form onSubmit={submitProposal} className="form">
            <label>
              Cover Letter
              <textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} required />
            </label>
            <label>
              Bid Amount
              <input value={bidAmount} onChange={(e) => setBidAmount(e.target.value)} type="number" min="1" required />
            </label>
            <div className="row">
              <button type="submit">Submit</button>
              <button type="button" className="secondary" onClick={() => setProposalJobId(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
