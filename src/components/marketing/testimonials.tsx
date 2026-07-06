"use client";

import { FadeIn, StaggerContainer, StaggerItem, HoverLift, Section } from "@/components/motion/motion-wrapper";

const testimonials = [
  {
    quote:
      "This system transformed how we run our kitchen. Orders flow seamlessly from the front-of-house to the chef station. Our ticket times dropped by 30%.",
    author: "Maria Rossi",
    role: "Head Chef, La Trattoria",
  },
  {
    quote:
      "The role-based access is a game-changer. My managers see exactly what they need, and I can configure permissions in seconds.",
    author: "James Chen",
    role: "Owner, Golden Dragon",
  },
  {
    quote:
      "As a cashier, I love how fast the POS integration is. Customers don't wait, and I can handle the dinner rush without breaking a sweat.",
    author: "Sofia Martinez",
    role: "Cashier, The Bistro",
  },
];

export function Testimonials() {
  return (
    <Section className="bg-zinc-50 dark:bg-zinc-900/30">
      <FadeIn className="mb-14 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Trusted by restaurant teams
        </h2>
        <p className="mt-4 text-base text-zinc-500 dark:text-zinc-400">
          See what our users have to say.
        </p>
      </FadeIn>

      <StaggerContainer
        staggerDelay={0.12}
        className="grid gap-6 md:grid-cols-3"
      >
        {testimonials.map((t) => (
          <StaggerItem key={t.author}>
            <HoverLift lift={4}>
              <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-800/50">
                <div className="mb-4 flex gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <blockquote className="flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <div className="mt-4 border-t border-zinc-100 pt-4 dark:border-zinc-700">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {t.author}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {t.role}
                  </div>
                </div>
              </div>
            </HoverLift>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </Section>
  );
}
