import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { onDataMutated } from '../services/api';

const cache = new Map();

export const clearFetchCache = () => {
  cache.clear();
};

onDataMutated(() => {
  cache.clear();
});

// Stale-while-revalidate + auto-refresh on screen focus
export default function useFetch(fn, deps = []) {
  const key = `${fn.toString()}::${JSON.stringify(deps)}`;
  const cached = cache.get(key);

  const [data, setData] = useState(cached !== undefined ? cached : null);
  const [loading, setLoading] = useState(cached === undefined);
  const [error, setError] = useState(null);
  const mounted = useRef(true);
  const lastRunRef = useRef(0);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async () => {
    lastRunRef.current = Date.now();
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

  useFocusEffect(
    useCallback(() => {
      if (Date.now() - lastRunRef.current > 400) {
        run();
      }
    }, [run])
  );

  return { data, loading, error, reload: run };
}
