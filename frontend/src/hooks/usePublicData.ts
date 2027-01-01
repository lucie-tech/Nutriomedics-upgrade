import { useEffect, useState } from 'react';
import { useApiStatus } from '../context/ApiStatusContext';
import { apiRequest, ApiError } from '../lib/api';

/**
 * Loads public data from the API.
 * - Shows a skeleton loader while fetching.
 * - Falls back cleanly to saved local content if the backend or DB is down.
 */
export function usePublicData<T>(path: string, fallback: T) {
  const { markOffline, markOnline } = useApiStatus();
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    apiRequest<T>(path, { timeoutMs: 5000 })
      .then((res) => {
        if (!active) return;
        markOnline();
        if (Array.isArray(res) && res.length === 0) {
          setData(fallback);
          setUsingFallback(true);
        } else {
          setData(res);
          setUsingFallback(false);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.isNetworkError) {
          markOffline();
        }
        setData(fallback);
        setUsingFallback(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [path, fallback, markOffline, markOnline]);

  return { data, loading, usingFallback };
}
