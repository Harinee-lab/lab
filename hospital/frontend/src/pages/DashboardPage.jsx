import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

const AdminDashboard = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', specialization: '', experienceYears: 0 });
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [editingTimes, setEditingTimes] = useState({});
  const [editingStatus, setEditingStatus] = useState({});

  const loadDoctors = async () => {
    try {
      const { data } = await api.get('/doctors');
      setDoctors(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors');
    }
  };

  const loadAppointments = async () => {
    try {
      const { data } = await api.get('/appointments/me');
      setAppointments(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments');
    }
  };

  useEffect(() => {
    loadDoctors();
    loadAppointments();
  }, []);

  const handleTimeChange = (id, value) => {
    setEditingTimes((prev) => ({ ...prev, [id]: value }));
  };

  const handleStatusChange = (id, value) => {
    setEditingStatus((prev) => ({ ...prev, [id]: value }));
  };

  const handleUpdateAppointment = async (id) => {
    const payload = {};
    if (editingTimes[id]) payload.dateTime = editingTimes[id];
    if (editingStatus[id]) payload.status = editingStatus[id];
    if (!Object.keys(payload).length) return;
    setError('');
    try {
      await api.patch(`/appointments/${id}`, payload);
      await loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update appointment');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/doctors', form);
      setForm({ name: '', email: '', password: '', specialization: '', experienceYears: 0 });
      loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add doctor');
    }
  };

  return (
    <div className="card" style={{ maxWidth: 900 }}>
      <h2>Admin Dashboard</h2>
      <h3>Add Doctor</h3>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.5rem' }}>
        <input className="input" name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        <input className="input" type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input className="input" type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} required />
        <input className="input" name="specialization" placeholder="Specialization" value={form.specialization} onChange={handleChange} required />
        <input className="input" type="number" name="experienceYears" placeholder="Experience (years)" value={form.experienceYears} onChange={handleChange} />
        <button className="button" type="submit" style={{ gridColumn: '1 / -1' }}>Add Doctor</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h3 style={{ marginTop: '1.5rem' }}>Doctors</h3>
      <ul>
        {doctors.map((d) => (
          <li key={d._id}>{d.user?.name} - {d.specialization}</li>
        ))}
      </ul>
      <h3 style={{ marginTop: '1.5rem' }}>Appointment History</h3>
      <ul>
        {appointments.map((a) => (
          <li key={a._id}>
            <div>
              {new Date(a.dateTime).toLocaleString()} - Doctor: {a.doctor?.user?.name} - Patient: {a.patient?.name} ({a.status})
            </div>
            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                className="input"
                type="datetime-local"
                value={editingTimes[a._id] || ''}
                onChange={(e) => handleTimeChange(a._id, e.target.value)}
              />
              <select
                className="input"
                style={{ maxWidth: 180 }}
                value={editingStatus[a._id] || ''}
                onChange={(e) => handleStatusChange(a._id, e.target.value)}
              >
                <option value="">Change status</option>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button className="button" style={{ width: 'auto' }} onClick={() => handleUpdateAppointment(a._id)}>
                Update
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const PatientDashboard = () => {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: '', dateTime: '', reason: '' });
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');

  const loadDoctors = async () => {
    try {
      const { data } = await api.get('/doctors');
      setDoctors(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors');
    }
  };

  const loadAppointments = async () => {
    try {
      const { data } = await api.get('/appointments/me');
      setAppointments(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments');
    }
  };

  useEffect(() => {
    loadDoctors();
    loadAppointments();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/appointments', form);
      setForm({ doctorId: '', dateTime: '', reason: '' });
      loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule appointment');
    }
  };

  return (
    <div className="card" style={{ maxWidth: 900 }}>
      <h2>Patient Dashboard</h2>
      <h3>Schedule Appointment</h3>
      <form onSubmit={handleSubmit}>
        <select className="input" name="doctorId" value={form.doctorId} onChange={handleChange} required>
          <option value="">Select Doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>{d.user?.name} - {d.specialization}</option>
          ))}
        </select>
        <input className="input" type="datetime-local" name="dateTime" value={form.dateTime} onChange={handleChange} required />
        <input className="input" name="reason" placeholder="Reason" value={form.reason} onChange={handleChange} />
        <button className="button" type="submit">Schedule</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h3 style={{ marginTop: '1.5rem' }}>My Appointments</h3>
      <ul>
        {appointments.map((a) => (
          <li key={a._id}>{new Date(a.dateTime).toLocaleString()} - {a.doctor?.user?.name} ({a.status})</li>
        ))}
      </ul>
    </div>
  );
};

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [editingTimes, setEditingTimes] = useState({});

  const loadAppointments = async () => {
    try {
      const { data } = await api.get('/appointments/me');
      setAppointments(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments');
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleTimeChange = (id, value) => {
    setEditingTimes((prev) => ({ ...prev, [id]: value }));
  };

  const handleReschedule = async (id) => {
    const newTime = editingTimes[id];
    if (!newTime) return;
    setError('');
    try {
      await api.patch(`/appointments/${id}`, { dateTime: newTime });
      await loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reschedule appointment');
    }
  };

  return (
    <div className="card" style={{ maxWidth: 900 }}>
      <h2>Doctor Dashboard</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h3>My Appointments</h3>
      <ul>
        {appointments.map((a) => (
          <li key={a._id}>
            <div>{new Date(a.dateTime).toLocaleString()} - Patient: {a.patient?.name} ({a.status})</div>
            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                className="input"
                type="datetime-local"
                value={editingTimes[a._id] || ''}
                onChange={(e) => handleTimeChange(a._id, e.target.value)}
              />
              <button className="button" style={{ width: 'auto' }} onClick={() => handleReschedule(a._id)}>
                Reschedule
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'doctor') return <DoctorDashboard />;
  return <PatientDashboard />;
};

export default DashboardPage;
