"use client";

import type { ReactNode } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { DashboardSkeleton } from "@/components/dashboard/loading-skeleton";
import { useSidebarStore } from "@/lib/store/sidebar-store";
import { useAuthStore } from "@/lib/store/auth-store";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const collapsed = useSidebarStore((s) => s.collapsed);
  const isAuthPending = useAuthStore((s) => s.isPending);

  return (
    <div className="flex min-h-full">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div
        className="flex flex-1 flex-col transition-all duration-300 ease-in-out"
        style={{
          marginLeft: collapsed ? 64 : 256,
        }}
      >
        {/* Dashboard navbar */}
        <DashboardNavbar />

        {/* Page content */}
        <main id="main-content" className="flex-1 bg-zinc-50 dark:bg-zinc-950">
          {isAuthPending ? <DashboardSkeleton /> : children}
        </main>
      </div>
    </div>
  );
}
