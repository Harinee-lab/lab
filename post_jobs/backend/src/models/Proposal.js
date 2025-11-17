import mongoose from 'mongoose';

const proposalSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    coverLetter: { type: String, required: true },
    bidAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Proposal = mongoose.model('Proposal', proposalSchema);
