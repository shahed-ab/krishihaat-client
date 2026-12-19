"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { clearTokenCache } from "@/lib/apiClient";
import { authClient } from "@/lib/auth-client";
import type { User, UserRole } from "@/types";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: string;
  phone: string;
  district: string;
  address: string;
  farmName?: string;
}

interface GoogleSignupMeta {
  role: "user" | "operator";
  farmName?: string;
}

interface SessionContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setSession: (user: User | null) => void;
  login: (email: string, password: string) => Promise<User>;
  loginWithGoogle: (
    callbackURL?: string,
    signupMeta?: GoogleSignupMeta
  ) => Promise<void>;
  register: (input: RegisterInput) => Promise<User>;
  updateUser: (updatedUser: User) => void;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

function mapAuthUser(raw: Record<string, unknown>): User {
  const roleRaw = raw.role;
  const role: UserRole =
    roleRaw === "admin" || roleRaw === "operator" || roleRaw === "user"
      ? roleRaw
      : "user";

  return {
    _id: String(raw.id ?? raw._id ?? ""),
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    image: String(raw.image ?? ""),
    role,
    phone: String(raw.phone ?? ""),
    district: String(raw.district ?? ""),
    address: String(raw.address ?? ""),
    farmName: raw.farmName ? String(raw.farmName) : undefined,
    isVerified: Boolean(raw.isVerified),
    createdAt: raw.createdAt
      ? new Date(raw.createdAt as string | Date).toISOString()
      : new Date().toISOString(),
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = authClient.useSession();
  const [userOverride, setUserOverride] = useState<{
    forId: string;
    user: User;
  } | null>(null);

  const sessionUser = useMemo<User | null>(() => {
    if (!data?.user) return null;
    return mapAuthUser(data.user as unknown as Record<string, unknown>);
  }, [data?.user]);

  const user = useMemo<User | null>(() => {
    if (sessionUser && userOverride && userOverride.forId === sessionUser._id) {
      return userOverride.user;
    }
    return sessionUser;
  }, [sessionUser, userOverride]);

  const setSession = useCallback((nextUser: User | null) => {
    if (!nextUser) {
      setUserOverride(null);
      return;
    }
    setUserOverride({ forId: nextUser._id, user: nextUser });
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const res = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (res.error || !res.data?.user) {
        throw new Error(res.error?.message || "Invalid email or password");
      }

      const mapped = mapAuthUser(
        res.data.user as unknown as Record<string, unknown>
      );
      setUserOverride({ forId: mapped._id, user: mapped });
      await refetch();
      return mapped;
    },
    [refetch]
  );

  const loginWithGoogle = useCallback(
    async (callbackURL?: string, signupMeta?: GoogleSignupMeta) => {
      if (typeof document !== "undefined") {
        if (signupMeta) {
          const payload = encodeURIComponent(
            JSON.stringify({
              role: signupMeta.role === "operator" ? "operator" : "user",
              farmName: (signupMeta.farmName || "").trim(),
            })
          );
          document.cookie = `kh_oauth_signup=${payload}; path=/; max-age=600; SameSite=Lax`;
        } else {
          document.cookie =
            "kh_oauth_signup=; path=/; max-age=0; SameSite=Lax";
        }
      }

      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackURL || "/dashboard",
      });

      if (res?.error) {
        throw new Error(res.error.message || "Google sign-in failed");
      }
    },
    []
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<User> => {
      const role: UserRole = input.role === "operator" ? "operator" : "user";
      const res = await authClient.signUp.email({
        email: input.email.trim(),
        password: input.password,
        name: input.name.trim(),
        role,
        phone: input.phone.trim(),
        district: input.district.trim(),
        address: input.address.trim(),
        farmName: role === "operator" ? (input.farmName || "").trim() : "",
      });

      if (res.error || !res.data?.user) {
        throw new Error(res.error?.message || "Failed to create account");
      }

      const mapped = mapAuthUser(
        res.data.user as unknown as Record<string, unknown>
      );
      setUserOverride({ forId: mapped._id, user: mapped });
      await refetch();
      return mapped;
    },
    [refetch]
  );

  const updateUser = useCallback((updatedUser: User) => {
    setUserOverride({ forId: updatedUser._id, user: updatedUser });
  }, []);

  const logout = useCallback(async () => {
    try {
      clearTokenCache();
      await authClient.signOut();
      setUserOverride(null);
      await refetch();
      toast.success("Logged out successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to log out");
    }
  }, [refetch]);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      isLoading: isPending,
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
      isPending,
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
