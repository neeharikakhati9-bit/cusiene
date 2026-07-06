"use client";

import { create } from "zustand";

interface ThemeState {
  /** Whether the current theme is dark */
  isDark: boolean;
  /** Set dark/light mode */
  setDark: (dark: boolean) => void;
  /** Toggle between dark and light */
  toggle: () => void;
}

/**
 * Thin Zustand wrapper around next-themes.
 * Provides synchronous theme state access for non-React code
 * and a familiar API for Zustand consumers.
 */
export const useThemeStore = create<ThemeState>((set) => ({
  isDark: false,
  setDark: (dark) => set({ isDark: dark }),
  toggle: () => set((s) => ({ isDark: !s.isDark })),
}));
