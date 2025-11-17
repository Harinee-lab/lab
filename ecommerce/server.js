import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDB, saveDB } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '2h' });
}

function auth(optional = false) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      if (optional) return next();
      return res.status(401).json({ message: 'Missing token' });
    }
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = payload;
      next();
    } catch (e) {
      if (optional) return next();
      return res.status(401).json({ message: 'Invalid token' });
    }
  };
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

async function ensureAdminSeed() {
  const db = await getDB();
  const hasAdmin = db.users.some(u => u.role === 'admin');
  if (!hasAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    db.users.push({ id: uuidv4(), email: 'admin@local', name: 'Admin', role: 'admin', password: passwordHash });
    await saveDB(db);
    console.log('Seeded default admin user: admin@local / admin123');
  }
}

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  const db = await getDB();
  const exists = db.users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
  if (exists) return res.status(409).json({ message: 'User already exists' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), email, name: name || '', role: 'user', password: passwordHash };
  db.users.push(user);
  await saveDB(db);
  const token = signToken(user);
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const db = await getDB();
  const user = db.users.find(u => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password || '', user.password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const token = signToken(user);
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

app.get('/api/auth/me', auth(), async (req, res) => {
  const db = await getDB();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

// Products
app.get('/api/products', async (req, res) => {
  const db = await getDB();
  res.json(db.products);
});

app.post('/api/products', auth(), requireRole('admin'), async (req, res) => {
  const { name, price, image, description } = req.body || {};
  if (!name || price == null) return res.status(400).json({ message: 'Name and price required' });
  const db = await getDB();
  const product = { id: uuidv4(), name, price: Number(price), image: image || '', description: description || '' };
  db.products.push(product);
  await saveDB(db);
  res.status(201).json(product);
});

app.put('/api/products/:id', auth(), requireRole('admin'), async (req, res) => {
  const id = req.params.id;
  const db = await getDB();
  const idx = db.products.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  db.products[idx] = { ...db.products[idx], ...req.body, id };
  await saveDB(db);
  res.json(db.products[idx]);
});

app.delete('/api/products/:id', auth(), requireRole('admin'), async (req, res) => {
  const id = req.params.id;
  const db = await getDB();
  const idx = db.products.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  const [removed] = db.products.splice(idx, 1);
  await saveDB(db);
  res.json(removed);
});

// Orders / Checkout
app.post('/api/checkout', auth(), async (req, res) => {
  const { items } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Cart is empty' });
  const db = await getDB();
  const productsMap = Object.fromEntries(db.products.map(p => [p.id, p]));
  let total = 0;
  const lineItems = items.map(it => {
    const p = productsMap[it.productId];
    const qty = Number(it.quantity) || 1;
    if (!p) return null;
    const lineTotal = p.price * qty;
    total += lineTotal;
    return { productId: p.id, name: p.name, price: p.price, quantity: qty, lineTotal: Number(lineTotal.toFixed(2)) };
  }).filter(Boolean);
  if (lineItems.length === 0) return res.status(400).json({ message: 'Invalid items' });
  const order = { id: uuidv4(), userId: req.user.id, createdAt: new Date().toISOString(), items: lineItems, total: Number(total.toFixed(2)), status: 'paid' };
  db.orders.push(order);
  await saveDB(db);
  res.status(201).json(order);
});

app.get('/api/orders', auth(), async (req, res) => {
  const db = await getDB();
  const orders = req.user.role === 'admin' ? db.orders : db.orders.filter(o => o.userId === req.user.id);
  res.json(orders);
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, async () => {
  await ensureAdminSeed();
  console.log(`Server running on http://localhost:${PORT}`);
});
