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
    setStatus('checking');
    try {
      await apiRequest('/api/health', { timeoutMs: 4000 });
      setStatus('online');
      return true;
    } catch {
      setStatus('offline');
      return false;
    }
  }, []);

  useEffect(() => {
    void retry();
  }, [retry]);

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
