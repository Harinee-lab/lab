import { Router } from 'express';
import { createDonation, listMyDonations, listAllDonations } from '../controllers/donation.controller.js';
import { auth, permit, ROLES } from '../middleware/auth.js';

const router = Router();

router.post('/', auth(true), permit(ROLES.DONOR, ROLES.ORG, ROLES.ADMIN), createDonation);
router.get('/me', auth(true), listMyDonations);
router.get('/', auth(true), permit(ROLES.ADMIN, ROLES.ORG), listAllDonations);

export default router;
