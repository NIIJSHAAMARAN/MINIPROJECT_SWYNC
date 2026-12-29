import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { fail } from '../utils/helpers.js';

export const session = u => ({ token: jwt.sign({ id: u.id }, env.JWT_SECRET, { expiresIn: '1d' }), name: u.name, role: u.role });
export async function createUser({ name, email, password }, extra) {
  if (!name || !email || !(password?.length >= 8)) fail('Name, email and an 8+ character password are required');
  return User.create({ name, email, password: await bcrypt.hash(password, 10), ...extra });
}
