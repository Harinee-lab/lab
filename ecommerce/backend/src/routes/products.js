import express from 'express';
import { Product } from '../models/Product.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

router.post('/', auth(), requireRole('admin'), async (req, res) => {
  const { name, price, image, description } = req.body || {};
  if (!name || price == null) return res.status(400).json({ message: 'Name and price required' });
  const product = await Product.create({ name, price: Number(price), image: image || '', description: description || '' });
  res.status(201).json(product);
});

router.put('/:id', auth(), requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const product = await Product.findByIdAndUpdate(id, req.body, { new: true });
  if (!product) return res.status(404).json({ message: 'Not found' });
  res.json(product);
});

router.delete('/:id', auth(), requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const product = await Product.findByIdAndDelete(id);
  if (!product) return res.status(404).json({ message: 'Not found' });
  res.json(product);
});

export default router;
