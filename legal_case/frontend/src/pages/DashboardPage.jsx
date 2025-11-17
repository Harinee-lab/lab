import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchCases, createCase, updateCase, deleteCase, assignLawyer } from '../services/api.js';

const DashboardPage = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignEmail, setAssignEmail] = useState({});

  // CLIENT and ADMIN can create cases
  const canCreateCases = ['CLIENT', 'ADMIN'].includes(user?.role);
  // ADMIN and LAWYER can change status / delete
  const canModifyCases = ['ADMIN', 'LAWYER'].includes(user?.role);

  const loadCases = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await fetchCases();
      setCases(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load cases');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignLawyer = async (id) => {
    const email = assignEmail[id];
    if (!email) return;
    try {
      await assignLawyer(id, email);
      await loadCases();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign lawyer');
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createCase({ title, description });
      setTitle('');
      setDescription('');
      await loadCases();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create case');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateCase(id, { status });
      await loadCases();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update case');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this case?')) return;
    try {
      await deleteCase(id);
      await loadCases();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete case');
    }
  };

  return (
    <div>
      <h2>Dashboard</h2>
      <p>
        Logged in as <strong>{user.name}</strong> ({user.role})
      </p>

      {canCreateCases && (
        <div className="card mt">
          <h3>Create Case</h3>
          <form onSubmit={handleCreate} className="form">
            <label>
              Title
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </label>
            <label>
              Description
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <button type="submit">Create</button>
          </form>
        </div>
      )}

      <div className="card mt">
        <h3>Your Cases</h3>
        {loading && <div>Loading...</div>}
        {error && <div className="error">{error}</div>}
        {!loading && cases.length === 0 && <div>No cases found.</div>}
        <ul className="case-list">
          {cases.map((c) => (
            <li key={c._id} className="case-item">
              <div>
                <strong>{c.title}</strong>
                <div className="muted">Status: {c.status}</div>
                {c.description && <div>{c.description}</div>}
              </div>
              <div className="case-actions">
                {canModifyCases && (
                  <select
                    value={c.status}
                    onChange={(e) => handleStatusChange(c._id, e.target.value)}
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                )}
                {user.role === 'ADMIN' && (
                  <div className="assign-lawyer">
                    <div className="muted">
                      Lawyer:{' '}
                      {c.assignedLawyer ? c.assignedLawyer.email : 'Not assigned'}
                    </div>
                    <input
                      type="email"
                      placeholder="Lawyer email"
                      value={assignEmail[c._id] || ''}
                      onChange={(e) =>
                        setAssignEmail((prev) => ({ ...prev, [c._id]: e.target.value }))
                      }
                    />
                    <button type="button" onClick={() => handleAssignLawyer(c._id)}>
                      Assign
                    </button>
                  </div>
                )}
                {user.role === 'ADMIN' && (
                  <button className="danger" onClick={() => handleDelete(c._id)}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default DashboardPage;
