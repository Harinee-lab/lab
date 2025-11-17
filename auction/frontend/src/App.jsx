import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ArtistDashboard from './pages/ArtistDashboard.jsx';
import BuyerDashboard from './pages/BuyerDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { getMe } from './services/authApi.js';

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    getMe(token)
      .then((resUser) => {
        setUser(resUser);
      })
      .catch(() => {
        localStorage.removeItem('token');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  if (loading) return <div className="center">Loading...</div>;

  return (
    <div>
      <header className="topbar">
        <div className="logo">Art Auction</div>
        <nav>
          {user ? (
            <>
              <span className="user-info">{user.name} ({user.role})</span>
              <button onClick={handleLogout} className="btn-secondary">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="link">Login</Link>
              <Link to="/register" className="link">Register</Link>
            </>
          )}
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage onLogin={setUser} />} />
          <Route path="/register" element={<RegisterPage onRegister={setUser} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

const Dashboard = ({ user }) => {
  if (user.role === 'artist') {
    return <ArtistDashboard user={user} />;
  }
  if (user.role === 'buyer') {
    return <BuyerDashboard user={user} />;
  }
  if (user.role === 'admin') {
    return <AdminDashboard user={user} />;
  }
  return <div className="card">Unknown role</div>;
};

export default App;
