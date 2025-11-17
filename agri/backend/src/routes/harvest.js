import express from 'express';
import { auth, authorizeRoles } from '../middleware/auth.js';
import { Harvest } from '../models/Harvest.js';

const router = express.Router();

// Farmer creates a harvest
router.post('/', auth, authorizeRoles('farmer'), async (req, res) => {
  try {
    const { cropType, quantity, unit, harvestDate, location } = req.body;
    if (!cropType || !quantity || !harvestDate || !location) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const harvest = await Harvest.create({
      cropType,
      quantity,
      unit: unit || 'kg',
      harvestDate,
      location,
      farmer: req.user._id
    });

    res.status(201).json(harvest);
  } catch (err) {
    console.error('Create harvest error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Farmer: list own harvests
router.get('/my', auth, authorizeRoles('farmer'), async (req, res) => {
  try {
    const items = await Harvest.find({ farmer: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error('List my harvests error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Other roles: view all harvests
router.get(
  '/',
  auth,
  authorizeRoles('collector', 'transporter', 'retailer', 'admin'),
  async (req, res) => {
    try {
      const items = await Harvest.find()
        .populate('farmer', 'name email')
        .sort({ createdAt: -1 });
      res.json(items);
    } catch (err) {
      console.error('List all harvests error', err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Role-based status update
router.patch(
  '/:id/status',
  auth,
  authorizeRoles('collector', 'transporter', 'retailer', 'admin'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const harvest = await Harvest.findById(id);
      if (!harvest) {
        return res.status(404).json({ message: 'Harvest not found' });
      }

      const role = req.user.role;
      const current = harvest.status;

      // Define allowed transitions per role
      const allowed = {
        collector: {
          from: ['available'],
          to: 'in_transit'
        },
        transporter: {
          from: ['in_transit'],
          to: 'available' // represents delivered back to pool / destination
        },
        retailer: {
          from: ['available'],
          to: 'sold'
        },
        admin: {
          from: ['available', 'in_transit', 'sold'],
          toAny: true
        }
      };

      const rules = allowed[role];
      if (!rules) {
        return res.status(403).json({ message: 'Role not allowed to update status' });
      }

      if (role === 'admin') {
        if (!['available', 'in_transit', 'sold'].includes(status)) {
          return res.status(400).json({ message: 'Invalid target status' });
        }
      } else {
        if (!rules.from.includes(current) || status !== rules.to) {
          return res
            .status(400)
            .json({ message: `Invalid transition for role ${role} from ${current} to ${status}` });
        }
      }

      harvest.status = status;
      await harvest.save();

      const populated = await harvest.populate('farmer', 'name email');
      res.json(populated);
    } catch (err) {
      console.error('Update harvest status error', err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

export default router;
