import express from 'express';
import Art from '../models/Art.js';
import Auction from '../models/Auction.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

const closeExpiredAuctions = async () => {
  const now = new Date();
  await Auction.updateMany(
    { status: 'open', endTime: { $ne: null, $lte: now } },
    { $set: { status: 'closed' } }
  );
};

router.post('/create', protect, requireRole('artist'), async (req, res) => {
  try {
    const { title, description, imageUrl, startingPrice, endTime } = req.body;

    if (!title || !startingPrice) {
      return res.status(400).json({ message: 'Title and starting price are required' });
    }

    const art = await Art.create({
      title,
      description,
      imageUrl,
      startingPrice,
      artist: req.user._id,
    });

    const auction = await Auction.create({
      art: art._id,
      seller: req.user._id,
      startingPrice,
      currentPrice: startingPrice,
      endTime,
    });

    const populatedAuction = await Auction.findById(auction._id).populate('art').populate('seller', 'name role');

    return res.status(201).json(populatedAuction);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while creating auction' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    await closeExpiredAuctions();
    const auction = await Auction.findById(req.params.id)
      .populate('art')
      .populate('seller', 'name')
      .populate('bids.bidder', 'name');

    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    return res.json(auction);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while fetching auction' });
  }
});

router.get('/my/artist', protect, requireRole('artist'), async (req, res) => {
  try {
    await closeExpiredAuctions();
    const auctions = await Auction.find({ seller: req.user._id })
      .populate('art')
      .populate('bids.bidder', 'name');

    return res.json(auctions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while fetching your auctions' });
  }
});

router.get('/', async (req, res) => {
  try {
    await closeExpiredAuctions();

    const auctions = await Auction.find({ status: 'open' })
      .populate('art')
      .populate('seller', 'name')
      .populate('bids.bidder', 'name');

    return res.json(auctions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while fetching auctions' });
  }
});

router.post('/:id/bid', protect, requireRole('buyer'), async (req, res) => {
  try {
    const { amount } = req.body;
    const { id } = req.params;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Bid amount must be positive' });
    }

    await closeExpiredAuctions();

    const auction = await Auction.findById(id).populate('art').populate('seller', 'name');

    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    if (auction.status !== 'open') {
      return res.status(400).json({ message: 'Auction is closed' });
    }

    if (auction.endTime && auction.endTime <= new Date()) {
      auction.status = 'closed';
      await auction.save();
      return res.status(400).json({ message: 'Auction has ended' });
    }

    if (amount <= auction.currentPrice) {
      return res.status(400).json({ message: 'Bid must be higher than current price' });
    }

    auction.currentPrice = amount;
    auction.bids.push({ bidder: req.user._id, amount });

    await auction.save();

    const updated = await Auction.findById(id)
      .populate('art')
      .populate('seller', 'name')
      .populate('bids.bidder', 'name');

    return res.json(updated);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while placing bid' });
  }
});

router.patch('/:id/close', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const auction = await Auction.findById(id).populate('art').populate('seller', 'name');

    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const isOwner = auction.seller && auction.seller._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not allowed to close this auction' });
    }

    if (auction.status === 'closed') {
      return res.status(400).json({ message: 'Auction is already closed' });
    }

    auction.status = 'closed';
    await auction.save();

    const updated = await Auction.findById(id)
      .populate('art')
      .populate('seller', 'name')
      .populate('bids.bidder', 'name');

    return res.json(updated);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while closing auction' });
  }
});

export default router;
