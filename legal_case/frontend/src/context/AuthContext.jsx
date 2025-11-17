import React, { createContext, useContext, useEffect, useState } from 'react';
import { loginRequest, registerRequest } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('lcm_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const login = async (email, password) => {
    const data = await loginRequest(email, password);
    setUser(data);
    localStorage.setItem('lcm_user', JSON.stringify(data));
  };

  const register = async (payload) => {
    const data = await registerRequest(payload);
    setUser(data);
    localStorage.setItem('lcm_user', JSON.stringify(data));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('lcm_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
