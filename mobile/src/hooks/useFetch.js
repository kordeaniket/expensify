import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { onDataMutated } from '../services/api';

let nextHookId = 1;
const cache = new Map(); // instanceKey -> { value, ts }
const inFlight = new Map(); // instanceKey -> Promise
const STALE_TIME_MS = 10 * 1000;

export const clearFetchCache = () => {
  cache.clear();
  inFlight.clear();
};

onDataMutated(() => {
  cache.clear();
});

// Per-instance isolated cache (Hermes-safe — never uses fn.toString() which collides as "[bytecode]")
export default function useFetch(fn, deps = [], options = {}) {
  const staleTime = options.staleTime ?? STALE_TIME_MS;
  const idRef = useRef(null);
  if (idRef.current === null) {
    idRef.current = nextHookId++;
  }

  let depsKey = '';
  try {
    depsKey = JSON.stringify(deps);
  } catch {
    depsKey = String(deps.length);
  }
  const key = `${idRef.current}::${depsKey}`;

  const entry = cache.get(key);
  const [data, setData] = useState(entry ? entry.value : null);
  const [loading, setLoading] = useState(!entry);
  const [error, setError] = useState(null);

  const mounted = useRef(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(
    async (force = false) => {
      if (typeof fnRef.current !== 'function') {
        if (mounted.current) setLoading(false);
        return undefined;
      }

      const hit = cache.get(key);
      const isFresh = hit && Date.now() - hit.ts < staleTime;

      if (!force && isFresh) {
        if (mounted.current) {
          setData(hit.value);
          setLoading(false);
          setError(null);
        }
        return hit.value;
      }

      if (!hit && mounted.current) {
        setLoading(true);
      }

      let pending = inFlight.get(key);
      if (!pending || force) {
        pending = Promise.resolve()
          .then(() => fnRef.current())
          .then((res) => {
            cache.set(key, { value: res, ts: Date.now() });
            return res;
          })
          .finally(() => {
            if (inFlight.get(key) === pending) {
              inFlight.delete(key);
            }
          });
        inFlight.set(key, pending);
      }

      try {
        const res = await pending;
        if (mounted.current) {
          setData(res);
          setError(null);
        }
        return res;
      } catch (e) {
        if (mounted.current) {
          setError(e);
          if (!hit) setData(null);
        }
        return undefined;
      } finally {
        if (mounted.current) setLoading(false);
      }
    },
    [key, staleTime]
  );

  const reload = useCallback(() => run(true), [run]);

  useEffect(() => {
    const hit = cache.get(key);
    if (hit) {
      setData(hit.value);
      setLoading(false);
    } else {
      setData(null);
    }
    run(false);
  }, [key, run]);

  useFocusEffect(
    useCallback(() => {
      const hit = cache.get(key);
      if (!hit || Date.now() - hit.ts >= staleTime) {
        run(false);
      }
    }, [key, run, staleTime])
  );

  return { data, loading, error, reload };
}
