import express from 'express';
import { createDoctor, getDoctors } from '../controllers/doctorController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorizeRoles('admin'), createDoctor);
router.get('/', protect, getDoctors);

export default router;
