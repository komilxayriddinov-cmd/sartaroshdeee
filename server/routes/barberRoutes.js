import { Router } from 'express';
import { getAllBarbers, getBarberById, getBarberSlots } from '../controllers/barberController.js';

const router = Router();

router.get('/', getAllBarbers);
router.get('/:id', getBarberById);
router.get('/:id/slots', getBarberSlots);

export default router;
