"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AuthUser, UserRole } from "@/types/auth";

export interface SecurityPostureInfo {
  passwordHashing: string;
  sessionCookie: string;
  csrfProtection: string;
  rateLimiting: string;
  rbacRoles: string[];
  secretMode: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  campusId: string;
  hostelBlock: string;
  roomNumber?: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  securityPosture: SecurityPostureInfo | null;
  isAuthDrawerOpen: boolean;
  authDrawerMode: "login" | "register";
  openAuthDrawer: (mode?: "login" | "register") => void;
  closeAuthDrawer: () => void;
  setAuthDrawerMode: (mode: "login" | "register") => void;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (payload: RegisterPayload) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [securityPosture, setSecurityPosture] =
    useState<SecurityPostureInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthDrawerOpen, setIsAuthDrawerOpen] = useState(false);
  const [authDrawerMode, setAuthDrawerMode] = useState<"login" | "register">(
    "login"
  );

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = (await res.json()) as {
        authenticated?: boolean;
        user?: AuthUser | null;
        security?: SecurityPostureInfo;
      };
      setUser(data.authenticated && data.user ? data.user : null);
      if (data.security) {
        setSecurityPosture(data.security);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          user?: AuthUser;
          error?: string;
        };
        if (!res.ok || !data.user) {
          return {
            ok: false,
            error: data.error ?? "Invalid email or password.",
          };
        }
        setUser(data.user);
        setIsAuthDrawerOpen(false);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while signing in." };
      }
    },
    []
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthResult> => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        });
        const data = (await res.json().catch(() => ({}))) as {
          user?: AuthUser;
          error?: string;
        };
        if (!res.ok || !data.user) {
          return {
            ok: false,
            error: data.error ?? "Could not create account.",
          };
        }
        setUser(data.user);
        setIsAuthDrawerOpen(false);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while creating account." };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      setUser(null);
    }
  }, []);

  const openAuthDrawer = useCallback((mode: "login" | "register" = "login") => {
    setAuthDrawerMode(mode);
    setIsAuthDrawerOpen(true);
  }, []);

  const closeAuthDrawer = useCallback(() => {
    setIsAuthDrawerOpen(false);
  }, []);

  const hasRole = useCallback(
    (...roles: UserRole[]) => Boolean(user && roles.includes(user.role)),
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: Boolean(user),
      isLoading,
      securityPosture,
      isAuthDrawerOpen,
      authDrawerMode,
      openAuthDrawer,
      closeAuthDrawer,
      setAuthDrawerMode,
      login,
      register,
      logout,
      refreshSession,
      hasRole,
    }),
    [
      user,
      isLoading,
      securityPosture,
      isAuthDrawerOpen,
      authDrawerMode,
      openAuthDrawer,
      closeAuthDrawer,
      login,
      register,
      logout,
      refreshSession,
      hasRole,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return ctx;
}
