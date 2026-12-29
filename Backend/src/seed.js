import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from './config/env.js';
import { User } from './models/User.js';
await mongoose.connect(process.env.MONGO_URI);
const email = process.env.ADMIN_EMAIL.toLowerCase();
await User.updateOne({ email }, { name: 'Hospital admin', email, role: 'admin',
  password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10) }, { upsert: true });
console.log('Admin ready:', email);
await mongoose.disconnect();
