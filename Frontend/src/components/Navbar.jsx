export default function Navbar({ user, onSignOut }) {
  return (
    <header className="flex items-center justify-between border-b border-slate-300 py-3">
      <h1 className="text-3xl font-black text-teal-800">SWYNC</h1>
      {user && <button onClick={onSignOut}>Sign out {user.name}</button>}
    </header>
  );
}
