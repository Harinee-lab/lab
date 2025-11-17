import express from 'express';
import { authMiddleware, requireRole } from '../security.js';
import { Room } from '../models/Room.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  const rooms = await Room.find().lean();
  const normalized = rooms.map(room => ({
    id: room._id.toString(),
    name: room.name,
    capacity: room.capacity,
    seats: room.seats.map(seat => ({
      id: seat.seatNumber,
      status: seat.status,
      bookedBy: seat.bookedBy ? seat.bookedBy.toString() : null
    }))
  }));
  res.json(normalized);
});

router.post('/', requireRole('admin'), async (req, res) => {
  const { name, capacity } = req.body;
  if (!name || !capacity) {
    return res.status(400).json({ message: 'Name and capacity are required' });
  }

  const seats = Array.from({ length: capacity }).map((_, idx) => ({
    seatNumber: idx + 1,
    status: 'available',
    bookedBy: null
  }));

  const room = await Room.create({ name, capacity, seats });

  res.status(201).json({
    id: room._id.toString(),
    name: room.name,
    capacity: room.capacity,
    seats: room.seats.map(seat => ({
      id: seat.seatNumber,
      status: seat.status,
      bookedBy: seat.bookedBy ? seat.bookedBy.toString() : null
    }))
  });
});

router.delete('/:roomId', requireRole('admin'), async (req, res) => {
  const roomId = req.params.roomId;
  const room = await Room.findByIdAndDelete(roomId);
  if (!room) return res.status(404).json({ message: 'Room not found' });
  res.json({ message: 'Room deleted' });
});

router.post('/:roomId/book/:seatId', async (req, res) => {
  const roomId = req.params.roomId;
  const seatId = Number(req.params.seatId);

  const room = await Room.findById(roomId);
  if (!room) return res.status(404).json({ message: 'Room not found' });

  const seat = room.seats.find(s => s.seatNumber === seatId);
  if (!seat) return res.status(404).json({ message: 'Seat not found' });

  if (seat.status === 'booked') {
    return res.status(400).json({ message: 'Seat already booked' });
  }

  if (seat.status === 'blocked') {
    return res.status(400).json({ message: 'Seat is blocked and cannot be booked' });
  }

  seat.status = 'booked';
  seat.bookedBy = req.user.id;

  await room.save();

  res.json({ message: 'Seat booked' });
});

router.post('/:roomId/release/:seatId', async (req, res) => {
  const roomId = req.params.roomId;
  const seatId = Number(req.params.seatId);

  const room = await Room.findById(roomId);
  if (!room) return res.status(404).json({ message: 'Room not found' });

  const seat = room.seats.find(s => s.seatNumber === seatId);
  if (!seat) return res.status(404).json({ message: 'Seat not found' });

  const isAdmin = req.user.role === 'admin';
  const isBookedByMe = seat.bookedBy && seat.bookedBy.toString() === req.user.id;

  if (!isAdmin && !isBookedByMe) {
    return res.status(403).json({ message: 'You can only release seats you booked' });
  }

  seat.status = 'available';
  seat.bookedBy = null;

  await room.save();

  res.json({ message: 'Seat released' });
});

router.post('/:roomId/block/:seatId', requireRole('admin', 'staff'), async (req, res) => {
  const roomId = req.params.roomId;
  const seatId = Number(req.params.seatId);

  const room = await Room.findById(roomId);
  if (!room) return res.status(404).json({ message: 'Room not found' });

  const seat = room.seats.find(s => s.seatNumber === seatId);
  if (!seat) return res.status(404).json({ message: 'Seat not found' });

  seat.status = 'blocked';
  seat.bookedBy = null;

  await room.save();

  res.json({ message: 'Seat blocked' });
});

router.post('/:roomId/unblock/:seatId', requireRole('admin', 'staff'), async (req, res) => {
  const roomId = req.params.roomId;
  const seatId = Number(req.params.seatId);

  const room = await Room.findById(roomId);
  if (!room) return res.status(404).json({ message: 'Room not found' });

  const seat = room.seats.find(s => s.seatNumber === seatId);
  if (!seat) return res.status(404).json({ message: 'Seat not found' });

  if (seat.status === 'blocked') {
    seat.status = 'available';
  }

  await room.save();

  res.json({ message: 'Seat unblocked' });
});

export default router;
