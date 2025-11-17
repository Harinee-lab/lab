import express from 'express';
import { body, validationResult } from 'express-validator';
import Booking from '../models/Booking.js';
import Car from '../models/Car.js';
import { auth, authorize } from '../middleware/auth.js';
import { Roles } from '../utils/roles.js';

const router = express.Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const filter = req.user.role === Roles.ADMIN || req.user.role === Roles.MANAGER ? {} : { user: req.user._id };
    const bookings = await Booking.find(filter).populate('car').populate('user', 'name email role');
    res.json(bookings);
  } catch (e) { next(e); }
});

router.post('/', auth,
  body('carId').isString(),
  body('startDate').isISO8601(),
  body('endDate').isISO8601(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) { res.status(400); throw new Error('Invalid input'); }
      const { carId, startDate, endDate } = req.body;
      const car = await Car.findById(carId);
      if (!car || !car.available) { res.status(400); throw new Error('Car not available'); }
      const s = new Date(startDate); const e = new Date(endDate);
      if (e <= s) { res.status(400); throw new Error('End date must be after start date'); }
      const days = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
      const totalPrice = Math.max(days, 1) * car.dailyRate;
      const booking = await Booking.create({ user: req.user._id, car: car._id, startDate: s, endDate: e, totalPrice, status: 'confirmed' });
      car.available = false; await car.save();
      res.status(201).json(booking);
    } catch (e) { next(e); }
  }
);

router.put('/:id/status', auth, authorize(Roles.ADMIN, Roles.MANAGER, Roles.AGENT), async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!booking) { res.status(404); throw new Error('Booking not found'); }
    res.json(booking);
  } catch (e) { next(e); }
});

export default router;
