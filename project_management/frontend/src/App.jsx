import React, { useState, useEffect } from 'react';
import api from './api';

const AuthForm = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member'
  });
  const [error, setError] = useState('');

  const toggle = () => {
    setError('');
    setIsLogin((v) => !v);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const url = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin
        ? { email: form.email, password: form.password }
        : form;
      const res = await api.post(url, payload);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      onAuthSuccess(res.data.user);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Something went wrong'
      );
    }
  };

  return (
    <div className="auth-container">
      <h2>{isLogin ? 'Login' : 'Register'}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <>
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="leader">Leader</option>
              <option value="member">Member</option>
            </select>
          </>
        )}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <button type="submit">
          {isLogin ? 'Login' : 'Register'}
        </button>
      </form>
      <button className="link-btn" onClick={toggle}>
        {isLogin
          ? "Don't have an account? Register"
          : 'Already registered? Login'}
      </button>
    </div>
  );
};

const LeaderDashboard = ({ user, onLogout }) => {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    assignedTo: ''
  });
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [tasksRes, membersRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/tasks/members/list')
      ]);
      setTasks(tasksRes.data);
      setMembers(membersRes.data);
      if (membersRes.data.length && !form.assignedTo) {
        setForm((f) => ({
          ...f,
          assignedTo: membersRes.data[0]._id
        }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tasks', form);
      setForm({
        title: '',
        description: '',
        dueDate: '',
        assignedTo: members[0]?._id || ''
      });
      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Error creating task'
      );
    }
  };

  const updateStatus = async (id, status) => {
    await api.put(`/tasks/${id}`, { status });
    fetchData();
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    fetchData();
  };

  return (
    <div className="dashboard">
      <header>
        <h2>Leader Dashboard</h2>
        <div>
          <span>{user.name} ({user.role})</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <section className="card">
        <h3>Create Task</h3>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleCreate} className="form-inline">
          <input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleChange}
            required
          />
          <input
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
          />
          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
          />
          <select
            name="assignedTo"
            value={form.assignedTo}
            onChange={handleChange}
          >
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
          <button type="submit">Add</button>
        </form>
      </section>

      <section className="card">
        <h3>Your Tasks</h3>
        {tasks.length === 0 && <p>No tasks yet.</p>}
        <ul className="task-list">
          {tasks.map((t) => (
            <li key={t._id} className="task-item">
              <div>
                <strong>{t.title}</strong>
                <p>{t.description}</p>
                <p>
                  Assigned to: {t.assignedTo?.name} (
                  {t.assignedTo?.email})
                </p>
                {t.dueDate && (
                  <p>
                    Due:{' '}
                    {new Date(t.dueDate).toLocaleDateString()}
                  </p>
                )}
                <p>Status: {t.status}</p>
              </div>
              <div className="task-actions">
                <select
                  value={t.status}
                  onChange={(e) =>
                    updateStatus(t._id, e.target.value)
                  }
                >
                  <option value="pending">pending</option>
                  <option value="in-progress">in-progress</option>
                  <option value="completed">completed</option>
                </select>
                <button onClick={() => deleteTask(t._id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

const MemberDashboard = ({ user, onLogout }) => {
  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <div className="dashboard">
      <header>
        <h2>Member Dashboard</h2>
        <div>
          <span>{user.name} ({user.role})</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <section className="card">
        <h3>Tasks Assigned to You</h3>
        {tasks.length === 0 && <p>No tasks assigned.</p>}
        <ul className="task-list">
          {tasks.map((t) => (
            <li key={t._id} className="task-item">
              <div>
                <strong>{t.title}</strong>
                <p>{t.description}</p>
                {t.dueDate && (
                  <p>
                    Due:{' '}
                    {new Date(t.dueDate).toLocaleDateString()}
                  </p>
                )}
                <p>Status: {t.status}</p>
                <p>
                  Created by: {t.createdBy?.name} (
                  {t.createdBy?.email})
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

const App = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return <AuthForm onAuthSuccess={setUser} />;
  }

  if (user.role === 'leader') {
    return (
      <LeaderDashboard user={user} onLogout={handleLogout} />
    );
  }

  return (
    <MemberDashboard user={user} onLogout={handleLogout} />
  );
};

export default App;
