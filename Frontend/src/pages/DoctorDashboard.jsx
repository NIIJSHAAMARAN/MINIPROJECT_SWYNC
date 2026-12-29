import { api } from '../api/client';
import useData from '../hooks/useData';
import { run, values } from '../utils/helpers';

export default function Doctor() {
  const [appts] = useData('/appointments');
  return <>
    <h2>Add available times</h2>
    <form className="grid gap-2" onSubmit={e => { const v = values(e); run(async () => {
      await api('/availability', 'PUT', { date: v.date, times: v.times.split(',').map(t => t.trim()) });
      alert('Availability saved');
    }); }}>
      <input name="date" type="date" required />
      <input name="times" placeholder="09:00, 09:30, 10:00" required />
      <button>Save availability</button>
    </form>
    <h2>Booked patients</h2>
    {appts.map(a => <div key={a._id} className="row">{a.date} at {a.time}: {a.patient?.name}</div>)}
  </>;
}
