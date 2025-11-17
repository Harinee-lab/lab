import express from 'express';
import Plan from '../models/Plan.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authRequired, async (req, res) => {
  const plans = await Plan.find();
  res.json(plans);
});

router.post('/', authRequired, requireRole('admin'), async (req, res) => {
  try {
    const plan = await Plan.create(req.body);
    res.status(201).json(plan);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create plan' });
  }
});

export default router;
