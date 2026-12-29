import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = name => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const appt = new Schema({
  patient: ref('User'), doctor: ref('User'), department: String, date: String, time: String, fee: Number,
  status: { type: String, default: 'pending' }, active: { type: Boolean, default: true },
  orderId: String, paymentId: String
}, { timestamps: true });
// one active appointment per doctor slot
appt.index({ doctor: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: { active: true } });
export const Appointment = model('Appointment', appt);
