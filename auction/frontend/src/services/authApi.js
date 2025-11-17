import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/auth';

export const register = async (data) => {
  const res = await axios.post(`${API_BASE}/register`, data);
  return res.data;
};

export const login = async (data) => {
  const res = await axios.post(`${API_BASE}/login`, data);
  return res.data;
};

export const getMe = async (token) => {
  const res = await axios.get(`${API_BASE}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data.user;
};
