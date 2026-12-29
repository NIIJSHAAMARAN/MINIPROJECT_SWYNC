import { User } from '../models/User.js';
import { Appointment } from '../models/Appointment.js';
import { fail, upcoming } from '../utils/helpers.js';
import { createUser } from '../services/userService.js';

export const addDoctor = async (req, res) => {
  const { department, fee } = req.body;
  if (!department?.trim() || !(Number(fee) >= 1)) fail('Department and fee are required');
  await createUser(req.body, { role: 'doctor', department: department.trim(), fee: Number(fee) });
  res.json({ ok: true });
};

export const removeDoctor = async (req, res) => {
  if (await Appointment.exists({ doctor: req.params.id, active: true, date: { $gte: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) } }))
    fail('This doctor still has upcoming appointments');
  await User.deleteOne({ _id: req.params.id, role: 'doctor' });
  res.json({ ok: true });
};

export const listDoctors = async (req, res) => {
  const docs = await User.find({ role: 'doctor' }, 'name department fee availability').lean();
  const taken = await Appointment.find({ active: true }, 'doctor date time').lean();
  const busy = new Set(taken.map(a => `${a.doctor} ${a.date} ${a.time}`));
  for (const d of docs) d.availability = d.availability
    .map(s => ({ date: s.date, times: s.times.filter(t => upcoming(s.date, t) && !busy.has(`${d._id} ${s.date} ${t}`)) }))
    .filter(s => s.times.length);
  res.json(docs);
};

export const setAvailability = async (req, res) => {
  const { date, times } = req.body;
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !times?.every(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) fail('Use times like 09:00, 09:30');
  req.user.availability = [...req.user.availability.filter(s => s.date !== date), { date, times: [...new Set(times)].sort() }];
  await req.user.save();
  res.json({ ok: true });
};
