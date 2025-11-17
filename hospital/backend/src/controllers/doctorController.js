import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';

export const createDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization, experienceYears } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Doctor user already exists' });

    const user = await User.create({ name, email, password, role: 'doctor' });
    const doctor = await Doctor.create({
      user: user._id,
      specialization,
      experienceYears
    });

    res.status(201).json({ doctor, user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().populate('user', 'name email');
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
