import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  experienceYears: { type: Number, default: 0 }
}, { timestamps: true });

export const Doctor = mongoose.model('Doctor', doctorSchema);
