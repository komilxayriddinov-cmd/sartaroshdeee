import { Router } from 'express';
import { requireAdminAuth } from '../middleware/authMiddleware.js';
import {
  getDashboardOverview,
  getAdminAppointments,
  updateAppointmentStatus,
  getCustomers,
  createBarber,
  updateBarber,
  deleteBarber,
  createService,
  updateService,
  deleteService,
  updateSettings,
  testTelegram,
  clearDemoBookings,
} from '../controllers/adminController.js';

const router = Router();

router.use(requireAdminAuth);

router.get('/dashboard', getDashboardOverview);
router.get('/appointments', getAdminAppointments);
router.patch('/appointments/:id/status', updateAppointmentStatus);
router.get('/customers', getCustomers);

router.post('/barbers', createBarber);
router.put('/barbers/:id', updateBarber);
router.delete('/barbers/:id', deleteBarber);

router.post('/services', createService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);

router.put('/settings', updateSettings);
router.post('/telegram/test', testTelegram);
router.delete('/demo-bookings', clearDemoBookings);

export default router;
