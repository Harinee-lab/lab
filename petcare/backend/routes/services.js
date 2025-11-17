import express from 'express';
import Service from '../models/Service.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Public/authorized: list active services
router.get('/', protect, async (req, res) => {
  try {
    const services = await Service.find({ isActive: true });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch services' });
  }
});

// Admin: create service
router.post('/', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const { name, description, price, durationMinutes } = req.body;
    const service = await Service.create({ name, description, price, durationMinutes });
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create service' });
  }
});

// Admin: update service
router.put('/:id', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json(service);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update service' });
  }
});

// Admin: delete service
router.delete('/:id', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to delete service' });
  }
});

export default router;
