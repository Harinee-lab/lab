import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'INR' },
    message: { type: String, maxlength: 500 },
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    organization: { type: String, required: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' }
  },
  { timestamps: true }
);

export default mongoose.model('Donation', donationSchema);
