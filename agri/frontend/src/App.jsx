import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const AppLayout = () => {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-green-700 text-white px-6 py-4 flex justify-between items-center">
        <div className="font-semibold text-lg">Agri Supply Chain</div>
        <nav className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm">{user.name} ({user.role})</span>
              <button
                onClick={logout}
                className="bg-white text-green-700 px-3 py-1 rounded text-sm font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm hover:underline">
                Login
              </Link>
              <Link to="/register" className="text-sm hover:underline">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <AppLayout />
  </AuthProvider>
);

export default App;
