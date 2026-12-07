import { useCallback, useEffect, useState } from 'react';

// Generic data hook: const { data, loading, error, reload } = useFetch(fn, [deps])
export default function useFetch(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const run = useCallback(async () => {
    setLoading(true);
    try { setData(await fn()); setError(null); }
    catch (e) { setError(e); }
    finally { setLoading(false); }
  }, deps); // eslint-disable-line

  useEffect(() => { run(); }, [run]);
  return { data, loading, error, reload: run };
}
