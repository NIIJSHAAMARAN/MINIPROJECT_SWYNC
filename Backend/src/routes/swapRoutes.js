import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import * as c from '../controllers/swapController.js';

const router = Router();
router.get('/appointments/:id/swappable', auth('patient'), c.swappable);
router.post('/appointments/:id/swap', auth('patient'), c.requestSwap);
router.get('/swaps', auth('patient'), c.listSwaps);
router.post('/swaps/:id/:action', auth('patient'), c.respondSwap);
export default router;
