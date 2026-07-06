"use client";

import { create } from "zustand";
import { authClient } from "@/lib/auth-client";

interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface SessionData {
  user: User;
  session: {
    id: string;
    expiresAt: Date;
    token: string;
    createdAt: Date;
    updatedAt: Date;
    ipAddress?: string;
    userAgent?: string;
    userId: string;
  };
}

interface AuthState {
  user: User | null;
  session: SessionData | null;
  isPending: boolean;
  isAuthenticated: boolean;

  /** Refresh the session from the server */
  refreshSession: () => Promise<void>;

  /** Log in with email and password */
  login: (email: string, password: string) => Promise<{
    success: boolean;
    error?: string;
  }>;

  /** Sign up with name, email, and password */
  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<{
    success: boolean;
    error?: string;
  }>;

  /** Log out the current user */
  logout: () => Promise<void>;
}

async function fetchSession(): Promise<{
  data: SessionData | null;
  error: string | null;
}> {
  try {
    const res = await fetch("/api/auth/get-session");
    if (!res.ok) {
      return { data: null, error: null };
    }
    const json = await res.json();
    if (json && json.user && json.session) {
      return { data: json as SessionData, error: null };
    }
    return { data: null, error: null };
  } catch {
    return { data: null, error: null };
  }
}

export const useAuthStore = create<AuthState>((set) => {
  // Auto-fetch session on store creation
  fetchSession().then(({ data }) => {
    if (data) {
      set({
        user: data.user,
        session: data,
        isAuthenticated: true,
        isPending: false,
      });
    } else {
      set({ isPending: false });
    }
  });

  return {
    user: null,
    session: null,
    isPending: true,
    isAuthenticated: false,

    refreshSession: async () => {
      const { data } = await fetchSession();
      if (data) {
        set({
          user: data.user,
          session: data,
          isAuthenticated: true,
          isPending: false,
        });
      } else {
        set({
          user: null,
          session: null,
          isAuthenticated: false,
          isPending: false,
        });
      }
    },

    login: async (email: string, password: string) => {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message || "Login failed" };
      }

      if (data) {
        set({
          user: data.user,
          session: data as unknown as SessionData,
          isAuthenticated: true,
        });
      }

      return { success: true };
    },

    signup: async (name: string, email: string, password: string) => {
      const { data, error } = await authClient.signUp.email({
        name,
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message || "Signup failed" };
      }

      if (data) {
        set({
          user: data.user,
          session: data as unknown as SessionData,
          isAuthenticated: true,
        });
      }

      return { success: true };
    },

    logout: async () => {
      await authClient.signOut();
      set({
        user: null,
        session: null,
        isAuthenticated: false,
        isPending: false,
      });
    },
  };
});
