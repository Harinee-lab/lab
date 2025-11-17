import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sets: { type: Number },
    reps: { type: Number },
    notes: { type: String },
  },
  { _id: false }
);

const dailyPlanSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    exercises: [exerciseSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

dailyPlanSchema.index({ member: 1, date: 1 }, { unique: true });

export default mongoose.model('DailyPlan', dailyPlanSchema);
