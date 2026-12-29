import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import { run } from '../utils/helpers';

export default function useData(path) {
  const [data, setData] = useState([]);
  const load = useCallback(() => run(async () => setData(await api(path))), [path]);
  useEffect(() => { load(); }, [load]);
  return [data, load];
}
