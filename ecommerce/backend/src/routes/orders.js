import express from 'express';
import { auth } from '../middleware/auth.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

const router = express.Router();

router.post('/checkout', auth(), async (req, res) => {
  const { items } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Cart is empty' });

  // Build product map
  const ids = items.map(i => i.productId).filter(Boolean);
  const products = await Product.find({ _id: { $in: ids } });
  const map = new Map(products.map(p => [p._id.toString(), p]));

  let total = 0;
  const lineItems = [];
  for (const it of items) {
    const p = map.get(String(it.productId));
    const qty = Number(it.quantity) || 1;
    if (!p) continue;
    const lineTotal = p.price * qty;
    total += lineTotal;
    lineItems.push({ productId: p._id, name: p.name, price: p.price, quantity: qty, lineTotal: Number(lineTotal.toFixed(2)) });
  }
  if (lineItems.length === 0) return res.status(400).json({ message: 'Invalid items' });

  const order = await Order.create({ userId: req.user.id, items: lineItems, total: Number(total.toFixed(2)), status: 'paid' });
  res.status(201).json(order);
});

router.get('/', auth(), async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { userId: req.user.id };
  const orders = await Order.find(query).sort({ createdAt: -1 });
  res.json(orders);
});

export default router;
