import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = name => ({ type: Schema.Types.ObjectId, ref: name, required: true });
export const Swap = model('Swap', new Schema({
  from: ref('Appointment'), to: ref('Appointment'), requester: ref('User'), receiver: ref('User'),
  status: { type: String, default: 'open' }
}, { timestamps: true }));
