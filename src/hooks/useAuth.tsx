import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError, authService, getStoredToken } from '@/services';
import type { ILoginCredentials, IUser } from '@/types';

interface IAuthContextValue {
  user: IUser | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: ILoginCredentials) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<IAuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<IUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(getStoredToken()));
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const me = await authService.fetchMe(token);
      if (me.role !== 'admin') {
        authService.logout();
        setUser(null);
        setError('Esta cuenta no tiene rol admin para acceder al backoffice.');
      } else {
        setUser(me);
        setError(null);
      }
    } catch {
      authService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const login = useCallback(async (credentials: ILoginCredentials) => {
    setError(null);
    setIsLoading(true);
    try {
      await authService.login(credentials);
      const me = await authService.fetchMe();
      if (me.role !== 'admin') {
        authService.logout();
        const msg = 'Acceso denegado: se requiere rol admin para el backoffice.';
        setError(msg);
        throw new Error(msg);
      }
      setUser(me);
    } catch (err) {
      authService.logout();
      setUser(null);
      const msg =
        err instanceof ApiError
          ? err.detail
          : err instanceof Error
            ? err.message
            : 'No se pudo iniciar sesión.';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setError(null);
    queryClient.clear();
  }, [queryClient]);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<IAuthContextValue>(
    () => ({
      user,
      isLoading,
      error,
      login,
      logout,
      clearError,
    }),
    [user, isLoading, error, login, logout, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): IAuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return ctx;
}
