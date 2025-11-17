import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema(
  {
    seatNumber: { type: Number, required: true },
    status: { type: String, enum: ['available', 'booked', 'blocked'], default: 'available' },
    bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    capacity: { type: Number, required: true },
    seats: [seatSchema]
  },
  { timestamps: true }
);

export const Room = mongoose.model('Room', roomSchema);
