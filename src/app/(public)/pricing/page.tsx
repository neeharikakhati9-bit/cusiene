import { PricingCards } from "@/components/marketing/pricing-cards";
import { CTASection } from "@/components/marketing/cta-section";
import { FadeIn, Section } from "@/components/motion/motion-wrapper";

const faqs = [
  {
    q: "Can I switch plans later?",
    a: "Yes! You can upgrade or downgrade at any time. Changes take effect immediately.",
  },
  {
    q: "Is there a free trial for paid plans?",
    a: "Absolutely. The Pro plan includes a 14-day free trial — no credit card required.",
  },
  {
    q: "What happens to my data if I cancel?",
    a: "You can export your data at any time. After cancellation, we keep your data for 30 days.",
  },
  {
    q: "Do you offer discounts for nonprofits?",
    a: "Yes — we offer a 50% discount for verified nonprofit organizations. Contact our sales team.",
  },
  {
    q: "Can I add more than one location?",
    a: "The Enterprise plan supports multi-location management. Contact us for custom pricing.",
  },
];

export default function PricingPage() {
  return (
    <>
      <PricingCards />

      {/* FAQ */}
      <Section className="bg-zinc-50 dark:bg-zinc-900/30">
        <FadeIn className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            Frequently asked questions
          </h2>
        </FadeIn>
        <div className="mx-auto grid max-w-3xl gap-4">
          {faqs.map((faq, i) => (
            <FadeIn key={faq.q} delay={i * 0.05}>
              <details className="group rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800/50 dark:hover:border-zinc-600">
                <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {faq.q}
                  <svg
                    className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-open:rotate-180"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {faq.a}
                </p>
              </details>
            </FadeIn>
          ))}
        </div>
      </Section>

      <CTASection />
    </>
  );
}
