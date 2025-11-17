import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';

export default function DashboardPage() {
  const { user, authAxios } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomCapacity, setNewRoomCapacity] = useState(4);

  const loadRooms = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authAxios.get('/rooms');
      setRooms(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isAdmin = user?.role === 'admin';
  const isStaff = user?.role === 'staff';

  const handleCreateRoom = async e => {
    e.preventDefault();
    try {
      await authAxios.post('/rooms', { name: newRoomName, capacity: Number(newRoomCapacity) });
      setNewRoomName('');
      setNewRoomCapacity(4);
      loadRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create room');
    }
  };

  const handleBook = async (roomId, seatId) => {
    try {
      await authAxios.post(`/rooms/${roomId}/book/${seatId}`);
      loadRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book seat');
    }
  };

  const handleRelease = async (roomId, seatId) => {
    try {
      await authAxios.post(`/rooms/${roomId}/release/${seatId}`);
      loadRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to release seat');
    }
  };

  const handleDeleteRoom = async roomId => {
    if (!window.confirm('Are you sure you want to delete this room? This cannot be undone.')) {
      return;
    }
    try {
      await authAxios.delete(`/rooms/${roomId}`);
      loadRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete room');
    }
  };

  const handleToggleBlock = async (roomId, seatId, isBlocked) => {
    try {
      const path = isBlocked ? `/rooms/${roomId}/unblock/${seatId}` : `/rooms/${roomId}/block/${seatId}`;
      await authAxios.post(path);
      loadRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update seat status');
    }
  };

  return (
    <div className="dashboard">
      <h2>Welcome, {user?.name}</h2>
      <p>Role: {user?.role}</p>

      {isAdmin && (
        <section className="card">
          <h3>Create Room</h3>
          <form onSubmit={handleCreateRoom} className="form-inline">
            <input
              type="text"
              placeholder="Room name"
              value={newRoomName}
              onChange={e => setNewRoomName(e.target.value)}
              required
            />
            <input
              type="number"
              min="1"
              value={newRoomCapacity}
              onChange={e => setNewRoomCapacity(e.target.value)}
              required
            />
            <button type="submit">Add</button>
          </form>
        </section>
      )}

      <section className="card">
        <h3>Rooms & Seats</h3>
        {loading && <p>Loading rooms...</p>}
        {error && <div className="error">{error}</div>}
        <div className="rooms-grid">
          {rooms.map(room => (
            <div key={room.id} className="room">
              <h4>
                {room.name} (capacity {room.capacity})
              </h4>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleDeleteRoom(room.id)}
                  style={{ marginBottom: '0.5rem', background: '#b91c1c' }}
                >
                  Delete Room
                </button>
              )}
              <div className="seats">
                {room.seats.map(seat => {
                  const isBookedByMe = seat.bookedBy === user?.id;
                  const canManageSeatState = isAdmin || isStaff;
                  const isBlocked = seat.status === 'blocked';
                  return (
                    <div key={seat.id}>
                      <button
                        className={`seat ${seat.status} ${isBookedByMe ? 'mine' : ''}`}
                        disabled={isBlocked && !canManageSeatState}
                        onClick={() => {
                          if (seat.status === 'available') {
                            handleBook(room.id, seat.id);
                          } else if (seat.status === 'booked' && (isBookedByMe || isAdmin)) {
                            handleRelease(room.id, seat.id);
                          }
                        }}
                      >
                        #{seat.id}
                        <span className="seat-status">{seat.status}</span>
                      </button>
                      {canManageSeatState && (
                        <button
                          type="button"
                          style={{ marginTop: '0.25rem', fontSize: '0.65rem', padding: '0.2rem 0.3rem' }}
                          onClick={() => handleToggleBlock(room.id, seat.id, isBlocked)}
                        >
                          {isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>My Bookings</h3>
        <ul>
          {rooms
            .flatMap(room =>
              room.seats
                .filter(seat => seat.bookedBy === user?.id)
                .map(seat => ({ roomName: room.name, seatId: seat.id }))
            )
            .map((entry, idx) => (
              <li key={idx}>
                Room: {entry.roomName}, Seat #{entry.seatId}
              </li>
            ))}
          {rooms.every(room => room.seats.every(seat => seat.bookedBy !== user?.id)) && (
            <li>No bookings yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
