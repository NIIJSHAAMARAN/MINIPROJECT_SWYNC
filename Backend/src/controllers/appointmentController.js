import crypto from 'crypto';
import { User } from '../models/User.js';
import { Appointment } from '../models/Appointment.js';
import { Quota } from '../models/Quota.js';
import { razorpay } from '../config/razorpay.js';
import { env } from '../config/env.js';
import { fail, upcoming } from '../utils/helpers.js';
import { release } from '../services/bookingService.js';

export const listAppointments = async (req, res) => {
  const { role, id } = req.user;
  res.json(await Appointment.find(role === 'admin' ? { status: 'booked' } : { [role]: id, status: 'booked' })
    .populate('doctor patient', 'name').sort('date time'));
};

export const bookAppointment = async (req, res) => {
  const { doctorId, date, time } = req.body;
  const d = await User.findOne({ _id: doctorId, role: 'doctor' });
  if (!d?.availability.some(s => s.date === date && s.times.includes(time)) || !upcoming(date, time)) fail('Slot not available');
  try {
    await Quota.findOneAndUpdate({ _id: `${req.user.id}:${date}`, n: { $lt: 3 } }, { $inc: { n: 1 } }, { upsert: true });
  } catch (e) { if (e.code === 11000) fail('You can book only 3 appointments per day'); throw e; }
  let a;
  try {
    a = await Appointment.create({ patient: req.user.id, doctor: d.id, department: d.department, date, time, fee: d.fee });
    const order = await razorpay.orders.create({ amount: Math.round(d.fee * 100), currency: 'INR', receipt: a.id });
    a.orderId = order.id;
    await a.save();
    res.json({ id: a.id, orderId: order.id, amount: order.amount, key: env.RAZORPAY_KEY_ID });
  } catch (e) {
    if (a) await release({ _id: a._id });
    else await Quota.updateOne({ _id: `${req.user.id}:${date}` }, { $inc: { n: -1 } });
    if (e.code === 11000) fail('That slot was just taken');
    throw e;
  }
};

export const cancelPending = async (req, res) => {
  await release({ _id: req.params.id, patient: req.user.id });
  res.json({ ok: true });
};

export const verifyPayment = async (req, res) => {
  const { razorpay_order_id: order, razorpay_payment_id: payment, razorpay_signature: sig } = req.body;
  const expected = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update(`${order}|${payment}`).digest('hex');
  if (sig !== expected) fail('Payment verification failed');
  const a = await Appointment.findOneAndUpdate({ orderId: String(order), patient: req.user.id, status: 'pending' },
    { status: 'booked', paymentId: payment });
  if (!a) fail(`Booking expired. Ask the hospital for a refund of payment ${payment}`);
  res.json({ ok: true });
};
