import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import swapRoutes from './routes/swapRoutes.js';

export const app = express();
app.use(cors({ origin: env.CLIENT_URL }), express.json());
app.use('/api', authRoutes, doctorRoutes, appointmentRoutes, swapRoutes);
app.use(errorHandler);
