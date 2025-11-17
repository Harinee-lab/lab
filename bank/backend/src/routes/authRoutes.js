import express from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'changeme', {
    expiresIn: '7d',
  });
};

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const requestedRole = role || 'customer';

    if (requestedRole === 'admin') {
      const existingAdmins = await User.countDocuments({ role: 'admin' });

      if (existingAdmins > 0) {
        const authHeader = req.headers.authorization || '';
        let token;
        if (authHeader.startsWith('Bearer ')) {
          token = authHeader.split(' ')[1];
        }

        if (!token) {
          return res.status(403).json({ message: 'Only admins can create admin users' });
        }

        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET || 'changeme');
          const creator = await User.findById(decoded.id);
          if (!creator || creator.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can create admin users' });
          }
        } catch (err) {
          return res.status(403).json({ message: 'Only admins can create admin users' });
        }
      }
      // if existingAdmins === 0, allow first admin creation without token
    }

    const user = await User.create({ name, email, password, role: requestedRole });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    console.error('Register error', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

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

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    console.error('Login error', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

router.get('/users', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('List users error', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

export default router;
