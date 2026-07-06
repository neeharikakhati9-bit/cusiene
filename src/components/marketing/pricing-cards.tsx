"use client";

import Link from "next/link";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
  HoverLift,
  Section,
} from "@/components/motion/motion-wrapper";

const tiers = [
  {
    name: "Starter",
    price: "$0",
    period: "/mo",
    desc: "Perfect for small cafes and pop-ups getting started.",
    href: "/signup",
    cta: "Start free",
    featured: false,
    features: [
      "Up to 5 staff accounts",
      "Basic order management",
      "Menu management",
      "Customer dashboards",
      "Email support",
    ],
  },
  {
    name: "Pro",
    price: "$29",
    period: "/mo",
    desc: "For growing restaurants that need the full toolkit.",
    href: "/signup",
    cta: "Start free trial",
    featured: true,
    features: [
      "Unlimited staff accounts",
      "Advanced order management",
      "Inventory tracking",
      "Sales analytics & reports",
      "Staff scheduling",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: "$99",
    period: "/mo",
    desc: "For multi-location chains and high-volume establishments.",
    href: "/signup",
    cta: "Contact sales",
    featured: false,
    features: [
      "Multi-location management",
      "Custom role configurations",
      "API access & integrations",
      "Dedicated account manager",
      "White-label options",
      "99.99% SLA",
    ],
  },
];

export function PricingCards() {
  return (
    <Section>
      <FadeIn className="mb-14 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Simple, transparent pricing
        </h2>
        <p className="mt-4 text-base text-zinc-500 dark:text-zinc-400">
          Start free. Upgrade when you grow.
        </p>
      </FadeIn>

      <StaggerContainer
        staggerDelay={0.1}
        className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3"
      >
        {tiers.map((tier) => (
          <StaggerItem key={tier.name}>
            <HoverLift lift={tier.featured ? 0 : 6}>
              <div
                className={`relative flex flex-col rounded-2xl border p-6 shadow-sm ${
                  tier.featured
                    ? "border-blue-300 bg-blue-50 shadow-blue-200/30 dark:border-blue-600 dark:bg-blue-950/30 dark:shadow-blue-800/30"
                    : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800/50"
                }`}
              >
                {tier.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-0.5 text-xs font-semibold text-white">
                    Most popular
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    {tier.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
                      {tier.price}
                    </span>
                    <span className="text-sm text-zinc-500 dark:text-zinc-400">
                      {tier.period}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                    {tier.desc}
                  </p>
                </div>

                <Link
                  href={tier.href}
                  className={`mb-6 mt-auto inline-flex h-10 items-center justify-center rounded-xl text-sm font-semibold shadow-sm transition-all duration-200 active:scale-[0.98] ${
                    tier.featured
                      ? "bg-blue-600 text-white hover:bg-blue-500"
                      : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                  }`}
                >
                  {tier.cta}
                </Link>

                <ul className="space-y-2.5">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                      <svg className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </HoverLift>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </Section>
  );
}
