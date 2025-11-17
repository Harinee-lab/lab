import express from 'express';
import { auth, authorize } from '../middleware/auth.js';
import { Roles } from '../utils/roles.js';
import User from '../models/User.js';

const router = express.Router();

router.use(auth, authorize(Roles.ADMIN));

router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (e) { next(e); }
});

router.put('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
    if (!user) { res.status(404); throw new Error('User not found'); }
    res.json(user);
  } catch (e) { next(e); }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) { res.status(404); throw new Error('User not found'); }
    res.json({ message: 'User deleted' });
  } catch (e) { next(e); }
});

export default router;
