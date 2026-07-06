"use client";

import Link from "next/link";
import { FadeIn, StaggerContainer, StaggerItem, HoverLift, Section } from "@/components/motion/motion-wrapper";

const featureGroups = [
  {
    title: "For Every Role",
    items: [
      {
        label: "Admin",
        desc: "Full platform control, user management, analytics, and system configuration.",
        gradient: "from-purple-500 to-indigo-500",
      },
      {
        label: "Manager",
        desc: "Oversee daily ops, manage staff schedules, approve menu changes, view reports.",
        gradient: "from-blue-500 to-cyan-500",
      },
      {
        label: "Chef",
        desc: "Real-time order dashboard, menu management, ingredient inventory with low-stock alerts.",
        gradient: "from-orange-500 to-rose-500",
      },
      {
        label: "Cashier",
        desc: "Fast order entry, payment processing, receipt generation, and refund handling.",
        gradient: "from-emerald-500 to-teal-500",
      },
      {
        label: "Customer",
        desc: "Browse menus, place orders, track order status, and view order history.",
        gradient: "from-amber-500 to-yellow-500",
      },
    ],
  },
  {
    title: "Platform Features",
    items: [
      {
        label: "Real-Time Sync",
        desc: "Orders update instantly across all stations — from cashier to kitchen to delivery.",
        gradient: "from-blue-500 to-indigo-500",
      },
      {
        label: "Secure Auth",
        desc: "Better Auth integration with email/password login, session management, and role-based gates.",
        gradient: "from-green-500 to-emerald-500",
      },
      {
        label: "Dark & Light Mode",
        desc: "Full theme support with system-aware dark mode. Easy on the eyes during late shifts.",
        gradient: "from-zinc-500 to-zinc-700",
      },
      {
        label: "Responsive Design",
        desc: "Works on desktop, tablet, and mobile. Manage your restaurant from anywhere.",
        gradient: "from-pink-500 to-rose-500",
      },
      {
        label: "Analytics Dashboard",
        desc: "Track sales trends, popular items, peak hours, and staff performance metrics.",
        gradient: "from-cyan-500 to-blue-500",
      },
      {
        label: "Role Permissions",
        desc: "Granular access control — every role sees exactly what they need, nothing more.",
        gradient: "from-violet-500 to-purple-500",
      },
    ],
  },
];

const roles = [
  { title: "Admin", color: "bg-purple-500", ring: "ring-purple-300 dark:ring-purple-700" },
  { title: "Manager", color: "bg-blue-500", ring: "ring-blue-300 dark:ring-blue-700" },
  { title: "Chef", color: "bg-orange-500", ring: "ring-orange-300 dark:ring-orange-700" },
  { title: "Cashier", color: "bg-green-500", ring: "ring-green-300 dark:ring-green-700" },
  { title: "Customer", color: "bg-zinc-500", ring: "ring-zinc-300 dark:ring-zinc-600" },
];

export default function FeaturesPage() {
  return (
    <>
      {/* Hero */}
      <Section className="pb-8 pt-24 sm:pt-32">
        <FadeIn className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            Features designed for every role
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-zinc-500 dark:text-zinc-400">
            Each feature is built with a specific role in mind — from the owner&apos;s office to the
            kitchen line. No clutter, just what you need.
          </p>
        </FadeIn>
      </Section>

      {/* Role badges */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <FadeIn>
            <div className="flex flex-wrap justify-center gap-3">
              {roles.map((role) => (
                <div
                  key={role.title}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm ring-1 ${role.ring} border-transparent bg-white dark:bg-zinc-800`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${role.color}`} />
                  {role.title}
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Feature groups */}
      {featureGroups.map((group) => (
        <Section key={group.title}>
          <FadeIn className="mb-12 text-center">
            <h2 className="text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {group.title}
            </h2>
          </FadeIn>
          <StaggerContainer
            staggerDelay={0.06}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {group.items.map((item) => (
              <StaggerItem key={item.label}>
                <HoverLift lift={5}>
                  <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-colors hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800/50 dark:hover:border-zinc-600">
                    <div className={`mb-4 h-2 w-12 rounded-full bg-gradient-to-r ${item.gradient}`} />
                    <h3 className="mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.label}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {item.desc}
                    </p>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </Section>
      ))}

      {/* CTA */}
      <Section>
        <FadeIn className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Ready to see it in action?
          </h2>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            Create your free account and explore the full platform.
          </p>
          <Link
            href="/signup"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:bg-blue-500 active:scale-[0.98]"
          >
            Get started free
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </FadeIn>
      </Section>
    </>
  );
}
