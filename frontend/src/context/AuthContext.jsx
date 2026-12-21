import { createContext, useCallback, useEffect, useMemo, useState } from "react";

import { UNAUTHORIZED_EVENT } from "../api/client";
import * as authService from "../api/authService";
import { clearToken, getToken, setToken } from "../utils/tokenStorage";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // If a token is saved we must verify it before deciding who is logged in.
  const [initializing, setInitializing] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return undefined;
    let cancelled = false;
    authService
      .getCurrentUser()
      .then((currentUser) => !cancelled && setUser(currentUser))
      .catch(() => clearToken())
      .finally(() => !cancelled && setInitializing(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // The API client fires this event when the server rejects our token.
  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const startSession = useCallback(({ token, user: authUser }) => {
    setToken(token);
    setUser(authUser);
  }, []);

  const login = useCallback(
    async (credentials) => startSession(await authService.login(credentials)),
    [startSession]
  );

  const register = useCallback(
    async (details) => startSession(await authService.register(details)),
    [startSession]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Even if the server call fails we still clear the local session.
    }
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, initializing, login, register, logout }),
    [user, initializing, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
