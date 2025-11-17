import mongoose from 'mongoose';

const artSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    imageUrl: { type: String },
    startingPrice: { type: Number, required: true },
    artist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const Art = mongoose.model('Art', artSchema);

export default Art;
