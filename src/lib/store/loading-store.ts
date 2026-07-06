"use client";

import { create } from "zustand";

interface LoadingState {
  /** Map of loading keys (e.g. "orders", "menu", "users") to their loading status */
  loads: Record<string, boolean>;
  /** Number of active loading operations */
  activeCount: number;

  /** Mark a specific key as loading */
  startLoading: (key: string) => void;
  /** Mark a specific key as done loading */
  stopLoading: (key: string) => void;
  /** Check if a specific key is loading */
  isLoading: (key: string) => boolean;
  /** Whether anything is loading */
  isGlobalLoading: () => boolean;
}

export const useLoadingStore = create<LoadingState>((set, get) => ({
  loads: {},
  activeCount: 0,

  startLoading: (key) =>
    set((s) => ({
      loads: { ...s.loads, [key]: true },
      activeCount: s.activeCount + 1,
    })),

  stopLoading: (key) =>
    set((s) => ({
      loads: { ...s.loads, [key]: false },
      activeCount: Math.max(0, s.activeCount - 1),
    })),

  isLoading: (key) => get().loads[key] ?? false,
  isGlobalLoading: () => get().activeCount > 0,
}));
