"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";

const roleConfig: Record<string, { label: string; color: string; features: string[] }> = {
  admin: {
    label: "Admin",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
    features: [
      "Manage all users and roles",
      "View sales reports & analytics",
      "Configure system settings",
      "Access all areas of the system",
    ],
  },
  manager: {
    label: "Manager",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    features: [
      "Oversee daily operations",
      "Manage staff schedules",
      "View performance metrics",
      "Approve menu changes",
    ],
  },
  chef: {
    label: "Chef",
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
    features: [
      "View incoming orders",
      "Manage menu & recipes",
      "Track ingredient inventory",
      "Update order status",
    ],
  },
  cashier: {
    label: "Cashier",
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    features: [
      "Process customer payments",
      "Create new orders",
      "Issue receipts",
      "Handle refunds",
    ],
  },
  customer: {
    label: "Customer",
    color: "bg-zinc-100 text-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-300",
    features: [
      "View menu items",
      "Place orders",
      "Track order status",
      "View order history",
    ],
  },
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, isPending, isAuthenticated } = useAuthStore();
  const role = user?.role || "customer";
  const config = roleConfig[role] || roleConfig.customer;

  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      router.push("/login");
    }
  }, [isPending, isAuthenticated, router]);

  if (isPending) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-blue-600 dark:border-zinc-700 dark:border-t-blue-400" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Welcome, {user.name}
        </h1>
        <div className="mt-2 flex items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}
          >
            {config.label}
          </span>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {user.email}
          </span>
        </div>
      </div>

      {/* Role-Based Features */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
          Your Access
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {config.features.map((feature) => (
            <div
              key={feature}
              className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800/50 dark:hover:border-zinc-600"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              </div>
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {feature}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
