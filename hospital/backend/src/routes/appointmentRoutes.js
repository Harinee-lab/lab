import express from 'express';
import { createAppointment, getMyAppointments, updateAppointment } from '../controllers/appointmentController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createAppointment);
router.get('/me', protect, getMyAppointments);
router.patch('/:id', protect, authorizeRoles('doctor', 'admin'), updateAppointment);

export default router;
