import { api } from '../api/client';
import useData from '../hooks/useData';
import { run, values, slot } from '../utils/helpers';

export default function Admin() {
  const [doctors, load] = useData('/doctors');
  const [appts] = useData('/appointments');
  return <>
    <h2>Add a doctor</h2>
    <form className="grid gap-2" onSubmit={e => { const v = values(e), f = e.target;
      run(async () => { await api('/doctors', 'POST', v); f.reset(); }, load); }}>
      <input name="name" placeholder="Name" required />
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Temporary password (8+ characters)" minLength="8" required />
      <input name="department" placeholder="Department" required />
      <input name="fee" type="number" min="1" placeholder="Consultation fee (₹)" required />
      <button>Add doctor</button>
    </form>
    <h2>Doctors</h2>
    {doctors.map(d => <div key={d._id} className="row">Dr. {d.name}, {d.department}
      <button onClick={() => confirm('Remove this doctor?') && run(() => api(`/doctors/${d._id}`, 'DELETE'), load)}>Remove</button></div>)}
    <h2>All appointments</h2>
    {appts.map(a => <div key={a._id} className="row">{slot(a)}: {a.patient?.name}</div>)}
  </>;
}
