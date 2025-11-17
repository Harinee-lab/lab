import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import { config } from './config.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import { User } from './models/User.js';
import { Product } from './models/Product.js';

async function seed() {
  const admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await User.create({ email: 'admin@local', name: 'Admin', role: 'admin', password: passwordHash });
    console.log('Seeded admin: admin@local / admin123');
  }
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      { name: 'Starter Tee', price: 19.99, image: '', description: 'Soft cotton t-shirt.' },
      { name: 'Hoodie', price: 39.99, image: '', description: 'Cozy hoodie for chilly days.' },
      { name: 'Cap', price: 14.99, image: '', description: 'Adjustable cap with logo.' }
    ]);
    console.log('Seeded sample products');
  }
}

async function start() {
  await mongoose.connect(config.mongoUri, { dbName: undefined });
  console.log('Connected to MongoDB');
  await seed();

  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());
  app.use(morgan('dev'));

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);

  app.listen(config.port, () => {
    console.log(`Backend running on http://localhost:${config.port}`);
  });
}

start().catch((e) => {
  console.error('Fatal:', e);
  process.exit(1);
});
