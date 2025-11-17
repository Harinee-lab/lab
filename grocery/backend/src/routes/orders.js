import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { authMiddleware } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// POST /api/orders - create order from cart items (user)
router.post('/', authMiddleware('user'), async (req, res) => {
  try {
    const { items } = req.body; // [{ productId, quantity }]
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: 'Items are required' });
    }

    const productIds = items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });

    const byId = new Map(products.map((p) => [String(p._id), p]));

    const orderItems = [];
    let total = 0;

    for (const item of items) {
      const product = byId.get(String(item.productId));
      if (!product) return res.status(400).json({ message: 'Invalid product in cart' });
      const qty = Number(item.quantity) || 1;
      const price = product.price;
      orderItems.push({ product: product._id, quantity: qty, price });
      total += price * qty;
    }

    // Simple auto-assignment: pick any partner user (first found)
    const partner = await User.findOne({ role: 'partner' });

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      total,
      assignedPartner: partner ? partner._id : undefined,
    });

    res.status(201).json(order);
  } catch (err) {
    console.error('Create order error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/orders/my - list orders for logged-in user
router.get('/my', authMiddleware('user'), async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error('My orders error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/orders - list all orders (admin)
router.get('/', authMiddleware('admin'), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product')
      .populate('assignedPartner', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error('List orders error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/orders/:id/status - update status or assign partner (admin or partner)
router.patch('/:id/status', authMiddleware(['admin', 'partner']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedPartner } = req.body;
    const update = {};

    // Partners can only change status on their own assigned orders, cannot reassign partner
    if (req.user.role === 'partner') {
      if (status) update.status = status;

      const order = await Order.findOneAndUpdate(
        { _id: id, assignedPartner: req.user.id },
        update,
        { new: true }
      )
        .populate('user', 'name email')
        .populate('items.product')
        .populate('assignedPartner', 'name email');

      if (!order) return res.status(404).json({ message: 'Order not found' });
      return res.json(order);
    }

    // Admin can change status and assign partner
    if (status) update.status = status;
    if (assignedPartner) update.assignedPartner = assignedPartner;

    const order = await Order.findByIdAndUpdate(id, update, { new: true })
      .populate('user', 'name email')
      .populate('items.product')
      .populate('assignedPartner', 'name email');

    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    console.error('Update order status error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/orders/partner/assigned - orders assigned to current partner
router.get('/partner/assigned', authMiddleware('partner'), async (req, res) => {
  try {
    const orders = await Order.find({ assignedPartner: req.user.id })
      .populate('user', 'name email')
      .populate('items.product')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error('Partner orders error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
