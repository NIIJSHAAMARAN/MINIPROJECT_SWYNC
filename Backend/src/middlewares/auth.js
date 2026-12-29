import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { fail } from '../utils/helpers.js';

export const auth = (...roles) => async (req, res, next) => {
  try {
    const { id } = jwt.verify(req.headers.authorization?.split(' ')[1], env.JWT_SECRET);
    req.user = await User.findById(id);
  } catch { fail('Please sign in', 401); }
  if (!req.user || !roles.includes(req.user.role)) fail('Not allowed', 403);
  next();
};
