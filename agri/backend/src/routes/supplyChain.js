import express from 'express';
import { auth, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Example protected routes per role
router.get('/farmer', auth, authorizeRoles('farmer', 'admin'), (req, res) => {
  res.json({ message: 'Farmer dashboard data', user: req.user });
});

router.get('/collector', auth, authorizeRoles('collector', 'admin'), (req, res) => {
  res.json({ message: 'Collector dashboard data', user: req.user });
});

router.get('/transporter', auth, authorizeRoles('transporter', 'admin'), (req, res) => {
  res.json({ message: 'Transporter dashboard data', user: req.user });
});

router.get('/retailer', auth, authorizeRoles('retailer', 'admin'), (req, res) => {
  res.json({ message: 'Retailer dashboard data', user: req.user });
});

router.get('/admin', auth, authorizeRoles('admin'), (req, res) => {
  res.json({ message: 'Admin overview data', user: req.user });
});

export default router;
