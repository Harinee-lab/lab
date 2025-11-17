import React from 'react';
import { useAuth } from '../utils/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div className="card">
      <h2>Welcome, {user?.name}</h2>
      <p>Role: {user?.role}</p>
    </div>
  );
}
