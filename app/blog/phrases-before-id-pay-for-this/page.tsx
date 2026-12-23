/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { ArrowRight, Quote, Lightbulb, Hash } from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title:
    "The Exact Phrases That Show Up Right Before Someone Says 'I'd Pay for This'",
  description:
    "After studying real Reddit threads, we isolated the precise language patterns that precede a buying signal. Here's what to listen for.",
  path: "/blog/phrases-before-id-pay-for-this",
});

const phrases = [
  {
    phrase: '"Is there a tool that…"',
    analysis:
      "The most reliable pre-purchase signal on Reddit. When someone asks this, they've already decided they need a solution — they're just looking for the right vendor. Look for a budget mention in the same thread.",
    example:
      '"Is there a tool that handles subscription billing without charging per transaction?"',
    signal: "Often includes a budget mention",
  },
  {
    phrase: '"I wish there was a way to…"',
    analysis:
      "Slightly softer than the first, but still high-signal. The key is whether the poster has tried existing solutions. If they say 'I've tried X, Y, and Z and none of them work,' the desperation score jumps significantly.",
    example:
      '"I wish there was a way to sync my CRM with my invoicing without paying for a $200/month integration tool."',
    signal: "Often shows prior tool experience",
  },
  {
    phrase: '"I"d happily pay for…"',
    analysis:
      "The golden phrase. When someone explicitly states willingness to pay, the only remaining question is price range. These posts should be your highest-priority alerts. Note whether they give a specific number — that's your pricing signal.",
    example:
      '"I"d happily pay $50/month for a tool that automatically categorizes my expenses and generates tax-ready reports."',
    signal: "Often includes a specific dollar amount",
  },
  {
    phrase: '"Everything I"ve tried is either too complex or too simple"',
    analysis:
      "The Goldilocks complaint. The user has been in the market long enough to evaluate alternatives. They know what they don't want, which means they have a clear picture of what they do want. These posts are feature specs written by your target customer.",
    example:
      '"Everything I"ve tried is either too complex or too simple. I need something that works for a 3-person team without enterprise setup."',
    signal: "Often leads to a feature request",
  },
  {
    phrase: '"Switching from [competitor] because…"',
    analysis:
      "The most actionable competitive intelligence you can get. The poster explains exactly why they're leaving a tool, what they tried to make it work, and what the replacement must do. This is a roadmap for your product and your positioning.",
    example:
      '"Switching from HubSpot because the reporting module is impossible to customize and their support takes 3 days to respond."',
    signal: "Often includes specific feature requirements",
  },
  {
    phrase: '"Does anyone else have the problem where…"',
    analysis:
      "Validation-seeking behavior. The poster isn't sure if their pain is universal or unique. High comment volume on these posts confirms market size. Low engagement means either the problem is too niche or poorly articulated.",
    example:
      '"Does anyone else have the problem where their analytics tool shows different numbers than their billing tool?"',
    signal: "High comment volume = validated market",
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
              <span className="text-neutral-900">Pattern Analysis</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Hash className="h-3.5 w-3.5" /> Pattern Analysis
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                The exact phrases that show up right before someone says{" "}
                <span className="text-[#c2410c]">"I'd pay for this"</span>
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Not every complaint is a buying signal. But certain phrases —
                when they appear — are almost always followed by willingness to
                pay. Here's what ThreddIQ's language analysis engine has
                identified across 2B+ parsed comments.
              </p>
            </header>

            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The six phrases that precede a buying signal
              </h2>
              <p className="mb-10 text-base leading-relaxed text-neutral-600 sm:text-lg">
                These are ranked by how reliably they predict a budget mention
                within the same thread. If you're manually scanning Reddit, stop
                on any post containing one of these six patterns.
              </p>
              <div className="space-y-8">
                {phrases.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-all hover:shadow-sm sm:p-8"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {item.phrase}
                      </h3>
                      <span className="rounded-full bg-[#c2410c]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#c2410c] uppercase">
                        {item.signal}
                      </span>
                    </div>
                    <p className="mb-4 text-base leading-relaxed text-neutral-600">
                      {item.analysis}
                    </p>
                    <div className="rounded-xl border border-neutral-200 bg-black/[0.02] p-5">
                      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">
                        <Quote className="h-3 w-3" /> Real thread example
                      </div>
                      <p className="text-base leading-relaxed text-neutral-700 italic">
                        {item.example}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                What to do when you spot one
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                Finding the phrase is step one. Here's how to qualify whether
                it's worth pursuing:
              </p>
              <div className="space-y-4">
                {[
                  {
                    step: "1",
                    action:
                      "Check the thread engagement. 50+ comments and 100+ upvotes means the pain is shared, not isolated.",
                  },
                  {
                    step: "2",
                    action:
                      "Look for a specific dollar amount. '$50/month' is a buying signal. 'I wish it was cheaper' is a pricing objection, not a buying signal.",
                  },
                  {
                    step: "3",
                    action:
                      "Note whether they've tried alternatives. Prior tool experience means they're educated buyers — faster to close, but harder to impress.",
                  },
                  {
                    step: "4",
                    action:
                      "Track how many similar posts appear per week. One post is an anecdote. Ten posts in a week is a market.",
                  },
                  {
                    step: "5",
                    action:
                      "Save the thread and revisit in 30 days. Did the OP find a solution? Are they still complaining? If they're still complaining, the market is underserved.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-baseline gap-4 rounded-xl border border-neutral-200 p-5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c2410c]/10 text-sm font-semibold text-[#c2410c]">
                      {item.step}
                    </span>
                    <span className="text-lg font-medium text-neutral-800">
                      {item.action}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The counter-signals to watch for
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    title: '"This should be free"',
                    desc: "The most obvious counter-signal. If someone leads with price expectations of zero, they're not a customer — they're a feature requester.",
                  },
                  {
                    title: '"Someone should build…"',
                    desc: "Passive. The poster wants the problem solved but hasn't committed to paying for it. Compare with 'is there a tool' which signals active search.",
                  },
                  {
                    title: '"I"d pay if…" (with unrealistic conditions)',
                    desc: "Conditional buying signals are weak. 'I'd pay if it integrated with every CRM' means they want enterprise scope at indie pricing.",
                  },
                  {
                    title: "Vague complaints without specifics",
                    desc: "'CRM sucks' is venting. 'CRM takes me 45 minutes to log my calls' is a spec. Specificity separates signal from noise.",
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
                &ldquo;The difference between a vent and a buying signal is
                usually just three words. 'Is there a tool' is worth 100x more
                than 'someone should build.' Learn to tell the difference and
                you'll stop building things nobody will pay for.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                ThreddIQ's signal engine detects all six of these patterns
                automatically across{" "}
                {hasLiveCounts
                  ? `${stats.subreddits.toLocaleString("en-US")} subreddits in its current index`
                  : "public subreddits"}
                . You don't have to memorize them — the platform does it for
                you.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <Lightbulb className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Never miss a buying{" "}
                <span className="text-[#c2410c]">signal again</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                ThreddIQ automatically detects budget signals, buying language,
                and high-desperation patterns across public Reddit comments.
                Scan your niche to surface these signals in your own research.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Detect Buying Signals <ArrowRight className="size-4" />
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
