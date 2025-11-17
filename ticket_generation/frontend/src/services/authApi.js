import apiClient from "./apiClient.js";

export const getCurrentUser = () => {
  const userJson = localStorage.getItem("user");
  if (!userJson) return null;
  try {
    return JSON.parse(userJson);
  } catch {
    return null;
  }
};

export const loginRequest = async (email, password) => {
  const res = await apiClient.post("/api/auth/login", { email, password });
  localStorage.setItem("token", res.data.token);
  localStorage.setItem("user", JSON.stringify(res.data.user));
  return res.data;
};

export const registerRequest = async ({ name, email, password, role }) => {
  const res = await apiClient.post("/api/auth/register", {
    name,
    email,
    password,
    role,
  });
  localStorage.setItem("token", res.data.token);
  localStorage.setItem("user", JSON.stringify(res.data.user));
  return res.data;
};

export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
