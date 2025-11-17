import Donation from '../models/Donation.js';
import { donationCreateSchema } from '../validation/donation.validation.js';

export async function createDonation(req, res, next) {
  try {
    const { value, error } = donationCreateSchema.validate(req.body, { abortEarly: false });
    if (error) return res.status(400).json({ message: 'Validation failed', details: error.details });

    const donation = await Donation.create({ ...value, donor: req.user.id });
    res.status(201).json({ donation });
  } catch (err) {
    next(err);
  }
}

export async function listMyDonations(req, res, next) {
  try {
    const donations = await Donation.find({ donor: req.user.id }).sort('-createdAt');
    res.json({ donations });
  } catch (err) {
    next(err);
  }
}

export async function listAllDonations(req, res, next) {
  try {
    const donations = await Donation.find().populate('donor', 'name email role').sort('-createdAt');
    res.json({ donations });
  } catch (err) {
    next(err);
  }
}
