import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';

export const createAppointment = async (req, res) => {
  try {
    const { doctorId, dateTime, reason } = req.body;
    const appointment = await Appointment.create({
      doctor: doctorId,
      patient: req.user._id,
      dateTime,
      reason
    });
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const getMyAppointments = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role === 'patient') {
      // Patient: appointments where they are the patient
      filter.patient = req.user._id;
    } else if (req.user.role === 'doctor') {
      // Doctor: find doctor profile for this user and use its id
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ message: 'Doctor profile not found for this user' });
      }
      filter.doctor = doctor._id;
    }
    const appointments = await Appointment.find(filter)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
      .populate('patient', 'name email');
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const updateAppointment = async (req, res) => {
  try {
    const { dateTime, status } = req.body;

    if (!dateTime && !status) {
      return res.status(400).json({ message: 'Nothing to update' });
    }

    if (status && !['scheduled', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const update = {};
    if (dateTime) update.dateTime = dateTime;
    if (status) update.status = status;

    let query = { _id: req.params.id };

    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ message: 'Doctor profile not found for this user' });
      }
      query.doctor = doctor._id;
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed to update appointments' });
    }

    const appointment = await Appointment.findOneAndUpdate(
      query,
      { $set: update },
      { new: true }
    )
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
      .populate('patient', 'name email');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found or not permitted' });
    }

    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
