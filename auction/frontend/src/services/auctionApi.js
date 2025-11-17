import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/auctions';

export const createAuction = async (data, token) => {
  const res = await axios.post(`${API_BASE}/create`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const listAuctions = async () => {
  const res = await axios.get(API_BASE);
  return res.data;
};

export const placeBid = async (auctionId, amount, token) => {
  const res = await axios.post(
    `${API_BASE}/${auctionId}/bid`,
    { amount },
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
};

export const listMyArtistAuctions = async (token) => {
  const res = await axios.get(`${API_BASE}/my/artist`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const closeAuction = async (auctionId, token) => {
  const res = await axios.patch(
    `${API_BASE}/${auctionId}/close`,
    {},
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
};
