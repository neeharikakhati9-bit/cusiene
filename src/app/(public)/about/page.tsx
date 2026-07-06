"use client";

import Link from "next/link";
import { FadeIn, StaggerContainer, StaggerItem, HoverLift, Section } from "@/components/motion/motion-wrapper";

const values = [
  {
    title: "Simplicity",
    desc: "Every feature should be intuitive. If it needs a manual, we haven't finished designing it.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
      </svg>
    ),
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    title: "Reliability",
    desc: "Restaurants can't afford downtime. We build for 99.9% uptime so you can focus on your guests.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    title: "Accessibility",
    desc: "Great tools should work for everyone. We design for accessibility and inclusivity from day one.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
      </svg>
    ),
    gradient: "from-purple-500 to-pink-500",
  },
];

const team = [
  { name: "Alex Rivera", role: "Founder & CEO", initials: "AR" },
  { name: "Jordan Kim", role: "Head of Product", initials: "JK" },
  { name: "Priya Sharma", role: "Lead Engineer", initials: "PS" },
  { name: "Marcus Webb", role: "Design Lead", initials: "MW" },
];

export default function AboutPage() {
  return (
    <>
      {/* Story */}
      <Section className="pb-8 pt-24 sm:pt-32">
        <div className="mx-auto max-w-3xl">
          <FadeIn>
            <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
              Built by restaurant people,
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">
                for restaurant people
              </span>
            </h1>
          </FadeIn>
          <FadeIn delay={0.1}>
            <p className="mt-6 text-base leading-relaxed text-zinc-500 dark:text-zinc-400">
              We started this platform because we saw firsthand how fragmented restaurant
              technology is. The cashier uses one system, the chef uses another, and the owner
              gets a printout at the end of the week.
            </p>
            <p className="mt-4 text-base leading-relaxed text-zinc-500 dark:text-zinc-400">
              Our mission is simple: give every role in a restaurant a unified, intuitive tool
              that makes their job easier. From the owner analyzing monthly trends to the cashier
              processing the dinner rush — one platform, one source of truth.
            </p>
          </FadeIn>
        </div>
      </Section>

      {/* Values */}
      <Section className="bg-zinc-50 dark:bg-zinc-900/30">
        <FadeIn className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            Our values
          </h2>
        </FadeIn>
        <StaggerContainer
          staggerDelay={0.12}
          className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3"
        >
          {values.map((v) => (
            <StaggerItem key={v.title}>
              <HoverLift lift={5}>
                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-800/50">
                  <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${v.gradient}`}>
                    {v.icon}
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    {v.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {v.desc}
                  </p>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </Section>

      {/* Team */}
      <Section>
        <FadeIn className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            Meet the team
          </h2>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            We&apos;re a small, passionate team building the future of restaurant management.
          </p>
        </FadeIn>
        <StaggerContainer
          staggerDelay={0.1}
          className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {team.map((member) => (
            <StaggerItem key={member.name}>
              <HoverLift lift={4}>
                <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-700 dark:bg-zinc-800/50">
                  <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-lg font-bold text-white shadow-sm">
                    {member.initials}
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {member.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {member.role}
                  </p>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </Section>

      {/* Contact */}
      <Section id="contact" className="bg-zinc-50 dark:bg-zinc-900/30">
        <FadeIn className="mx-auto max-w-xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            Get in touch
          </h2>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            Have questions, feedback, or want to partner with us? We&apos;d love to hear from you.
          </p>
          <div className="mt-8 space-y-3">
            <a
              href="mailto:hello@restaurant.app"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:bg-blue-500 active:scale-[0.98]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              hello@restaurant.app
            </a>
          </div>
        </FadeIn>
      </Section>
    </>
  );
}
