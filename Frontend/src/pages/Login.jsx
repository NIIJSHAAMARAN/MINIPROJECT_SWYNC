import { useState } from 'react';
import { api } from '../api/client';
import { run, values } from '../utils/helpers';

export default function Login({ save }) {
  const [signup, setSignup] = useState(false);
  return (
    <form className="mx-auto mt-10 grid max-w-sm gap-3" onSubmit={e => {
      const v = values(e); run(async () => save(await api(signup ? '/register' : '/login', 'POST', v))); }}>
      <p>Book your consultation, and swap your slot when plans change.</p>
      {signup && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>{signup ? 'Create account' : 'Sign in'}</button>
      <a className="cursor-pointer text-center underline" onClick={() => setSignup(!signup)}>{signup ? 'I already have an account' : 'New patient? Create an account'}</a>
    </form>
  );
}
