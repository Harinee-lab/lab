import express from 'express';
import { Account } from '../models/Account.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

const generateAccountNumber = () => {
  return 'AC' + Math.floor(100000000 + Math.random() * 900000000).toString();
};

router.post('/', protect, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const { userId, initialBalance } = req.body;
    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }

    const account = await Account.create({
      user: userId,
      accountNumber: generateAccountNumber(),
      balance: initialBalance || 0,
    });

    res.status(201).json(account);
  } catch (error) {
    console.error('Create account error', error);
    res.status(500).json({ message: 'Failed to create account' });
  }
});

router.get('/', protect, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const accounts = await Account.find().populate('user', 'name email role');
    res.json(accounts);
  } catch (error) {
    console.error('List accounts error', error);
    res.status(500).json({ message: 'Failed to fetch accounts' });
  }
});

router.get('/my', protect, authorizeRoles('customer'), async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.user._id });
    res.json(accounts);
  } catch (error) {
    console.error('My accounts error', error);
    res.status(500).json({ message: 'Failed to fetch your accounts' });
  }
});

export default router;
