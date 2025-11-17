import mongoose from 'mongoose';

const carSchema = new mongoose.Schema({
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true, min: 1990 },
  registrationNumber: { type: String, required: true, unique: true, uppercase: true },
  dailyRate: { type: Number, required: true, min: 0 },
  available: { type: Boolean, default: true },
}, { timestamps: true });

carSchema.index({ make: 1, model: 1, year: -1 });

const Car = mongoose.model('Car', carSchema);
export default Car;
