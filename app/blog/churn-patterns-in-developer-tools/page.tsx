/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  Code,
  ArrowRight,
  Lock,
  Layers,
  Zap,
  AlertOctagon,
} from "lucide-react";
import Link from "next/link";
import {
  CtaCard,
  GridSection,
  primaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "The 4 Hidden Churn Patterns in Developer Tools",
  description:
    "Why software engineers abandon developer tools and infrastructure platforms, and the non-obvious product mistakes that drive tech churn.",
  path: "/blog/churn-patterns-in-developer-tools",
});

const churnPatterns = [
  {
    icon: <Lock className="h-6 w-6 text-[#c2410c]" />,
    title: "1. Opaque Pricing & Surprise Metering Spikes",
    desc: "Developers hate unpredictable cloud bills. The #1 cause of rage-quitting in r/devops and r/webdev is pricing models where a single runaway cron job or DDoS attack results in an unexpected $5,000 bill. Devs flock to products with hard spending caps and transparent, predictable pricing tiers.",
    stat: "Pricing pain",
  },
  {
    icon: <Layers className="h-6 w-6 text-[#c2410c]" />,
    title: "2. Proprietary Lock-In and Painful Data Export",
    desc: "When a developer feels trapped by custom SDKs or proprietary storage formats, they start planning their migration immediately. Tools that provide zero-friction export to open formats or easy self-hosting fallbacks win high developer loyalty and organic word-of-mouth.",
    stat: "Lock-in risk",
  },
  {
    icon: <Zap className="h-6 w-6 text-[#c2410c]" />,
    title: "3. Local Development Drift & Flaky CLI Tooling",
    desc: "If a cloud service cannot be run locally via Docker or a lightning-fast CLI emulator, engineer productivity plummets. When local test suites fail because of remote-only dependencies, engineering leads mandate replacing the tool.",
    stat: "Workflow friction",
  },
  {
    icon: <AlertOctagon className="h-6 w-6 text-[#c2410c]" />,
    title: "4. Breaking Schema Changes Disguised as 'Improvements'",
    desc: "SDK upgrades that break backward compatibility without automated codemods or clear deprecation paths force developers into emergency weekend refactors. One broken major version upgrade is often enough to trigger a migration to a simpler alternative.",
    stat: "Breaking-change risk",
  },
];

const quotes = [
  {
    quote:
      "We loved their managed database until our bill tripled due to egress fees nobody warned us about. Migrated back to a simple VPS in two days.",
    sub: "r/devops",
  },
  {
    quote:
      "If I cannot test it offline on my laptop without connecting to your cloud sandbox, it is not getting approved by our security team.",
    sub: "r/programming",
  },
];

export default function BlogPost() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />

      <main className="flex w-full flex-col">
        <GridSection>
          <div className="px-4 pt-14 pb-20 sm:px-10 sm:pt-20">
            {/* Breadcrumb */}
            <div className="mb-8 flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-neutral-600 uppercase">
              <Link
                href="/blog"
                className="transition-colors hover:text-[#c2410c] focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Blog
              </Link>
              <span>/</span>
              <span>Developer Tools</span>
            </div>

            {/* Header */}
            <header className="mb-16">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Code className="h-3.5 w-3.5" />
                Developer Sentiment Research
              </div>
              <h1 className="font-display mb-6 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                The 4 Hidden Churn Patterns in Developer Tools
              </h1>
              <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                We looked at developer threads across r/programming, r/devops,
                and r/webdev to understand why technical buyers abandon
                infrastructure tools.
              </p>
              <div className="mt-8 flex items-center gap-4 border-y border-neutral-200 py-4 text-xs font-medium tracking-[0.12em] text-neutral-600 uppercase">
                <span>By ThreddIQ Research</span>
                <span>&bull;</span>
                <span>August 2026</span>
                <span>&bull;</span>
                <span>7 min read</span>
              </div>
            </header>

            {/* Body Content */}
            <div className="space-y-12 text-base leading-relaxed text-neutral-700">
              <section className="space-y-4">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  Why Developer Churn is Different
                </h2>
                <p>
                  Developers are notoriously hard to sell to, but once
                  integrated, they represent some of the highest-retention B2B
                  customers in tech. When they do churn, however, it is rarely
                  due to aesthetic preferences or lack of sales follow-up.
                </p>
                <p>
                  Developer churn happens when a tool violates the fundamental
                  engineering pact: predictability, control, and zero
                  unnecessary friction. When that pact is broken, engineers do
                  not just cancel; they write post-mortems and warn the entire
                  community on Reddit.
                </p>
              </section>

              {/* Cards */}
              <section className="space-y-6">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  The 4 Primary Churn Triggers
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {churnPatterns.map((pattern) => (
                    <div
                      key={pattern.title}
                      className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c2410c]/10">
                          {pattern.icon}
                        </div>
                        <span className="text-[11px] font-semibold tracking-wider text-[#c2410c] uppercase">
                          {pattern.stat}
                        </span>
                      </div>
                      <h3 className="font-display mb-2 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {pattern.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-neutral-600">
                        {pattern.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Real Reddit Quotes */}
              <section className="space-y-4">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  Unfiltered Feedback from the Field
                </h2>
                <div className="space-y-4">
                  {quotes.map((q, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border-l-4 border-[#c2410c] bg-neutral-50 p-6 shadow-xs"
                    >
                      <p className="mb-2 font-serif text-base text-neutral-800 italic">
                        "{q.quote}"
                      </p>
                      <span className="font-mono text-xs font-medium text-[#c2410c]">
                        — Sourced from {q.sub}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Key Takeaway */}
              <section className="rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5 p-8">
                <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                  The Playbook for Developer Tool Builders
                </h3>
                <p className="text-sm leading-relaxed text-neutral-700">
                  If you are building for software engineers, make your pricing
                  deterministic with spending guards, deliver first-class local
                  development workflows, and treat backward compatibility as a
                  non-negotiable feature.
                </p>
              </section>
            </div>

            {/* CTA */}
            <CtaCard
              className="mt-16"
              icon={<Zap />}
              title="Want to mine developer complaints before building?"
              description="ThreddIQ scans technical subreddits to discover validated infrastructure gaps, developer frustrations, and willingness-to-pay signals."
            >
              <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                Start Mining for Free <ArrowRight className="size-4" />
              </Link>
            </CtaCard>
          </div>
        </GridSection>
      </main>

      <NewsletterSignup source="blog" />
      <Footer />
    </div>
  );
}
