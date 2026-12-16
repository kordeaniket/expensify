import { useCallback, useEffect, useRef, useState } from 'react';

const cache = new Map();

export const clearFetchCache = () => {
  cache.clear();
};

// Stale-while-revalidate data hook: shows cached data immediately and refreshes in background
export default function useFetch(fn, deps = []) {
  const key = `${fn.toString()}::${JSON.stringify(deps)}`;
  const cached = cache.get(key);

  const [data, setData] = useState(cached !== undefined ? cached : null);
  const [loading, setLoading] = useState(cached === undefined);
  const [error, setError] = useState(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async () => {
    if (cache.get(key) === undefined) {
      setLoading(true);
    }
    try {
      const res = await fn();
      cache.set(key, res);
      if (mounted.current) {
        setData(res);
        setError(null);
      }
    } catch (e) {
      if (mounted.current) setError(e);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, deps); // eslint-disable-line

  useEffect(() => {
    const hit = cache.get(key);
    if (hit !== undefined) {
      setData(hit);
      setLoading(false);
    }
    run();
  }, [run, key]);

  return { data, loading, error, reload: run };
}
