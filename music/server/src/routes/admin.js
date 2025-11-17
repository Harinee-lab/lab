import express from 'express';
import User from '../models/User.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Admin only: list all users (basic info)
router.get('/users', authenticate, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({}, 'name email role createdAt');
    res.json(users);
  } catch (err) {
    console.error('List users error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
