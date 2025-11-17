import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { AuthProvider, useAuth } from './AuthContext'
import Login from './Login'
import Register from './Register'
import ServicesPanel from './ServicesPanel'
import PetsPanel from './PetsPanel'
import AppointmentsPanel from './AppointmentsPanel'

function App() {
  const [showLogin, setShowLogin] = useState(true)

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <img src={viteLogo} className="logo" alt="Vite logo" />
          <img src={reactLogo} className="logo react" alt="React logo" />
          <h1>Pet Care Service</h1>
        </div>
        <p className="subtitle">Multi-role authentication demo (Admin / Staff / Customer)</p>
      </header>
      <main>
        <AuthContent showLogin={showLogin} setShowLogin={setShowLogin} />
      </main>
    </div>
  )
}

function AuthContent({ showLogin, setShowLogin }) {
  return (
    <AuthProvider>
      <AuthLayout showLogin={showLogin} setShowLogin={setShowLogin} />
    </AuthProvider>
  )
}

function AuthLayout({ showLogin, setShowLogin }) {
  const { user, logout } = useAuth()

  if (user) {
    return (
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h2>Welcome, {user.name}</h2>
            <p>
              Logged in as <strong>{user.role}</strong>
            </p>
          </div>
          <button onClick={logout}>Logout</button>
        </div>
        <div className="dashboard-content">
          <ServicesPanel />
          <PetsPanel />
          <AppointmentsPanel />
        </div>
      </div>
    )
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-toggle">
        <button
          className={showLogin ? 'active' : ''}
          onClick={() => setShowLogin(true)}
        >
          Login
        </button>
        <button
          className={!showLogin ? 'active' : ''}
          onClick={() => setShowLogin(false)}
        >
          Register
        </button>
      </div>
      {showLogin ? <Login /> : <Register />}
    </div>
  )
}

export default App
