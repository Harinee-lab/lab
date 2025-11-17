import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema(
  {
    bidder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

const auctionSchema = new mongoose.Schema(
  {
    art: { type: mongoose.Schema.Types.ObjectId, ref: 'Art', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    startingPrice: { type: Number, required: true },
    currentPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
    bids: [bidSchema],
    endTime: { type: Date },
  },
  { timestamps: true }
);

const Auction = mongoose.model('Auction', auctionSchema);

export default Auction;
