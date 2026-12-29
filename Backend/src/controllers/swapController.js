import mongoose from 'mongoose';
import { Appointment } from '../models/Appointment.js';
import { Swap } from '../models/Swap.js';
import { fail, upcoming } from '../utils/helpers.js';

const match = a => ({ date: a.date, department: a.department, fee: a.fee, status: 'booked', patient: { $ne: a.patient } });
async function mine(req) {
  const a = await Appointment.findOne({ _id: req.params.id, patient: req.user.id, status: 'booked' });
  if (!a || !upcoming(a.date, a.time)) fail('Appointment cannot be swapped');
  return a;
}

export const swappable = async (req, res) => {
  const list = await Appointment.find(match(await mine(req)), 'time date doctor').populate('doctor', 'name').sort('time');
  res.json(list.filter(a => upcoming(a.date, a.time))); // other patients stay anonymous
};

export const requestSwap = async (req, res) => {
  const from = await mine(req);
  const to = await Appointment.findOne({ ...match(from), _id: req.body.targetId });
  if (!to || !upcoming(to.date, to.time)) fail('That slot is no longer available');
  if (await Swap.exists({ from: from.id, status: 'open' })) fail('You already have an open request for this appointment');
  await Swap.create({ from: from.id, to: to.id, requester: req.user.id, receiver: to.patient });
  res.json({ ok: true });
};

export const listSwaps = async (req, res) => {
  const list = await Swap.find({ status: 'open', $or: [{ requester: req.user.id }, { receiver: req.user.id }] })
    .populate({ path: 'from to', select: 'date time doctor', populate: { path: 'doctor', select: 'name' } });
  res.json(list.map(s => ({ id: s.id, incoming: String(s.receiver) === req.user.id, from: s.from, to: s.to })));
};

export const respondSwap = async (req, res) => {
  const { id, action } = req.params;
  if (!['accept', 'decline'].includes(action)) fail('Unknown action');
  await mongoose.connection.transaction(async session => {
    const s = await Swap.findOne({ _id: id, status: 'open' }).session(session);
    const me = req.user.id;
    if (!s || !(String(s.receiver) === me || (action === 'decline' && String(s.requester) === me))) fail('Request not found', 404);
    if (action === 'accept') {
      const a = await Appointment.findOne({ _id: s.from, patient: s.requester, status: 'booked' }).session(session);
      const b = await Appointment.findOne({ _id: s.to, patient: s.receiver, status: 'booked' }).session(session);
      if (!a || !b || !upcoming(a.date, a.time) || !upcoming(b.date, b.time)) fail('These slots can no longer be swapped');
      // patients trade places; payment IDs travel with the patient for refunds
      [a.patient, b.patient] = [b.patient, a.patient];
      [a.paymentId, b.paymentId] = [b.paymentId, a.paymentId];
      [a.orderId, b.orderId] = [b.orderId, a.orderId];
      await a.save(); await b.save();
      const ids = [a._id, b._id];
      await Swap.updateMany({ _id: { $ne: s._id }, status: 'open', $or: [{ from: ids }, { to: ids }] }, { status: 'cancelled' }, { session });
    }
    s.status = action === 'accept' ? 'accepted' : 'declined';
    await s.save();
  });
  res.json({ ok: true });
};
