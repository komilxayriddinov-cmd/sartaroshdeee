import { Router } from 'express';
import { getAllServices, getPublicShopData } from '../controllers/serviceController.js';

const router = Router();

router.get('/', getAllServices);
router.get('/shop', getPublicShopData);

export default router;
