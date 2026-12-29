import { Appointment } from '../models/Appointment.js';
import { Quota } from '../models/Quota.js';

export async function release(filter) {
  const a = await Appointment.findOneAndUpdate({ ...filter, status: 'pending' }, { status: 'expired', active: false });
  if (a) await Quota.updateOne({ _id: `${a.patient}:${a.date}` }, { $inc: { n: -1 } });
}

export const startExpiryJob = () => setInterval(async () => {
  const old = await Appointment.find({ status: 'pending', createdAt: { $lt: new Date(Date.now() - 15 * 60000) } });
  for (const a of old) await release({ _id: a._id });
}, 60000);
