"use client";

import { useLoadingStore } from "@/lib/store/loading-store";

export function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6 p-6" role="status" aria-label="Loading dashboard">
      {/* Breadcrumb skeleton */}
      <div className="flex gap-2">
        <div className="h-4 w-16 rounded bg-zinc-200 dark:bg-zinc-700" />
        <div className="h-4 w-4 rounded bg-zinc-200 dark:bg-zinc-700" />
        <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>

      {/* Header skeleton */}
      <div className="space-y-3">
        <div className="h-8 w-64 rounded bg-zinc-200 dark:bg-zinc-700" />
        <div className="h-4 w-48 rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>

      {/* Card grid skeleton */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-700 dark:bg-zinc-800/50"
          >
            <div className="mb-3 h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-700" />
            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-3 w-3/4 rounded bg-zinc-200 dark:bg-zinc-700" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Inline loading spinner for async actions */
export function LoadingSpinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeMap = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-10 w-10" };
  return (
    <div
      className={`${sizeMap[size]} animate-spin rounded-full border-2 border-zinc-200 border-t-blue-600 dark:border-zinc-700 dark:border-t-blue-400`}
      role="status"
      aria-label="Loading"
    />
  );
}

/** Skeleton row for tables */
export function TableRowSkeleton({ cols = 4 }: { cols?: number }) {
  return (
    <div className="flex items-center gap-4 border-b border-zinc-100 py-3 dark:border-zinc-800">
      <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      {Array.from({ length: cols }).map((_, i) => (
        <div
          key={i}
          className="h-4 flex-1 rounded bg-zinc-200 dark:bg-zinc-700"
          style={{ maxWidth: `${40 + i * 20}%` }}
        />
      ))}
    </div>
  );
}

/** Hook to integrate loading state with a component */
export function useLoading(key: string) {
  const isLoading = useLoadingStore((s) => s.isLoading(key));
  const startLoading = useLoadingStore((s) => s.startLoading);
  const stopLoading = useLoadingStore((s) => s.stopLoading);

  return {
    isLoading,
    withLoading: async <T,>(fn: () => Promise<T>): Promise<T> => {
      startLoading(key);
      try {
        return await fn();
      } finally {
        stopLoading(key);
      }
    },
  };
}
