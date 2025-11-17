import express from 'express';
import CheckIn from '../models/CheckIn.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authRequired, requireRole('receptionist', 'admin'), async (req, res) => {
  try {
    const { memberId } = req.body;
    const checkin = await CheckIn.create({ member: memberId });
    res.status(201).json(checkin);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to record check-in' });
  }
});

router.get('/member/:id', authRequired, async (req, res) => {
  const { id } = req.params;
  if (req.user.role === 'member' && req.user.id !== id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const logs = await CheckIn.find({ member: id }).sort({ timestamp: -1 });
  res.json(logs);
});

export default router;
