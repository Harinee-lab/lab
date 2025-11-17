import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const DashboardPage = () => {
  const { user, token, API_URL } = useAuth();
  const [harvests, setHarvests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [cropType, setCropType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [harvestDate, setHarvestDate] = useState('');
  const [location, setLocation] = useState('');
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const isFarmer = user?.role === 'farmer';

  const fetchHarvests = async () => {
    if (!user) return;
    setError('');
    setLoading(true);
    try {
      const url = isFarmer
        ? `${API_URL}/api/harvest/my`
        : `${API_URL}/api/harvest`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to fetch harvests');
      }
      const body = await res.json();
      setHarvests(body);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (harvestId, targetStatus) => {
    setError('');
    setUpdatingId(harvestId);
    try {
      const res = await fetch(`${API_URL}/api/harvest/${harvestId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: targetStatus })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to update status');
      }
      await fetchHarvests();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchHarvests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [API_URL, token, user?.role]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const res = await fetch(`${API_URL}/api/harvest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          cropType,
          quantity: Number(quantity),
          unit,
          harvestDate,
          location
        })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to create harvest');
      }
      setCropType('');
      setQuantity('');
      setUnit('kg');
      setHarvestDate('');
      setLocation('');
      await fetchHarvests();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  if (!user) return null;

  return (
    <div className="w-full max-w-4xl bg-white shadow rounded p-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-slate-800">{user.role} Dashboard</h1>
        <p className="text-sm text-slate-600">
          Welcome, {user.name}. This dashboard shows harvest information for the agriculture
          supply chain.
        </p>
      </div>

      {error && <div className="text-red-600 text-sm">{error}</div>}

      {isFarmer && (
        <div className="border rounded p-4 bg-slate-50 space-y-3">
          <h2 className="text-sm font-semibold text-slate-800">Create Harvest</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div>
              <label className="block mb-1">Crop type</label>
              <input
                type="text"
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
                className="w-full border rounded px-2 py-1"
                required
              />
            </div>
            <div>
              <label className="block mb-1">Quantity</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full border rounded px-2 py-1"
                required
              />
            </div>
            <div>
              <label className="block mb-1">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full border rounded px-2 py-1"
              >
                <option value="kg">kg</option>
                <option value="quintal">quintal</option>
                <option value="ton">ton</option>
              </select>
            </div>
            <div>
              <label className="block mb-1">Harvest date</label>
              <input
                type="date"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="w-full border rounded px-2 py-1"
                required
              />
            </div>
            <div>
              <label className="block mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full border rounded px-2 py-1"
                required
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={creating}
                className="bg-green-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-60"
              >
                {creating ? 'Saving...' : 'Save harvest'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="border rounded p-4 bg-slate-50 text-sm space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="font-semibold text-slate-800">
            {isFarmer ? 'My harvests' : 'All harvests'}
          </h2>
          <button
            onClick={fetchHarvests}
            disabled={loading}
            className="text-xs bg-slate-800 text-white px-3 py-1 rounded disabled:opacity-60"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {harvests.length === 0 ? (
          <div className="text-xs text-slate-500">No harvests found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border px-2 py-1 text-left">Crop</th>
                  <th className="border px-2 py-1 text-right">Quantity</th>
                  <th className="border px-2 py-1">Unit</th>
                  <th className="border px-2 py-1">Harvest date</th>
                  <th className="border px-2 py-1">Location</th>
                  <th className="border px-2 py-1">Status</th>
                  {!isFarmer && <th className="border px-2 py-1">Farmer</th>}
                  {!isFarmer && <th className="border px-2 py-1">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {harvests.map((h) => (
                  <tr key={h._id} className="odd:bg-white even:bg-slate-100">
                    <td className="border px-2 py-1">{h.cropType}</td>
                    <td className="border px-2 py-1 text-right">{h.quantity}</td>
                    <td className="border px-2 py-1">{h.unit}</td>
                    <td className="border px-2 py-1">
                      {new Date(h.harvestDate).toLocaleDateString()}
                    </td>
                    <td className="border px-2 py-1">{h.location}</td>
                    <td className="border px-2 py-1 capitalize">{h.status}</td>
                    {!isFarmer && (
                      <>
                        <td className="border px-2 py-1">
                          {h.farmer?.name || 'N/A'}
                        </td>
                        <td className="border px-2 py-1">
                          {user.role === 'collector' && h.status === 'available' && (
                            <button
                              onClick={() => handleStatusChange(h._id, 'in_transit')}
                              disabled={updatingId === h._id}
                              className="text-xs bg-blue-600 text-white px-2 py-1 rounded disabled:opacity-60"
                            >
                              {updatingId === h._id ? 'Collecting...' : 'Collect'}
                            </button>
                          )}
                          {user.role === 'transporter' && h.status === 'in_transit' && (
                            <button
                              onClick={() => handleStatusChange(h._id, 'available')}
                              disabled={updatingId === h._id}
                              className="text-xs bg-amber-600 text-white px-2 py-1 rounded disabled:opacity-60"
                            >
                              {updatingId === h._id ? 'Updating...' : 'Mark delivered'}
                            </button>
                          )}
                          {user.role === 'retailer' && h.status === 'available' && (
                            <button
                              onClick={() => handleStatusChange(h._id, 'sold')}
                              disabled={updatingId === h._id}
                              className="text-xs bg-green-700 text-white px-2 py-1 rounded disabled:opacity-60"
                            >
                              {updatingId === h._id ? 'Selling...' : 'Mark sold'}
                            </button>
                          )}
                          {user.role === 'admin' && (
                            <span className="text-[10px] text-slate-500">Admin can change via API</span>
                          )}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
