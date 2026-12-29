import mongoose from 'mongoose';
const { Schema, model } = mongoose;
export const User = model('User', new Schema({
  name: String, email: { type: String, unique: true, lowercase: true }, password: String,
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  department: String, fee: Number,
  availability: [{ _id: false, date: String, times: [String] }]
}));
