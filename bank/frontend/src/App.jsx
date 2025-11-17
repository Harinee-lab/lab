import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext.jsx';

const LoginPage = () => {
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="centered">
      <div className="card">
        <h1>Banking System Login</h1>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
          </label>
          <label>
            Password
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
            />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="hint">
          New user? <Link to="/register">Register here</Link>.
        </p>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const { API_URL, user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      setSuccess('Registered successfully. You can now login.');
      setName('');
      setEmail('');
      setPassword('');
      setRole('customer');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="centered">
      <div className="card">
        <h1>Register</h1>
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}
        <form onSubmit={handleSubmit}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
              <option value="customer">Customer</option>
            </select>
          </label>
          <button type="submit" disabled={!name || !email || !password || loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="hint">
          Already have an account? <Link to="/login">Go to login</Link>.
        </p>
      </div>
    </div>
  );
};

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <header>
        <div className="logo">Banking System</div>
        <nav>
          <span>{user?.name} ({user?.role})</span>
          <button onClick={logout}>Logout</button>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
};

const AdminDashboard = () => {
  const { token, API_URL } = useAuth();
  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('customer');
  const [accountEmail, setAccountEmail] = useState('');
  const [initialBalance, setInitialBalance] = useState('');

  const load = async () => {
    setError('');
    setSuccess('');
    try {
      const uRes = await fetch(`${API_URL}/api/auth/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const uData = await uRes.json();
      if (!uRes.ok) throw new Error(uData.message || 'Failed to load users');
      setUsers(uData);

      const aRes = await fetch(`${API_URL}/api/accounts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const aData = await aRes.json();
      if (!aRes.ok) throw new Error(aData.message || 'Failed to load accounts');
      setAccounts(aData);
    } catch (err) {
      setError(err.message);
    }
  };

  const createUser = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create user');

      setSuccess('User created successfully');
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('customer');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const createAccount = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const targetUser = users.find((u) => u.email === accountEmail);
      if (!targetUser) {
        throw new Error('No user found with that email');
      }

      const res = await fetch(`${API_URL}/api/accounts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: targetUser._id,
          initialBalance: Number(initialBalance) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create account');

      setSuccess('Account created successfully');
      setAccountEmail('');
      setInitialBalance('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout>
      <h2>Admin Dashboard</h2>
      <button onClick={load}>Load Users & Accounts</button>
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}
      <div className="grid">
        <div className="card">
          <h3>Create User</h3>
          <form onSubmit={createUser}>
            <label>
              Name
              <input value={newName} onChange={(e) => setNewName(e.target.value)} />
            </label>
            <label>
              Email
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </label>
            <label>
              Role
              <select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
                <option value="customer">Customer</option>
              </select>
            </label>
            <button
              type="submit"
              disabled={!newName || !newEmail || !newPassword || !newRole}
            >
              Create User
            </button>
          </form>
        </div>
        <div className="card">
          <h3>Create Account</h3>
          <form onSubmit={createAccount}>
            <label>
              User Email
              <input
                type="email"
                value={accountEmail}
                onChange={(e) => setAccountEmail(e.target.value)}
              />
            </label>
            <label>
              Initial Balance
              <input
                type="number"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
              />
            </label>
            <button
              type="submit"
              disabled={!accountEmail || Number.isNaN(Number(initialBalance))}
            >
              Create Account
            </button>
          </form>
          <p className="hint">Use Load Users & Accounts first so users list is up to date.</p>
        </div>
        <div className="card">
          <h3>Users</h3>
          <ul>
            {users.map((u) => (
              <li key={u._id}>
                {u.name} - {u.email} ({u.role})
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>Accounts</h3>
          <ul>
            {accounts.map((a) => (
              <li key={a._id}>
                {a.accountNumber} - {a.user?.name} - ₹{a.balance}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
};

const StaffDashboard = () => {
  const { token, API_URL } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [amount, setAmount] = useState('');
  const [selectedAccount, setSelectedAccount] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadAccounts = async () => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/accounts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load accounts');
      setAccounts(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const doDeposit = async () => {
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/api/transactions/deposit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ accountId: selectedAccount, amount: Number(amount) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Deposit failed');
      setMessage('Deposit successful');
      loadAccounts();
    } catch (err) {
      setError(err.message);
    }
  };

  const doWithdraw = async () => {
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/api/transactions/withdraw`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ accountId: selectedAccount, amount: Number(amount) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Withdraw failed');
      setMessage('Withdraw successful');
      loadAccounts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout>
      <h2>Staff Dashboard</h2>
      <button onClick={loadAccounts}>Load Accounts</button>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}
      <div className="grid">
        <div className="card">
          <h3>Accounts</h3>
          <ul>
            {accounts.map((a) => (
              <li key={a._id}>
                {a.accountNumber} - {a.user?.name} - ₹{a.balance}
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>Deposit / Withdraw</h3>
          <label>
            Account
            <select value={selectedAccount} onChange={(e) => setSelectedAccount(e.target.value)}>
              <option value="">Select account</option>
              {accounts.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.accountNumber} - {a.user?.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Amount
            <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" />
          </label>
          <div className="actions">
            <button onClick={doDeposit} disabled={!selectedAccount || !amount}>
              Deposit
            </button>
            <button onClick={doWithdraw} disabled={!selectedAccount || !amount}>
              Withdraw
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

const CustomerDashboard = () => {
  const { token, API_URL } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      const aRes = await fetch(`${API_URL}/api/accounts/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const aData = await aRes.json();
      if (!aRes.ok) throw new Error(aData.message || 'Failed to load accounts');
      setAccounts(aData);

      const tRes = await fetch(`${API_URL}/api/transactions/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const tData = await tRes.json();
      if (!tRes.ok) throw new Error(tData.message || 'Failed to load transactions');
      setTransactions(tData);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout>
      <h2>Customer Dashboard</h2>
      <button onClick={load}>Load My Data</button>
      {error && <div className="error">{error}</div>}
      <div className="grid">
        <div className="card">
          <h3>My Accounts</h3>
          <ul>
            {accounts.map((a) => (
              <li key={a._id}>
                {a.accountNumber} - ₹{a.balance}
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>My Transactions</h3>
          <ul>
            {transactions.map((t) => (
              <li key={t._id}>
                {t.type.toUpperCase()} - ₹{t.amount}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
};

const DashboardRouter = () => {
  const { user, loading } = useAuth();

  if (loading) return <div className="centered">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'staff') return <StaffDashboard />;
  return <CustomerDashboard />;
};

const AppInner = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route path="*" element={<div>Not found. <Link to="/">Go home</Link></div>} />
      </Routes>
    </BrowserRouter>
  );
};

const App = () => (
  <AuthProvider>
    <AppInner />
  </AuthProvider>
);

export default App;
