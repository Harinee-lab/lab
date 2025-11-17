import React, { useEffect, useState } from 'react';
import { createAuction, listMyArtistAuctions, closeAuction } from '../services/auctionApi.js';

const ArtistDashboard = ({ user }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [endTime, setEndTime] = useState('');
  const [myAuctions, setMyAuctions] = useState([]);

  const token = localStorage.getItem('token');

  const loadMyAuctions = async () => {
    try {
      const data = await listMyArtistAuctions(token);
      setMyAuctions(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMyAuctions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const data = {
        title,
        description,
        imageUrl,
        startingPrice: Number(startingPrice),
        endTime: endTime ? new Date(endTime).toISOString() : null,
      };
      await createAuction(data, token);
      setMessage('Auction created successfully');
      setTitle('');
      setDescription('');
      setImageUrl('');
      setStartingPrice('');
      setEndTime('');
      await loadMyAuctions();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create auction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Welcome, {user.name} (Artist)</h2>
      <p className="muted">Create a new art auction</p>
      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSubmit} className="form">
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Description
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label>
          Image URL (optional)
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
        </label>
        <label>
          Starting Price
          <input
            type="number"
            min="0"
            step="0.01"
            value={startingPrice}
            onChange={(e) => setStartingPrice(e.target.value)}
            required
          />
        </label>
        <label>
          End Time (optional)
          <input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </label>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Auction'}
        </button>
      </form>
      <h3 style={{ marginTop: '2rem' }}>Your Auctions</h3>
      {myAuctions.length === 0 ? (
        <p className="muted">You have not created any auctions yet.</p>
      ) : (
        <div className="auction-list">
          {myAuctions.map((a) => (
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
                <p className="muted">Status: {a.status}</p>
                <p>Current Price: ₹{a.currentPrice}</p>
                {a.endTime && (
                  <p className="muted">Ends at: {new Date(a.endTime).toLocaleString()}</p>
                )}
                {a.status === 'open' && (
                  <button
                    className="btn-secondary"
                    style={{ marginTop: '0.5rem' }}
                    onClick={async () => {
                      try {
                        await closeAuction(a._id, token);
                        await loadMyAuctions();
                      } catch (err) {
                        alert(err?.response?.data?.message || 'Failed to close auction');
                      }
                    }}
                  >
                    Close Auction
                  </button>
                )}
              </div>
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
          ))}
        </div>
      )}
    </div>
  );
};

export default ArtistDashboard;
