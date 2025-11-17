import express from 'express';
import { requireRole } from '../middleware/authMiddleware.js';
import { Job } from '../models/Job.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 });
  res.json(jobs);
});

router.post('/', requireRole(['client']), async (req, res) => {
  const { title, description, budget } = req.body;
  if (!title || !description || !budget) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  const job = await Job.create({
    title,
    description,
    budget,
    clientId: req.user.id,
  });
  res.status(201).json(job);
});

router.get('/my', requireRole(['client']), async (req, res) => {
  const myJobs = await Job.find({ clientId: req.user.id }).sort({ createdAt: -1 });
  res.json(myJobs);
});

export default router;
