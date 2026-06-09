import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import {
  AuthTokens,
  AuthUser,
  clearStoredTokens,
  getStoredTokens,
  getStoredUser,
  setStoredTokens,
  setStoredUser,
} from '../services/authStorage';

type LoginPayload = {
  email: string;
  password: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      const tokens = getStoredTokens();
      if (!tokens) {
        setIsLoading(false);
        return;
      }
      if (user) {
        setIsLoading(false);
        return;
      }
      try {
        const response = await api.get<AuthUser>('/auth/me/');
        setUser(response.data);
        setStoredUser(response.data);
      } catch {
        clearStoredTokens();
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();
  }, [user]);

  const login = async ({ email, password }: LoginPayload) => {
    const response = await api.post<{ access: string; refresh: string; user: AuthUser }>('/auth/login/', {
      email,
      password,
    });
    const tokens: AuthTokens = { access: response.data.access, refresh: response.data.refresh };
    setStoredTokens(tokens);
    setUser(response.data.user);
    setStoredUser(response.data.user);
  };

  const logout = async () => {
    const tokens = getStoredTokens();
    try {
      if (tokens?.refresh) {
        await api.post('/auth/logout/', { refresh: tokens.refresh });
      }
    } finally {
      clearStoredTokens();
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
    }),
    [isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used inside AuthProvider');
  }
  return context;
}
