import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    seatNumber: { type: Number, required: true },
    action: { type: String, enum: ['book', 'release'], required: true },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: false }
);

export const Booking = mongoose.model('Booking', bookingSchema);
