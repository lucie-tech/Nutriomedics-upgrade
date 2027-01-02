import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

type ApiStatus = 'checking' | 'online' | 'offline';

interface ApiStatusValue {
  status: ApiStatus;
  isOffline: boolean;
  retry: () => Promise<boolean>;
  markOffline: () => void;
  markOnline: () => void;
}

const ApiStatusContext = createContext<ApiStatusValue>({
  status: 'checking',
  isOffline: false,
  retry: async () => false,
  markOffline: () => {},
  markOnline: () => {},
});

export function ApiStatusProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<ApiStatus>('checking');

  const retry = useCallback(async () => {
    try {
      await apiRequest('/api/health', { timeoutMs: 4000 });
      setStatus('online');
      return true;
    } catch {
      setStatus('offline');
      return false;
    }
  }, []);

  // Initial check + automatic reconnect when browser network comes back
  useEffect(() => {
    void retry();
    const onOnline = () => void retry();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [retry]);

  // Silent automatic background check while offline (no manual button needed)
  useEffect(() => {
    if (status !== 'offline') return;
    const timer = window.setInterval(() => {
      void retry();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [status, retry]);

  const markOffline = useCallback(() => setStatus('offline'), []);
  const markOnline = useCallback(() => setStatus('online'), []);

  return (
    <ApiStatusContext.Provider
      value={{
        status,
        isOffline: status === 'offline',
        retry,
        markOffline,
        markOnline,
      }}
    >
      {children}
    </ApiStatusContext.Provider>
  );
}

export function useApiStatus() {
  return useContext(ApiStatusContext);
}
