import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import {
  fetchTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} from "../services/ticketApi.js";

const DashboardPage = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await fetchTickets();
      setTickets(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createTicket({ title, description, priority });
      setTitle("");
      setDescription("");
      setPriority("medium");
      loadTickets();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create ticket");
    }
  };

  const handleStatusChange = async (ticketId, status) => {
    try {
      await updateTicket(ticketId, { status });
      loadTickets();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update ticket");
    }
  };

  const handleDelete = async (ticketId) => {
    if (!window.confirm("Delete this ticket?")) return;
    try {
      await deleteTicket(ticketId);
      loadTickets();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete ticket");
    }
  };

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
      <p>Welcome, {user.name} ({user.role})</p>

      {(user.role === "user" || user.role === "admin") && (
        <section className="card">
          <h3>Create Ticket</h3>
          <form onSubmit={handleCreate} className="form">
            <label className="label">
              Title
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="input"
              />
            </label>
            <label className="label">
              Description
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="input"
                rows={3}
              />
            </label>
            <label className="label">
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="input"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <button type="submit" className="btn primary">
              Create
            </button>
          </form>
        </section>
      )}

      <section className="card">
        <h3>Tickets</h3>
        {loading && <p>Loading...</p>}
        {error && <div className="error">{error}</div>}
        {!loading && tickets.length === 0 && <p>No tickets found.</p>}
        <div className="tickets-list">
          {tickets.map((t) => (
            <div key={t._id} className="ticket-item">
              <div className="ticket-header">
                <div>
                  <strong>{t.title}</strong> [{t.priority}] ({t.status})
                </div>
                <div className="ticket-actions">
                  {(user.role === "admin" || user.role === "agent") && (
                    <select
                      value={t.status}
                      onChange={(e) =>
                        handleStatusChange(t._id, e.target.value)
                      }
                      className="input small"
                    >
                      <option value="open">open</option>
                      <option value="in_progress">in_progress</option>
                      <option value="resolved">resolved</option>
                      <option value="closed">closed</option>
                    </select>
                  )}
                  {user.role === "admin" && (
                    <button
                      className="btn danger small"
                      onClick={() => handleDelete(t._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="ticket-desc">{t.description}</p>
              <div className="ticket-meta">
                <span>
                  Created by: {t.createdBy?.name} ({t.createdBy?.role})
                </span>
                {t.assignedTo && (
                  <span>
                    Assigned to: {t.assignedTo.name} ({t.assignedTo.role})
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
