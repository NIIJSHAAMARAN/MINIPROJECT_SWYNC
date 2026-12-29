import { useState } from 'react';
import { api } from '../api/client';
import useData from '../hooks/useData';
import { run, slot } from '../utils/helpers';

export default function Patient() {
  const [doctors, loadDoctors] = useData('/doctors');
  const [appts, loadAppts] = useData('/appointments');
  const [swaps, loadSwaps] = useData('/swaps');
  const [dept, setDept] = useState('');
  const [options, setOptions] = useState(null);
  const refresh = () => { loadDoctors(); loadAppts(); loadSwaps(); setOptions(null); };

  const book = (d, date, time) => run(async () => {
    const o = await api('/appointments', 'POST', { doctorId: d._id, date, time });
    new window.Razorpay({
      key: o.key, order_id: o.orderId, amount: o.amount, currency: 'INR', name: 'SWYNC', timeout: 600,
      handler: r => run(() => api('/verify', 'POST', r), refresh),
      modal: { ondismiss: () => run(() => api(`/appointments/${o.id}/pending`, 'DELETE'), refresh) }
    }).open();
  }, loadDoctors);

  return <>
    <h2>My appointments</h2>
    {!appts.length && <p>No appointments yet. Book one below.</p>}
    {appts.map(a => <div key={a._id} className="row">
      <span>{slot(a)} ({a.department})</span>
      <button onClick={() => run(async () => setOptions({ id: a._id, list: await api(`/appointments/${a._id}/swappable`) }))}>Find swap</button>
      {options?.id === a._id && <div className="flex w-full flex-wrap gap-2">
        {!options.list.length && 'No swappable slots on this day.'}
        {options.list.map(t => <button key={t._id} onClick={() => run(async () => {
          await api(`/appointments/${a._id}/swap`, 'POST', { targetId: t._id });
          alert('Swap request sent');
        }, refresh)}>Ask for {t.time}, Dr. {t.doctor.name}</button>)}
      </div>}
    </div>)}

    <h2>Swap requests</h2>
    <button onClick={refresh}>Refresh</button>
    {swaps.map(s => <div key={s.id} className="row mt-2">
      <span>{s.incoming ? `Someone offers ${slot(s.from)} for your ${slot(s.to)}` : `Waiting: your ${slot(s.from)} for ${slot(s.to)}`}</span>
      <span className="flex gap-2">
        {s.incoming && <button onClick={() => run(() => api(`/swaps/${s.id}/accept`, 'POST'), refresh)}>Accept swap</button>}
        <button onClick={() => run(() => api(`/swaps/${s.id}/decline`, 'POST'), refresh)}>{s.incoming ? 'Decline' : 'Cancel request'}</button>
      </span>
    </div>)}

    <h2>Book an appointment</h2>
    <select value={dept} onChange={e => setDept(e.target.value)}>
      <option value="">All departments</option>
      {[...new Set(doctors.map(d => d.department))].map(d => <option key={d}>{d}</option>)}
    </select>
    {doctors.filter(d => !dept || d.department === dept).map(d => <div key={d._id} className="row mt-2">
      <b>Dr. {d.name}, {d.department}, ₹{d.fee}</b>
      {d.availability.map(s => <div key={s.date} className="flex w-full flex-wrap items-center gap-2">
        {s.date}{s.times.map(t => <button key={t} onClick={() => book(d, s.date, t)}>{t}</button>)}
      </div>)}
    </div>)}
  </>;
}
