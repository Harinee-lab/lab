import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Articles from './pages/Articles.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function Layout() {
  const { user, logout } = useAuth();

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '1rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <nav style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/">Home</Link>
          {user && <Link to="/articles">Articles</Link>}
        </nav>
        <div>
          {user ? (
            <>
              <span style={{ marginRight: '1rem' }}>
                {user.name} ({user.role})
              </span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ marginRight: '1rem' }}>
                Login
              </Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </header>
      <Routes>
        <Route path="/" element={<div>Welcome to the CMS</div>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/articles"
          element={
            <PrivateRoute>
              <Articles />
            </PrivateRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default function RootApp() {
  return (
    <AuthProvider>
      <Layout />
    </AuthProvider>
  );
}
