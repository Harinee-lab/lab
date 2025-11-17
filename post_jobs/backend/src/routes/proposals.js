import express from 'express';
import { requireRole } from '../middleware/authMiddleware.js';
import { Proposal } from '../models/Proposal.js';

const router = express.Router();

router.get('/job/:jobId', async (req, res) => {
  const jobId = req.params.jobId;
  const jobProposals = await Proposal.find({ jobId }).sort({ createdAt: -1 });
  res.json(jobProposals);
});

router.post('/', requireRole(['freelancer']), async (req, res) => {
  const { jobId, coverLetter, bidAmount } = req.body;
  if (!jobId || !coverLetter || !bidAmount) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  const proposal = await Proposal.create({
    jobId,
    freelancerId: req.user.id,
    coverLetter,
    bidAmount,
  });
  res.status(201).json(proposal);
});

router.get('/my', requireRole(['freelancer']), async (req, res) => {
  const myProposals = await Proposal.find({ freelancerId: req.user.id }).sort({ createdAt: -1 });
  res.json(myProposals);
});

export default router;
