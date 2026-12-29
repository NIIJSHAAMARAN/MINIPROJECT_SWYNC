import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import * as c from '../controllers/appointmentController.js';

const router = Router();
router.get('/appointments', auth('patient', 'doctor', 'admin'), c.listAppointments);
router.post('/appointments', auth('patient'), c.bookAppointment);
router.delete('/appointments/:id/pending', auth('patient'), c.cancelPending);
router.post('/verify', auth('patient'), c.verifyPayment);
export default router;
