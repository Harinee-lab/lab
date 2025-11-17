import { Router } from 'express';
import { getProfile } from '../controllers/user.controller.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/me', auth(true), getProfile);

export default router;
