/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { Search, ArrowRight, Users, Zap } from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "Best Subreddits for Finding B2B SaaS Ideas in 2026",
  description:
    "The definitive guide to the highest-signal subreddits for B2B SaaS idea validation — where founders, operators, and engineers complain about the tools they use every day.",
  path: "/blog/best-subreddits-b2b-saas-ideas-2026",
});

const subreddits = [
  {
    name: "r/SaaS",
    desc: "The motherlode. Founders and operators post daily about what's broken in their stack — billing headaches, analytics gaps, integration pains. Watch for 'any tool that does X' posts; those are feature requests with budgets attached.",
    focus: "Billing, CRM, analytics, deployment",
    score: "10/10",
  },
  {
    name: "r/startups",
    desc: "Earlier stage than r/SaaS, which means rawer complaints. Founders here are cost-sensitive and vocal about what they refuse to pay for. Excellent for spotting pricing-model opportunities and underserved niches.",
    focus: "Pricing, growth tools, founder pain",
    score: "9/10",
  },
  {
    name: "r/webdev",
    desc: "Developers complaining about their toolchain is free market research. Hosting costs, CI/CD friction, framework fatigue — every complaint is a feature waiting to be built.",
    focus: "Dev tools, hosting, CI/CD, APIs",
    score: "8/10",
  },
  {
    name: "r/ProductManagement",
    desc: "PMs talk openly about what their existing tools don't do. Roadmap gaps, prioritization frameworks, stakeholder management — if you're building for product people, this is your focus group.",
    focus: "Roadmapping, analytics, user research",
    score: "8/10",
  },
  {
    name: "r/ExperiencedDevs",
    desc: "Senior engineers with real budget authority. Their complaints cut deep — architecture debt, monitoring gaps, deployment friction. Higher signal-to-noise than general dev subs.",
    focus: "Architecture, monitoring, infra",
    score: "9/10",
  },
  {
    name: "r/consulting",
    desc: "Consultants use every SaaS tool under the sun and have zero loyalty to any of them. Their complaints are brutally honest and often include exact dollar figures they'd pay for a fix.",
    focus: "CRM, reporting, billing, automation",
    score: "7/10",
  },
];

export default async function BlogPost() {
  const stats = await getLandingStats();
  const hasLiveCounts = stats.painPoints > 0 && stats.subreddits > 0;

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />
      <main className="flex w-full flex-col">
        <GridSection>
          <div className="px-4 pt-14 pb-20 sm:px-10 sm:pt-20">
            <div className="mb-8 flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
              <Link
                href="/"
                className="transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Home
              </Link>
              <span className="text-neutral-300">/</span>
              <Link
                href="/blog"
                className="transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Blog
              </Link>
              <span className="text-neutral-300">/</span>
              <span className="text-neutral-900">Guide</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Users className="h-3.5 w-3.5" /> Guide
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Best Subreddits for Finding
                <br className="hidden md:block" />
                <span className="text-[#c2410c]"> B2B SaaS Ideas</span> in 2026
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Not all subreddits are created equal. Here are the
                highest-signal communities for B2B SaaS idea validation — ranked
                by desperation score density, budget mention frequency, and how
                likely the posters are to become paying customers.
              </p>
            </header>

            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The top B2B SaaS subreddits
              </h2>
              <p className="mb-10 text-base leading-relaxed text-neutral-600 sm:text-lg">
                These subreddits consistently produce high-desperation,
                budget-present pain points. Each one has its own signal profile
                — knowing which to track depends on what you're building.
              </p>
              <div className="space-y-8">
                {subreddits.map((sub, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-all hover:shadow-sm sm:p-8"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                          {sub.name}
                        </h3>
                        <span className="text-sm font-medium text-neutral-500">
                          Signal density: {sub.score}
                        </span>
                      </div>
                      <span className="rounded-full bg-[#c2410c]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#c2410c] uppercase">
                        {sub.score}
                      </span>
                    </div>
                    <p className="mb-4 text-base leading-relaxed text-neutral-600">
                      {sub.desc}
                    </p>
                    <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      <Zap className="h-3.5 w-3.5 text-[#c2410c]" /> {sub.focus}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                How to track them all at once
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                Manually monitoring even three of these subreddits is a
                full-time job. ThreddIQ lets you track all of them — and
                hundreds more — from a single dashboard. Set keyword filters,
                desperation score thresholds, and budget signal detection, then
                get alerts when something worth your attention drops.
              </p>
              <p className="text-base leading-relaxed text-neutral-600">
                For a complete list by industry, check out our{" "}
                <Link
                  href="/resources/best-subreddits-by-industry"
                  className="font-medium text-[#c2410c] underline underline-offset-4 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  Best Subreddits by Industry
                </Link>{" "}
                resource page.
              </p>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Beyond the big six
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    title: "r/Entrepreneur",
                    desc: "Broader audience but rich in 'I wish there was a tool that…' posts. Filter for threads with 50+ comments — engagement signals genuine pain.",
                  },
                  {
                    title: "r/smallbusiness",
                    desc: "Owner-operators who buy tools with their own money. Their complaints are cost-anchored and specific. Excellent for validating pricing models.",
                  },
                  {
                    title: "r/LeadGeneration",
                    desc: "A niche sub where people literally describe what they'd pay for. If you're building a sales or marketing tool, this is a goldmine.",
                  },
                  {
                    title: "r/CRM",
                    desc: "Dedicated entirely to CRM complaints. Every post is a feature request in disguise. Track this sub alone and you'll have a year-long roadmap.",
                  },
                ].map((tip, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                  >
                    <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                      {tip.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-neutral-600">
                      {tip.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;The difference between a good SaaS idea and a great one
                is usually just a better subreddit. Pick the wrong community and
                you'll validate noise. Pick the right one and your next feature
                is already written for you.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                Start with these six subreddits and you'll have more validated
                pain points than you can build for. The key is consistency —
                check daily, score every complaint, and build what the data
                tells you to build.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <Search className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Track all of them in{" "}
                <span className="text-[#c2410c]">one place</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                {hasLiveCounts
                  ? `ThreddIQ monitors ${stats.subreddits.toLocaleString("en-US")} subreddits in its current index and surfaces the pain points that matter. No manual scanning required.`
                  : "ThreddIQ monitors public subreddits and surfaces the pain points that matter. No manual scanning required."}
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Start Tracking <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </GridSection>
      </main>
      <NewsletterSignup source="blog" />
      <Footer />
    </div>
  );
}
