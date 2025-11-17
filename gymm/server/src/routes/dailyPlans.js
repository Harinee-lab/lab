import express from 'express';
import DailyPlan from '../models/DailyPlan.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authRequired, requireRole('admin', 'trainer'), async (req, res) => {
  try {
    const { memberId, date, exercises } = req.body;

    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    const plan = await DailyPlan.findOneAndUpdate(
      { member: memberId, date: normalizedDate },
      { member: memberId, date: normalizedDate, exercises, createdBy: req.user.id },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(plan);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to save daily plan' });
  }
});

router.get('/member/:id', authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    if (req.user.role === 'member' && req.user.id !== id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const query = { member: id };
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      query.date = { $gte: d, $lt: next };
    }

    const plans = await DailyPlan.find(query).sort({ date: 1 });
    res.json(plans);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load daily plans' });
  }
});

export default router;
