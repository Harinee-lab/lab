import express from 'express';
import Item from '../models/Item.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const query =
      req.user.role === 'admin' || req.user.role === 'viewer'
        ? {}
        : { userId: req.user.id };
    const items = await Item.find(query).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    if (req.user.role === 'viewer') {
      return res.status(403).json({ message: 'Not allowed to modify inventory' });
    }
    const { name, sku, quantity, minQuantity } = req.body;

    if (!name || !sku) {
      return res.status(400).json({ message: 'Name and SKU are required' });
    }

    const existing = await Item.findOne({ sku, userId: req.user.id });
    if (existing) {
      return res.status(400).json({ message: 'SKU already exists' });
    }

    const item = await Item.create({
      name,
      sku,
      quantity: quantity ?? 0,
      minQuantity: minQuantity ?? 0,
      userId: req.user.id,
    });

    return res.status(201).json(item);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (req.user.role === 'viewer') {
      return res.status(403).json({ message: 'Not allowed to modify inventory' });
    }
    const { id } = req.params;
    const { name, sku, quantity, minQuantity } = req.body;

    const match = req.user.role === 'admin' ? { _id: id } : { _id: id, userId: req.user.id };

    const item = await Item.findOneAndUpdate(
      match,
      { name, sku, quantity, minQuantity },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    return res.json(item);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role === 'viewer') {
      return res.status(403).json({ message: 'Not allowed to modify inventory' });
    }
    const { id } = req.params;

    const match = req.user.role === 'admin' ? { _id: id } : { _id: id, userId: req.user.id };

    const deleted = await Item.findOneAndDelete(match);

    if (!deleted) {
      return res.status(404).json({ message: 'Item not found' });
    }

    return res.json({ message: 'Item deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;
