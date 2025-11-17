import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_SONGS = 'http://localhost:5000/api/songs';
const API_ADMIN = 'http://localhost:5000/api/admin';
const API_PLAYLISTS = 'http://localhost:5000/api/playlists';

const Dashboard = () => {
  const raw = localStorage.getItem('auth');
  const auth = raw ? JSON.parse(raw) : null;

  const [songs, setSongs] = useState([]);
  const [users, setUsers] = useState([]);
  const [songForm, setSongForm] = useState({ title: '', artist: '', album: '', durationSeconds: '' });
  const [editingSongId, setEditingSongId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', artist: '', album: '', durationSeconds: '' });
  const [playlist, setPlaylist] = useState(null);
  const [error, setError] = useState('');

  const isAdmin = auth?.user?.role === 'admin';

  const authConfig = {
    headers: {
      Authorization: auth?.token ? `Bearer ${auth.token}` : ''
    }
  };

  const startEditSong = (song) => {
    setEditingSongId(song._id);
    setEditForm({
      title: song.title || '',
      artist: song.artist || '',
      album: song.album || '',
      durationSeconds: song.durationSeconds ? String(song.durationSeconds) : ''
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleSaveSong = async (e) => {
    e.preventDefault();
    if (!isAdmin || !editingSongId) return;
    setError('');
    try {
      const payload = {
        ...editForm,
        durationSeconds: editForm.durationSeconds
          ? Number(editForm.durationSeconds)
          : undefined
      };
      const res = await axios.put(`${API_SONGS}/${editingSongId}`, payload, authConfig);
      setSongs((prev) => prev.map((s) => (s._id === editingSongId ? res.data : s)));
      setEditingSongId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update song');
    }
  };

  const handleCancelEdit = () => {
    setEditingSongId(null);
  };

  const handleAddToPlaylist = async (songId) => {
    if (!auth?.token) return;
    setError('');
    try {
      const res = await axios.post(
        `${API_PLAYLISTS}/add`,
        { songId },
        authConfig
      );
      setPlaylist(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add to playlist');
    }
  };

  const handleRemoveFromPlaylist = async (songId) => {
    if (!auth?.token) return;
    setError('');
    try {
      const res = await axios.post(
        `${API_PLAYLISTS}/remove`,
        { songId },
        authConfig
      );
      setPlaylist(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove from playlist');
    }
  };

  const loadSongs = async () => {
    if (!auth?.token) return;
    try {
      const res = await axios.get(API_SONGS, authConfig);
      setSongs(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load songs');
    }
  };

  const loadUsers = async () => {
    if (!isAdmin || !auth?.token) return;
    try {
      const res = await axios.get(`${API_ADMIN}/users`, authConfig);
      setUsers(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    }
  };

  const loadPlaylist = async () => {
    if (!auth?.token) return;
    try {
      const res = await axios.get(API_PLAYLISTS, authConfig);
      setPlaylist(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load playlist');
    }
  };

  useEffect(() => {
    loadSongs();
    loadUsers();
    loadPlaylist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSongChange = (e) => {
    setSongForm({ ...songForm, [e.target.name]: e.target.value });
  };

  const handleAddSong = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setError('');
    try {
      const payload = {
        ...songForm,
        durationSeconds: songForm.durationSeconds
          ? Number(songForm.durationSeconds)
          : undefined
      };
      const res = await axios.post(API_SONGS, payload, authConfig);
      setSongs((prev) => [res.data, ...prev]);
      setSongForm({ title: '', artist: '', album: '', durationSeconds: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add song');
    }
  };

  const handleDeleteSong = async (id) => {
    if (!isAdmin) return;
    setError('');
    try {
      await axios.delete(`${API_SONGS}/${id}`, authConfig);
      setSongs((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete song');
    }
  };

  return (
    <div className="dashboard">
      <h1>Welcome to the Music Streaming Service</h1>
      {auth && (
        <>
          <p>
            Logged in as <strong>{auth.user.name}</strong> ({auth.user.email})
          </p>
          <p>
            Role: <strong>{auth.user.role}</strong>
          </p>
          {error && <div className="error-text">{error}</div>}

          <div className="panel user-panel">
            <h2>Song Library</h2>
            {songs.length === 0 ? (
              <p>No songs yet.</p>
            ) : (
              <ul>
                {songs.map((song) => (
                  <li key={song._id} className="song-item">
                    {editingSongId === song._id && isAdmin ? (
                      <form className="song-form inline" onSubmit={handleSaveSong}>
                        <input
                          type="text"
                          name="title"
                          placeholder="Title"
                          value={editForm.title}
                          onChange={handleEditChange}
                          required
                        />
                        <input
                          type="text"
                          name="artist"
                          placeholder="Artist"
                          value={editForm.artist}
                          onChange={handleEditChange}
                          required
                        />
                        <input
                          type="text"
                          name="album"
                          placeholder="Album"
                          value={editForm.album}
                          onChange={handleEditChange}
                        />
                        <input
                          type="number"
                          name="durationSeconds"
                          placeholder="Duration (s)"
                          value={editForm.durationSeconds}
                          onChange={handleEditChange}
                        />
                        <button type="submit">Save</button>
                        <button type="button" onClick={handleCancelEdit}>
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <div>
                          <strong>{song.title}</strong> - {song.artist}
                          {song.album && <span> ({song.album})</span>}
                          {song.durationSeconds && (
                            <span> - {song.durationSeconds}s</span>
                          )}
                        </div>
                        <div className="song-actions">
                          <button
                            type="button"
                            onClick={() => handleAddToPlaylist(song._id)}
                          >
                            Add to Playlist
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditSong(song)}
                              >
                                Edit
                              </button>
                              <button
                                className="danger-btn"
                                type="button"
                                onClick={() => handleDeleteSong(song._id)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {playlist && (
            <div className="panel user-panel">
              <h2>My Playlist</h2>
              {playlist.songIds && playlist.songIds.length > 0 ? (
                <ul>
                  {playlist.songIds.map((song) => (
                    <li key={song._id} className="song-item">
                      <div>
                        <strong>{song.title}</strong> - {song.artist}
                        {song.album && <span> ({song.album})</span>}
                        {song.durationSeconds && (
                          <span> - {song.durationSeconds}s</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="danger-btn"
                        onClick={() => handleRemoveFromPlaylist(song._id)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No songs in your playlist yet.</p>
              )}
            </div>
          )}

          {isAdmin && (
            <>
              <div className="panel admin-panel">
                <h2>Add New Song (Admin)</h2>
                <form className="song-form" onSubmit={handleAddSong}>
                  <input
                    type="text"
                    name="title"
                    placeholder="Title"
                    value={songForm.title}
                    onChange={handleSongChange}
                    required
                  />
                  <input
                    type="text"
                    name="artist"
                    placeholder="Artist"
                    value={songForm.artist}
                    onChange={handleSongChange}
                    required
                  />
                  <input
                    type="text"
                    name="album"
                    placeholder="Album (optional)"
                    value={songForm.album}
                    onChange={handleSongChange}
                  />
                  <input
                    type="number"
                    name="durationSeconds"
                    placeholder="Duration in seconds (optional)"
                    value={songForm.durationSeconds}
                    onChange={handleSongChange}
                  />
                  <button type="submit">Add Song</button>
                </form>
              </div>

              <div className="panel admin-panel">
                <h2>Users (Admin)</h2>
                {users.length === 0 ? (
                  <p>No other users yet.</p>
                ) : (
                  <ul>
                    {users.map((u) => (
                      <li key={u._id}>
                        {u.name} ({u.email}) - <strong>{u.role}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
