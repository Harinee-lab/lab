import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Membership from '../models/Membership.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authRequired, requireRole('admin', 'receptionist', 'trainer'), async (req, res) => {
  const members = await User.find({ role: 'member' }).select('-passwordHash');
  res.json(members);
});

router.post('/', authRequired, requireRole('admin', 'receptionist'), async (req, res) => {
  try {
    const { name, email, password, planId, startDate, endDate } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    const passwordHash = await bcrypt.hash(password || 'member123', 10);

    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'member',
    });

    if (planId && startDate && endDate) {
      await Membership.create({
        member: user._id,
        plan: planId,
        startDate,
        endDate,
      });
    }

    res.status(201).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create member' });
  }
});

router.get('/:id/memberships', authRequired, async (req, res) => {
  const { id } = req.params;

  if (req.user.role === 'member' && req.user.id !== id) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const memberships = await Membership.find({ member: id }).populate('plan');
  res.json(memberships);
});

export default router;
