import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setUnauthorizedHandler } from '../../../shared/api/apiClient';
import {
  clearStoredToken,
  getDefaultApiBaseUrl,
  getStoredApiBaseUrl,
  getStoredToken,
  saveStoredApiBaseUrl,
  saveStoredToken,
} from '../../../shared/storage/authStorage';
import { loginWithEnvPassword, verifySessionToken } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [apiBaseUrl, setApiBaseUrl] = useState(getDefaultApiBaseUrl());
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
        const [savedUrl, savedToken] = await Promise.all([
          getStoredApiBaseUrl(),
          getStoredToken(),
        ]);
        if (!active) {
          return;
        }
        setApiBaseUrl(savedUrl);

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

  const login = useCallback(
    async (password, customBaseUrl) => {
      const targetUrl = customBaseUrl?.trim()
        ? await saveStoredApiBaseUrl(customBaseUrl)
        : apiBaseUrl;

      setApiBaseUrl(targetUrl);
      const response = await loginWithEnvPassword(password, targetUrl);
      await saveStoredToken(response.token);
      setToken(response.token);
    },
    [apiBaseUrl],
  );

  const updateApiBaseUrl = useCallback(async (nextUrl) => {
    const saved = await saveStoredApiBaseUrl(nextUrl);
    setApiBaseUrl(saved);
    return saved;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        apiBaseUrl,
        isBootstrapping,
        isAuthenticated: Boolean(token),
        login,
        logout,
        updateApiBaseUrl,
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
