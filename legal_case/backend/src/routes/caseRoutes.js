import express from 'express';
import Case from '../models/Case.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Create case (CLIENT, ADMIN)
router.post('/', protect, authorizeRoles('CLIENT', 'ADMIN'), async (req, res) => {
  try {
    const { title, description, assignedLawyer, client } = req.body;

    // If a lawyer creates a case and no assignedLawyer is provided,
    // automatically assign the case to that lawyer.
    let finalAssignedLawyer = assignedLawyer;
    if (!finalAssignedLawyer && req.user.role === 'LAWYER') {
      finalAssignedLawyer = req.user._id;
    }

    // If a client creates a case and no client is provided,
    // automatically link the case to that client.
    let finalClient = client;
    if (!finalClient && req.user.role === 'CLIENT') {
      finalClient = req.user._id;
    }

    const legalCase = await Case.create({
      title,
      description,
      assignedLawyer: finalAssignedLawyer,
      client: finalClient,
      createdBy: req.user._id,
    });
    res.status(201).json(legalCase);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get cases - ADMIN sees all, others see related
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'ADMIN') {
      query = {};
    } else if (req.user.role === 'LAWYER') {
      // Lawyers see cases assigned to them OR cases they created
      query = {
        $or: [{ assignedLawyer: req.user._id }, { createdBy: req.user._id }],
      };
    } else if (req.user.role === 'STAFF') {
      // Staff can view all cases
      query = {};
    } else if (req.user.role === 'CLIENT') {
      // Clients see cases assigned to them OR cases they created
      query = {
        $or: [{ client: req.user._id }, { createdBy: req.user._id }],
      };
    } else {
      query = { createdBy: req.user._id };
    }

    const cases = await Case.find(query)
      .populate('assignedLawyer', 'name email')
      .populate('client', 'name email');

    res.json(cases);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update case status or fields (ADMIN, LAWYER)
router.put('/:id', protect, authorizeRoles('ADMIN', 'LAWYER'), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // ADMIN and STAFF can update any case.
    // LAWYER can only update cases they are assigned to or created.
    let query = { _id: id };
    if (req.user.role === 'LAWYER') {
      query = {
        _id: id,
        $or: [{ assignedLawyer: req.user._id }, { createdBy: req.user._id }],
      };
    }

    const legalCase = await Case.findOneAndUpdate(query, updates, { new: true });
    if (!legalCase) return res.status(404).json({ message: 'Case not found or not permitted' });

    res.json(legalCase);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign lawyer to case (ADMIN only)
router.post('/:id/assign-lawyer', protect, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;
    const { lawyerEmail } = req.body;

    if (!lawyerEmail) {
      return res.status(400).json({ message: 'lawyerEmail is required' });
    }

    // Find lawyer user
    const lawyer = await (await import('../models/User.js')).default.findOne({
      email: lawyerEmail,
      role: 'LAWYER',
    });

    if (!lawyer) {
      return res.status(404).json({ message: 'Lawyer with that email not found' });
    }

    const legalCase = await Case.findByIdAndUpdate(
      id,
      { assignedLawyer: lawyer._id },
      { new: true }
    )
      .populate('assignedLawyer', 'name email')
      .populate('client', 'name email');

    if (!legalCase) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json(legalCase);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete case (ADMIN only)
router.delete('/:id', protect, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;
    const legalCase = await Case.findByIdAndDelete(id);
    if (!legalCase) return res.status(404).json({ message: 'Case not found' });
    res.json({ message: 'Case deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
