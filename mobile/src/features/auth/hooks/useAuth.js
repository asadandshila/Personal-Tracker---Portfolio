import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setUnauthorizedHandler } from '../../../shared/api/apiClient';
import {
  clearStoredToken,
  getStoredToken,
  saveStoredToken,
} from '../../../shared/storage/authStorage';
import { loginWithEnvPassword, verifySessionToken } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const logout = useCallback(async () => {
    await clearStoredToken();
    setToken(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const savedToken = await getStoredToken();
        if (!active) {
          return;
        }

        if (savedToken) {
          setToken(savedToken);
          try {
            await verifySessionToken();
          } catch {
            await clearStoredToken();
            if (active) {
              setToken(null);
            }
          }
        }
      } finally {
        if (active) {
          setIsBootstrapping(false);
        }
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (password) => {
    const response = await loginWithEnvPassword(password);
    await saveStoredToken(response.token);
    setToken(response.token);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        isBootstrapping,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
