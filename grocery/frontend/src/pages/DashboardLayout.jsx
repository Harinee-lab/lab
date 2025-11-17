import { useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';
import UserDashboard from '../components/UserDashboard.jsx';
import AdminDashboard from '../components/AdminDashboard.jsx';
import PartnerDashboard from '../components/PartnerDashboard.jsx';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('main');

  if (!user) return null;

  return (
    <div className="layout">
      <header className="topbar">
        <div>
          <strong>Grocery Management</strong>
        </div>
        <div className="topbar-right">
          <span>
            {user.name} ({user.role})
          </span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      <main className="content">
        <div className="tabs">
          <button
            className={activeTab === 'main' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('main')}
          >
            Dashboard
          </button>
        </div>

        {user.role === 'user' && <UserDashboard />}
        {user.role === 'admin' && <AdminDashboard />}
        {user.role === 'partner' && <PartnerDashboard />}
      </main>
    </div>
  );
}
