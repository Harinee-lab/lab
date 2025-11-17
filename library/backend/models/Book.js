import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String },
    status: {
      type: String,
      enum: ['available', 'borrowed'],
      default: 'available',
    },
    borrowedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Book', bookSchema);
