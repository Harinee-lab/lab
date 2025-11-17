import mongoose from 'mongoose';

const harvestSchema = new mongoose.Schema(
  {
    cropType: { type: String, required: true },
    quantity: { type: Number, required: true },
    unit: { type: String, enum: ['kg', 'ton', 'quintal'], default: 'kg' },
    harvestDate: { type: Date, required: true },
    location: { type: String, required: true },
    status: {
      type: String,
      enum: ['available', 'in_transit', 'sold'],
      default: 'available'
    },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

export const Harvest = mongoose.model('Harvest', harvestSchema);
