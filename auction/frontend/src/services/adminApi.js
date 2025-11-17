import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export const listUsers = async (token) => {
  const res = await axios.get(`${API_BASE}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const listAllAuctions = async (token) => {
  const res = await axios.get(`${API_BASE}/admin/auctions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const createAdminUser = async (data, token) => {
  const res = await axios.post(`${API_BASE}/auth/register-admin`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};
