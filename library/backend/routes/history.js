import express from 'express';
import History from '../models/History.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Members: only their own history
// Admin/Librarian: all history
router.get('/', authMiddleware, async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'member') {
      query.user = req.user.id;
    }

    const records = await History.find(query)
      .populate('user', 'name email role')
      .populate('book', 'title author isbn')
      .sort({ createdAt: -1 });

    return res.json(records);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;
