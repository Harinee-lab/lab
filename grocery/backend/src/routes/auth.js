import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: role && ['user', 'admin', 'partner'].includes(role) ? role : 'user',
    });

    return res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error('Register error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware(), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Me error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Example role-protected routes
router.get('/admin/dashboard', authMiddleware('admin'), (req, res) => {
  res.json({ message: 'Admin dashboard data' });
});

router.get('/partner/dashboard', authMiddleware('partner'), (req, res) => {
  res.json({ message: 'Partner dashboard data' });
});

router.get('/user/dashboard', authMiddleware('user'), (req, res) => {
  res.json({ message: 'User dashboard data' });
});

// GET /api/auth/partners - list all partner users (admin only)
router.get('/partners', authMiddleware('admin'), async (req, res) => {
  try {
    const partners = await User.find({ role: 'partner' }).select('-password');
    res.json(partners);
  } catch (err) {
    console.error('List partners error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
