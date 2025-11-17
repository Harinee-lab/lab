import express from 'express';
import { body, validationResult } from 'express-validator';
import Car from '../models/Car.js';
import { auth, authorize } from '../middleware/auth.js';
import { Roles } from '../utils/roles.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const cars = await Car.find();
    res.json(cars);
  } catch (e) { next(e); }
});

router.post('/', auth, authorize(Roles.ADMIN, Roles.MANAGER),
  body('make').notEmpty(),
  body('model').notEmpty(),
  body('year').isInt({ min: 1990 }),
  body('registrationNumber').notEmpty(),
  body('dailyRate').isFloat({ min: 0 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) { res.status(400); throw new Error('Invalid input'); }
      const car = await Car.create(req.body);
      res.status(201).json(car);
    } catch (e) { next(e); }
  }
);

router.put('/:id', auth, authorize(Roles.ADMIN, Roles.MANAGER), async (req, res, next) => {
  try {
    const car = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!car) { res.status(404); throw new Error('Car not found'); }
    res.json(car);
  } catch (e) { next(e); }
});

router.delete('/:id', auth, authorize(Roles.ADMIN, Roles.MANAGER), async (req, res, next) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) { res.status(404); throw new Error('Car not found'); }
    res.json({ message: 'Car deleted' });
  } catch (e) { next(e); }
});

export default router;
