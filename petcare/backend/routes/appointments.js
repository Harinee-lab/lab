import express from 'express';
import Appointment from '../models/Appointment.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// List appointments
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }
    // staff/admin see all
    const appointments = await Appointment.find(query)
      .populate('customer', 'name email')
      .populate('pet', 'name')
      .populate('service', 'name');
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch appointments' });
  }
});

// Customer: create appointment for own pet
router.post('/', protect, authorizeRoles('customer'), async (req, res) => {
  try {
    const { pet, service, date, notes } = req.body;
    const appointment = await Appointment.create({
      customer: req.user._id,
      pet,
      service,
      date,
      notes
    });
    res.status(201).json(appointment);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create appointment' });
  }
});

// Staff/Admin: update status
router.patch('/:id/status', protect, authorizeRoles('staff', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appointment);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update status' });
  }
});

export default router;
