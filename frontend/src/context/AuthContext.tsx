import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  apiRequest,
  clearSession,
  getStoredUser,
  isTokenValid,
  saveSession,
} from '../lib/api';
import type { User } from '../types';

interface LoginResponse extends User {
  token: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAuthenticated: false,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() =>
    isTokenValid() ? getStoredUser<User>() : null
  );

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<LoginResponse>('/api/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      timeoutMs: 8000,
    });
    const { token, ...profile } = res;
    saveSession(token, profile);
    setUser(profile);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && isTokenValid()),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
