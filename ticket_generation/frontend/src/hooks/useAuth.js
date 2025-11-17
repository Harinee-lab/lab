import { useEffect, useState } from "react";
import { getCurrentUser, loginRequest, registerRequest, logoutUser } from "../services/authApi.js";

export const useAuth = () => {
  const [user, setUser] = useState(getCurrentUser());

  useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  const login = async (email, password) => {
    const data = await loginRequest(email, password);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await registerRequest(payload);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  return { user, login, register, logout };
};
