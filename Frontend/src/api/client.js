export async function api(path, method = 'GET', body) {
  const token = JSON.parse(sessionStorage.getItem('swync'))?.token;
  const res = await fetch(import.meta.env.VITE_API_URL + path, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
