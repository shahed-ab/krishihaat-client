"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { authService } from "@/services";
import type { RegisterInput } from "@/services/authService";
import type { User } from "@/types";

const SESSION_STORAGE_KEY = "krishihaat_session";

interface SessionContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setSession: (user: User | null) => void;
  login: (email: string, password: string) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  updateUser: (updatedUser: User) => void;
  logout: () => void;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

function readStoredSession(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    if (parsed && typeof parsed._id === "string" && typeof parsed.email === "string" && typeof parsed.role === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredSession(user: User | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUser(readStoredSession());
    setIsLoading(false);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === SESSION_STORAGE_KEY) {
        setUser(readStoredSession());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setSession = useCallback((nextUser: User | null) => {
    writeStoredSession(nextUser);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const loggedIn = await authService.login(email, password);
      setSession(loggedIn);
      return loggedIn;
    },
    [setSession]
  );

  const loginWithGoogle = useCallback(async (): Promise<User> => {
    const loggedIn = await authService.loginWithGoogle();
    setSession(loggedIn);
    return loggedIn;
  }, [setSession]);

  const register = useCallback(
    async (input: RegisterInput): Promise<User> => {
      const created = await authService.register(input);
      setSession(created);
      return created;
    },
    [setSession]
  );

  const updateUser = useCallback(
    (updatedUser: User) => {
      setSession(updatedUser);
    },
    [setSession]
  );

  const logout = useCallback(() => {
    setSession(null);
    toast.success("Logged out successfully");
  }, [setSession]);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      setSession,
      login,
      loginWithGoogle,
      register,
      updateUser,
      logout,
    }),
    [
      user,
      isLoading,
      setSession,
      login,
      loginWithGoogle,
      register,
      updateUser,
      logout,
    ]
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return ctx;
}
