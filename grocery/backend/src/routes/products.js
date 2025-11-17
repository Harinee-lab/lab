import express from 'express';
import Product from '../models/Product.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// GET /api/products - list all products (any logged-in user)
router.get('/', authMiddleware(['user', 'admin', 'partner']), async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error('List products error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/products - create product (admin or partner)
router.post('/', authMiddleware(['admin', 'partner']), async (req, res) => {
  try {
    const { name, description, price, stock } = req.body;
    if (!name || price == null) {
      return res.status(400).json({ message: 'Name and price are required' });
    }
    const product = await Product.create({
      name,
      description,
      price,
      stock: stock ?? 0,
      createdBy: req.user.id,
    });
    res.status(201).json(product);
  } catch (err) {
    console.error('Create product error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/products/:id - update product (admin or partner)
router.put('/:id', authMiddleware(['admin', 'partner']), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock } = req.body;
    const product = await Product.findByIdAndUpdate(
      id,
      { name, description, price, stock },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error('Update product error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/products/:id - delete product (admin)
router.delete('/:id', authMiddleware('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error('Delete product error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
