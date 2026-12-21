"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  clearSession,
  readCachedToken,
  restoreSession,
  signInWithEmail,
  signInWithGoogle,
  signOut,
  signUpWithEmail,
} from "@/lib/auth";
import { setAuthToken, setUnauthorizedHandler } from "@/lib/api";
import type { Role, User } from "@/lib/types";
import type { LoginValues, RegisterValues } from "@/lib/validators";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshSession: () => Promise<User | null>;
  login: (values: LoginValues) => Promise<User>;
  register: (values: RegisterValues) => Promise<User>;
  logout: () => Promise<void>;
  googleLogin: (callbackURL?: string) => Promise<void>;
  updateUser: (user: User) => void;
  hasRole: (roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasRestored = useRef(false);
  const handlingUnauthorized = useRef(false);

  const clearLocalAuth = useCallback(() => {
    clearSession();
    setUser(null);
    setToken(null);
  }, []);

  const refreshSession = useCallback(async () => {
    setIsLoading(true);

    try {
      const session = await restoreSession();

      if (!session) {
        clearLocalAuth();
        return null;
      }

      setUser(session.user);
      setToken(session.token);
      return session.user;
    } finally {
      setIsLoading(false);
    }
  }, [clearLocalAuth]);

  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;

    const cached = readCachedToken();
    if (cached) {
      setAuthToken(cached);
    }

    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (handlingUnauthorized.current) return;
      handlingUnauthorized.current = true;

      void (async () => {
        try {
          const session = await restoreSession();

          if (session) {
            setUser(session.user);
            setToken(session.token);
            return;
          }

          clearLocalAuth();
          queryClient.clear();

          const path = `${window.location.pathname}${window.location.search}`;
          if (
            path.startsWith("/dashboard") ||
            path === "/ai" ||
            path.startsWith("/ai?")
          ) {
            router.replace(`/login?next=${encodeURIComponent(path)}`);
          }
        } finally {
          handlingUnauthorized.current = false;
        }
      })();
    });

    return () => setUnauthorizedHandler(null);
  }, [clearLocalAuth, queryClient, router]);

  const login = useCallback(
    async (values: LoginValues) => {
      const session = await signInWithEmail(values);
      queryClient.clear();
      setUser(session.user);
      setToken(session.token);
      return session.user;
    },
    [queryClient],
  );

  const register = useCallback(
    async (values: RegisterValues) => {
      const session = await signUpWithEmail(values);
      queryClient.clear();
      setUser(session.user);
      setToken(session.token);
      return session.user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await signOut();
    } finally {
      clearLocalAuth();
      queryClient.clear();
    }
  }, [clearLocalAuth, queryClient]);

  const googleLogin = useCallback(async (callbackURL?: string) => {
    const target =
      callbackURL ??
      (typeof window === "undefined" ? "/" : window.location.origin);

    await signInWithGoogle(target);
  }, []);

  const updateUser = useCallback((nextUser: User) => {
    setUser(nextUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user && token),
      refreshSession,
      login,
      register,
      logout,
      googleLogin,
      updateUser,
      hasRole: (roles: Role[]) => Boolean(user && roles.includes(user.role)),
    }),
    [
      user,
      token,
      isLoading,
      refreshSession,
      login,
      register,
      logout,
      googleLogin,
      updateUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
