import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import * as c from '../controllers/authController.js';

const router = Router();
router.post('/register', c.register);
router.post('/login', c.login);
export default router;
