import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import * as c from '../controllers/doctorController.js';

const router = Router();
router.post('/doctors', auth('admin'), c.addDoctor);
router.delete('/doctors/:id', auth('admin'), c.removeDoctor);
router.get('/doctors', auth('patient', 'admin'), c.listDoctors);
router.put('/availability', auth('doctor'), c.setAvailability);
export default router;
