import apiClient from "./apiClient.js";

export const fetchTickets = async () => {
  const res = await apiClient.get("/api/tickets");
  return res.data;
};

export const createTicket = async (payload) => {
  const res = await apiClient.post("/api/tickets", payload);
  return res.data;
};

export const updateTicket = async (id, payload) => {
  const res = await apiClient.put(`/api/tickets/${id}`, payload);
  return res.data;
};

export const deleteTicket = async (id) => {
  const res = await apiClient.delete(`/api/tickets/${id}`);
  return res.data;
};
