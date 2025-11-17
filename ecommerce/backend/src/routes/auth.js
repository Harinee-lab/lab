import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { config } from '../config.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), email: user.email, role: user.role }, config.jwtSecret, { expiresIn: '2h' });
}

router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: 'User already exists' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, name: name || '', password: passwordHash, role: 'user' });
    const token = signToken(user);
    res.json({ token, user: { id: user._id.toString(), email: user.email, name: user.name, role: user.role } });
  } catch (e) {
    res.status(500).json({ message: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password || '', user.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken(user);
    res.json({ token, user: { id: user._id.toString(), email: user.email, name: user.name, role: user.role } });
  } catch (e) {
    res.status(500).json({ message: 'Login failed' });
  }
});

router.get('/me', auth(), async (req, res) => {
  const user = await User.findById(req.user.id).select('email name role');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ id: user._id.toString(), email: user.email, name: user.name, role: user.role });
});

export default router;
