import express from 'express';
import User from '../models/User.js';
import Auction from '../models/Auction.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/users', protect, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.find({}, 'name email role createdAt');
    return res.json(users);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while fetching users' });
  }
});

router.get('/auctions', protect, requireRole('admin'), async (req, res) => {
  try {
    const auctions = await Auction.find({})
      .populate('art')
      .populate('seller', 'name')
      .populate('bids.bidder', 'name');
    return res.json(auctions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while fetching auctions' });
  }
});

export default router;
