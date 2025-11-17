import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AppShell = ({ children }) => {
  const { user, logout } = useAuth();
  return (
    <div>
      <header className="navbar">
        <div>Hospital Management</div>
        <div className="nav-links">
          {user && <span>{user.name} ({user.role})</span>}
          {user ? (
            <button className="button secondary" style={{ width: 'auto', marginLeft: '1rem' }} onClick={logout}>Logout</button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </header>
      <main className="app-shell">{children}</main>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppShell>
        <Routes>
          <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </AuthProvider>
  );
};

export default App;
