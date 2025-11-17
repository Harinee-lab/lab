import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const stored = localStorage.getItem('lcm_user');
  if (!stored) return {};
  const user = JSON.parse(stored);
  return {
    Authorization: `Bearer ${user.token}`,
  };
};

export const loginRequest = async (email, password) => {
  const res = await axios.post(`${API_BASE}/auth/login`, { email, password });
  return res.data;
};

export const registerRequest = async (payload) => {
  const res = await axios.post(`${API_BASE}/auth/register`, payload);
  return res.data;
};

export const fetchCases = async () => {
  const res = await axios.get(`${API_BASE}/cases`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const createCase = async (payload) => {
  const res = await axios.post(`${API_BASE}/cases`, payload, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const updateCase = async (id, payload) => {
  const res = await axios.put(`${API_BASE}/cases/${id}`, payload, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const deleteCase = async (id) => {
  const res = await axios.delete(`${API_BASE}/cases/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

export const assignLawyer = async (id, lawyerEmail) => {
  const res = await axios.post(
    `${API_BASE}/cases/${id}/assign-lawyer`,
    { lawyerEmail },
    {
      headers: getAuthHeaders(),
    }
  );
  return res.data;
};
