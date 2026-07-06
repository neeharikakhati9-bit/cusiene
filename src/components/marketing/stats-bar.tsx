"use client";

import { FadeIn, StaggerContainer, StaggerItem } from "@/components/motion/motion-wrapper";

const stats = [
  { value: "5+", label: "Team Roles" },
  { value: "99.9%", label: "Uptime" },
  { value: "10K+", label: "Orders / Day" },
  { value: "4.9★", label: "Average Rating" },
];

export function StatsBar() {
  return (
    <section className="border-y border-zinc-200 bg-zinc-50 px-4 py-16 dark:border-zinc-800 dark:bg-zinc-900/50 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <StaggerContainer
          staggerDelay={0.1}
          className="grid grid-cols-2 gap-8 md:grid-cols-4"
        >
          {stats.map((stat) => (
            <StaggerItem key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-50">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {stat.label}
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
