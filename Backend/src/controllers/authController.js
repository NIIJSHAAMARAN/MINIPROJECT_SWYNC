import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { fail } from '../utils/helpers.js';
import { createUser, session } from '../services/userService.js';

export const register = async (req, res) => res.json(session(await createUser(req.body, { role: 'patient' })));

export const login = async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!u || !(await bcrypt.compare(String(req.body.password), u.password))) fail('Wrong email or password', 401);
  res.json(session(u));
};
