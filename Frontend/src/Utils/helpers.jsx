export const run = async (fn, done) => { try { await fn(); } catch (e) { alert(e.message); } finally { done?.(); } };
export const values = e => (e.preventDefault(), Object.fromEntries(new FormData(e.target)));
export const slot = a => `${a.date} at ${a.time} with Dr. ${a.doctor?.name}`;
