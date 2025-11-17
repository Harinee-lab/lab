import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import supplyChainRoutes from './routes/supplyChain.js';
import harvestRoutes from './routes/harvest.js';

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.get('/', (_, res) => {
  res.json({ message: 'Agri supply chain API running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/supply', supplyChainRoutes);
app.use('/api/harvest', harvestRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
