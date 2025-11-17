import React, { useEffect, useState } from 'react';
import { listAuctions, placeBid } from '../services/auctionApi.js';

const BuyerDashboard = ({ user }) => {
  const [auctions, setAuctions] = useState([]);
  const [bidAmounts, setBidAmounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAuctions = async () => {
    try {
      setError('');
      setLoading(true);
      const data = await listAuctions();
      setAuctions(data);
    } catch (err) {
      setError('Failed to load auctions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuctions();
  }, []);

  const handleBid = async (auctionId) => {
    try {
      const token = localStorage.getItem('token');
      const amount = Number(bidAmounts[auctionId]);
      if (!amount) return;
      await placeBid(auctionId, amount, token);
      setBidAmounts({ ...bidAmounts, [auctionId]: '' });
      await loadAuctions();
    } catch (err) {
      alert(err?.response?.data?.message || 'Bid failed');
    }
  };

  if (loading) return <div className="card">Loading auctions...</div>;

  return (
    <div className="card">
      <h2>Welcome, {user.name} (Buyer)</h2>
      {error && <div className="error">{error}</div>}
      {auctions.length === 0 ? (
        <p className="muted">No auctions available.</p>
      ) : (
        <div className="auction-list">
          {auctions.map((a) => (
            <div key={a._id} className="auction-item">
              <div className="auction-main">
                {a.art?.imageUrl && (
                  <img
                    src={a.art.imageUrl}
                    alt={a.art.title}
                    className="auction-image"
                  />
                )}
                <h3>{a.art?.title}</h3>
                <p className="muted">By {a.seller?.name}</p>
                <p>Current Price: ₹{a.currentPrice}</p>
                <p>Starting Price: ₹{a.startingPrice}</p>
                {a.endTime && (
                  <p className="muted">Ends at: {new Date(a.endTime).toLocaleString()}</p>
                )}
                <p className="muted">Status: {a.status}</p>
                <div className="auction-bids">
                  <strong>Bid history</strong>
                  {(!a.bids || a.bids.length === 0) && (
                    <p className="muted">No bids yet.</p>
                  )}
                  {a.bids && a.bids.length > 0 && (
                    <ul>
                      {a.bids
                        .slice()
                        .reverse()
                        .map((b) => (
                          <li key={b._id}>
                            ₹{b.amount} by {b.bidder?.name || 'Unknown'} on{' '}
                            {new Date(b.createdAt).toLocaleString()}
                          </li>
                        ))}
                    </ul>
                  )}
                  {a.status === 'closed' && a.bids && a.bids.length > 0 && (
                    <p className="muted" style={{ marginTop: '0.5rem' }}>
                      Winner: {
                        a.bids.reduce(
                          (max, b) => (b.amount > max.amount ? b : max),
                          a.bids[0]
                        ).bidder?.name || 'Unknown'
                      }{' '}
                      with ₹{
                        a.bids.reduce(
                          (max, b) => (b.amount > max.amount ? b : max),
                          a.bids[0]
                        ).amount
                      }
                    </p>
                  )}
                </div>
              </div>
              <div className="auction-actions">
                <input
                  type="number"
                  min={a.currentPrice + 1}
                  placeholder={`Bid > ${a.currentPrice}`}
                  value={bidAmounts[a._id] || ''}
                  onChange={(e) => setBidAmounts({ ...bidAmounts, [a._id]: e.target.value })}
                />
                <button className="btn-primary" onClick={() => handleBid(a._id)}>
                  Place Bid
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BuyerDashboard;
