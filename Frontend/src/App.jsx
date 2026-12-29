import { useState } from 'react';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';

const views = { patient: PatientDashboard, doctor: DoctorDashboard, admin: AdminDashboard };

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('swync')));
  const save = u => {
    u ? sessionStorage.setItem('swync', JSON.stringify(u)) : sessionStorage.removeItem('swync');
    setUser(u);
  };
  const View = views[user?.role];
  return (
    <main className="mx-auto max-w-3xl p-4">
      <Navbar user={user} onSignOut={() => save(null)} />
      {View ? <View /> : <Login save={save} />}
    </main>
  );
}
