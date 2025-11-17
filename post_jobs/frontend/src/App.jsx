import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import JobsPage from './pages/JobsPage.jsx';
import PostJobPage from './pages/PostJobPage.jsx';
import MyProposalsPage from './pages/MyProposalsPage.jsx';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div>
      <nav className="nav">
        <Link to="/" className="nav-brand">Freelance Marketplace</Link>
        <div className="nav-links">
          <Link to="/jobs">Jobs</Link>
          {user?.role === 'client' && <Link to="/post-job">Post Job</Link>}
          {user?.role === 'freelancer' && <Link to="/my-proposals">My Proposals</Link>}
          {!user && <Link to="/login">Login</Link>}
          {!user && <Link to="/register">Register</Link>}
          {user && (
            <button className="btn-link" onClick={logout}>
              Logout ({user.role})
            </button>
          )}
        </div>
      </nav>
      <main className="container">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/jobs" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/jobs"
            element={
              <PrivateRoute>
                <JobsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/post-job"
            element={
              <PrivateRoute>
                <PostJobPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/my-proposals"
            element={
              <PrivateRoute>
                <MyProposalsPage />
              </PrivateRoute>
            }
          />
        </Routes>
      </Layout>
    </AuthProvider>
  );
}
