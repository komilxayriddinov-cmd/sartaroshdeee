import { Router } from 'express';
import { loginAdmin, verifySession } from '../controllers/authController.js';
import { requireAdminAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/login', loginAdmin);
router.get('/verify', requireAdminAuth, verifySession);

export default router;
