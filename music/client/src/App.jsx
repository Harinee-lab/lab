import React from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';

const getStoredUser = () => {
  const raw = localStorage.getItem('auth');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
};

const PrivateRoute = ({ children, roles }) => {
  const auth = getStoredUser();
  if (!auth || !auth.token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(auth.user.role)) return <Navigate to="/" replace />;
  return children;
};

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const auth = getStoredUser();

  const handleLogout = () => {
    localStorage.removeItem('auth');
    navigate('/login');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">Music Streaming</div>
        <nav>
          <Link to="/">Home</Link>
          {!auth && <Link to="/login">Login</Link>}
          {!auth && <Link to="/register">Register</Link>}
          {auth && <span className="role-badge">{auth.user.role}</span>}
          {auth && (
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          )}
        </nav>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
};

const App = () => {
  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            <PrivateRoute roles={['user', 'admin']}>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
};

export default App;
