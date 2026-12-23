/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  Search,
  DollarSign,
  Filter,
  TrendingUp,
  Target,
  Users,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title:
    "The 'I'd Pay For This' Test: Spotting a Real Buying Signal vs. Someone Just Venting",
  description:
    "Learn how to distinguish genuine willingness-to-pay signals from casual complaints — the skill ThreddIQ helps you apply to public Reddit threads.",
  path: "/blog/id-pay-for-this-test",
});

const ventVsSignal = [
  {
    type: "Venting",
    example: '"Ugh, I hate how complicated analytics tools are."',
    whyWeak:
      "General frustration with no demonstrated need for a solution. The user isn't actively looking.",
    icon: <AlertTriangle className="h-5 w-5 text-red-500" />,
  },
  {
    type: "Buying Signal",
    example:
      "\"I've tried Mixpanel, Amplitude, and PostHog. None of them work for our use case. I'd pay $40/month for something that just works.\"",
    whyStrong:
      "Multiple tools tried (demonstrated need), specific feature gap identified, explicit budget mention. This is a purchase waiting to happen.",
    icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
  },
  {
    type: "Venting",
    example: '"Customer support at [company] is terrible."',
    whyWeak:
      "A service complaint, not a product opportunity. The user wants the existing company to improve, not a new solution.",
    icon: <AlertTriangle className="h-5 w-5 text-red-500" />,
  },
  {
    type: "Buying Signal",
    example:
      "\"We're going through 3 spreadsheets a week to track orders. If there's a tool that plugs into Shopify and sends automated alerts, I'll buy it today.\"",
    whyStrong:
      "Current workflow is painful and manual (workaround proof), specific integration required, explicit purchase intent with timeline.",
    icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
  },
  {
    type: "Venting",
    example: '"Why doesn\'t anyone make a decent email client?"',
    whyWeak:
      "Vague rhetorical complaint. No evidence the user has searched for or tried alternatives.",
    icon: <AlertTriangle className="h-5 w-5 text-red-500" />,
  },
  {
    type: "Buying Signal",
    example:
      '"I\'ve evaluated Superhuman, Spark, and Hey. I want something privacy-first that works with Gmail. Would happily pay $15–$20/mo."',
    whyStrong:
      "Competitive evaluation done, specific criteria listed, price range provided. User is in active discovery mode.",
    icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
  },
];

const buckets = [
  {
    title: "Dollar Amount Mentioned",
    desc: '"I\'d pay X" or "That\'s worth $Y/month" is the single strongest signal. Even a range like "$10–$20" tells you there\'s a budget allocated.',
    weight: "Highest Signal",
  },
  {
    title: "Workaround In Place",
    desc: "When someone describes a manual process, a spreadsheet hack, or a cobbled-together toolchain, they're living with the problem daily. That friction compounds until they switch.",
    weight: "Strong Signal",
  },
  {
    title: "Competitive Awareness",
    desc: "Users who name-drop existing tools and explain why they don't work have done the research legwork for you. They're qualified leads.",
    weight: "Strong Signal",
  },
  {
    title: "Frequency + Recency",
    desc: "Multiple posts about the same frustration across different subreddits in a short timeframe signals a growing wave, not an isolated gripe.",
    weight: "Signal Multiplier",
  },
  {
    title: "Desperation in Tone",
    desc: '"I\'m about to lose my mind" or "This is killing our team" signals high urgency. Sentiment analysis separates venting from pain that\'s costing money or time right now.',
    weight: "Moderate Signal",
  },
  {
    title: "Solution Seeking",
    desc: 'Explicit asks like "Does anyone know a tool that..." or "How do you handle..." mean the user is in active discovery, not just complaining.',
    weight: "High Signal",
  },
];

const traps = [
  {
    title: "Upvotes ≠ Demand",
    desc: "A post with 5,000 upvotes about how much X sucks doesn't mean 5,000 people will pay for a fix. Upvotes cost nothing. Dollars do.",
  },
  {
    title: "First-Post Bias",
    desc: "A single viral rant can feel like a trend. Always check: is this one loud voice, or is this echoing across multiple threads over weeks?",
  },
  {
    title: "Feature Requests Weren't Built",
    desc: "When someone says 'I wish X had Y feature,' they're asking for an improvement, not a new product. Solving their request as a standalone tool rarely works — the existing tool already owns the relationship.",
  },
  {
    title: "Price Anchoring from Pain",
    desc: "Someone who says 'I'd pay anything' doesn't have a budget. Push for specifics. 'I'd pay $20/month' is a signal. 'I'd pay anything' is a feeling.",
  },
];

export default async function BlogPost() {
  const stats = await getLandingStats();
  const hasLiveCounts = stats.painPoints > 0 && stats.subreddits > 0;
  const statCards = [
    {
      label: "Pain points in database",
      value: hasLiveCounts ? stats.painPoints.toLocaleString("en-US") : "—",
      sub: "Scored by ThreddIQ",
    },
    {
      label: "Subreddits covered",
      value: hasLiveCounts ? stats.subreddits.toLocaleString("en-US") : "—",
      sub: "Public communities in the current index",
    },
    {
      label: "Pre-mined niches",
      value: stats.niches.toLocaleString("en-US"),
      sub: "Ready-made niche libraries",
    },
    {
      label: "Build spec sections",
      value: "16",
      sub: "Included with every idea",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />

      <main className="flex w-full flex-col">
        <GridSection>
          <div className="px-4 pt-14 pb-20 sm:px-10 sm:pt-20">
            {/* Breadcrumb */}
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
              <span className="text-neutral-900">Signal Detection</span>
            </div>

            {/* Hero */}
            <header className="mb-12">
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                The {"\u201c"}I&apos;d Pay For This{"\u201d"} Test
              </h1>
              <em className="mb-5 block text-base font-medium text-neutral-500 sm:text-lg">
                Spotting a real buying signal vs. someone just venting
              </em>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Every SaaS founder has fallen for it. A Reddit thread with 300
                upvotes, 80 comments full of people raging about the same
                problem. You build the fix. Nobody buys. The difference between
                a genuine buying signal and casual venting is subtle — but once
                you learn to see it, you never miss it again.
              </p>
            </header>

            {/* Stats Grid */}
            <section className="mb-14 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-8">
              {statCards.map((stat) => (
                <div
                  key={stat.label}
                  className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-8 shadow-xs transition-all"
                >
                  <div className="absolute top-0 right-0 h-24 w-24 bg-[#c2410c]/5 opacity-0 blur-3xl transition-opacity group-hover:opacity-100" />
                  <div className="relative z-10">
                    <div className="mb-2 text-4xl font-medium text-neutral-900">
                      {stat.value}
                    </div>
                    <div className="mb-1 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      {stat.label}
                    </div>
                    <div className="text-[11px] font-medium text-neutral-500">
                      {stat.sub}
                    </div>
                  </div>
                </div>
              ))}
            </section>

            {/* The Core Problem */}
            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Why most founders confuse noise for signal
              </h2>
              <div className="grid gap-8 md:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    The venting trap
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    When someone vents, they release emotional pressure. They
                    feel better. They move on. Building a product for venters
                    means you're solving a problem they've already emotionally
                    discharged — the urgency is gone. By the time you ship,
                    they've forgotten they were ever frustrated.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    The buying signal is different
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    A user with a genuine buying signal doesn&apos;t just
                    complain — they act. They&apos;ve tried workarounds.
                    They&apos;ve evaluated competitors. They mention budget.
                    They&apos;re stuck in a loop of failed solutions, and
                    they&apos;re actively hunting for the thing that breaks it.
                    That person will pay. That person will churn less. That
                    person is your ICP.
                  </p>
                </div>
              </div>
            </section>

            {/* Venting vs Signal Side-by-Side */}
            <section className="mb-16">
              <h2 className="font-display mb-12 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Venting vs. buying signal: the table test
              </h2>
              <div className="space-y-6">
                {ventVsSignal.map((item, i) => (
                  <div
                    key={i}
                    className={`rounded-xl p-8 transition-all ${
                      item.type === "Buying Signal"
                        ? "border border-green-500/10 bg-green-500/2"
                        : "border border-red-500/10 bg-red-500/2"
                    }`}
                  >
                    <div className="mb-4 flex items-center gap-3">
                      {item.icon}
                      <span
                        className={`text-xs font-semibold tracking-[0.12em] uppercase ${item.type === "Buying Signal" ? "text-green-600" : "text-red-500"}`}
                      >
                        {item.type}
                      </span>
                    </div>
                    <p className="mb-3 text-lg leading-relaxed text-neutral-800 italic">
                      {item.example}
                    </p>
                    <p className="text-sm leading-relaxed text-neutral-600">
                      <span className="font-medium text-neutral-700">Why:</span>{" "}
                      {item.whyStrong || item.whyWeak}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* The Six Signal Buckets */}
            <section className="mb-16">
              <div className="mb-16 text-center">
                <h2 className="font-display mb-6 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  The six buying-signal buckets
                </h2>
                <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                  Not all signals are equal. Here&apos;s how we rank them at
                  ThreddIQ — and how you can apply the same framework manually.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {buckets.map((bucket, i) => (
                  <div
                    key={i}
                    className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-8 shadow-xs transition-all"
                  >
                    <div className="absolute top-0 right-0 h-24 w-24 bg-[#c2410c]/5 opacity-0 blur-3xl transition-opacity group-hover:opacity-100" />
                    <div className="relative z-10">
                      <div className="mb-2">
                        <span
                          className={`inline-block rounded-full px-3 py-1 font-mono text-[10px] font-medium tracking-[0.08em] uppercase ${
                            bucket.weight === "Highest Signal"
                              ? "bg-green-500/10 text-green-700"
                              : bucket.weight === "Strong Signal"
                                ? "bg-blue-500/10 text-blue-700"
                                : bucket.weight === "High Signal"
                                  ? "bg-[#c2410c]/10 text-[#c2410c]"
                                  : bucket.weight === "Signal Multiplier"
                                    ? "bg-purple-500/10 text-purple-700"
                                    : "bg-neutral-500/10 text-neutral-600"
                          }`}
                        >
                          {bucket.weight}
                        </span>
                      </div>
                      <h3 className="font-display mt-3 mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {bucket.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-neutral-600">
                        {bucket.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Common Traps */}
            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Four traps that trick even experienced founders
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {traps.map((trap, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                      <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {trap.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-neutral-600">
                      {trap.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* The Manual Method */}
            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                How to apply the &ldquo;I&apos;d Pay For This&rdquo; test
                manually
              </h2>
              <p className="mb-10 text-base leading-relaxed text-neutral-600 sm:text-lg">
                Before automated tools existed, the best founders used a simple
                mental framework. Here&apos;s the three-question filter:
              </p>
              <div className="mb-10 grid gap-6 md:grid-cols-3">
                <div className="rounded-xl border border-neutral-200 p-8 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#c2410c]/10">
                    <DollarSign className="h-6 w-6 text-[#c2410c]" />
                  </div>
                  <h3 className="font-display mb-2 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    1. Did they mention money?
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    If yes, it&apos;s already in the top 12% of all signals.
                    Budget mentions are the single strongest predictor of
                    purchase intent.
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 p-8 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#c2410c]/10">
                    <Filter className="h-6 w-6 text-[#c2410c]" />
                  </div>
                  <h3 className="font-display mb-2 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    2. Have they tried alternatives?
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    Workaround + competitor awareness = qualified lead.
                    They&apos;ve done the research. They know what they
                    don&apos;t want.
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 p-8 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#c2410c]/10">
                    <Target className="h-6 w-6 text-[#c2410c]" />
                  </div>
                  <h3 className="font-display mb-2 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    3. Is the pain recurring?
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    A one-time complaint is noise. The same frustration across
                    5+ threads in 3 different subreddits is a market.
                  </p>
                </div>
              </div>
            </section>

            {/* Quote */}
            <section className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;The single biggest mistake I see founders make is
                treating every complaint as a product opportunity. The question
                isn&apos;t &apos;Is this problem real?&apos; &mdash; it&apos;s
                &apos;Is this problem worth paying for?&apos; Those are two very
                different things.&rdquo;
              </blockquote>
              <div className="mt-6 text-sm font-medium text-neutral-500">
                Based on ThreddIQ&apos;s buying-signal scoring framework
              </div>
            </section>

            {/* What ThreddIQ automates */}
            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                This is exactly what ThreddIQ automates
              </h2>
              <div className="grid gap-8 md:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5">
                    <Search className="h-6 w-6 text-[#c2410c]" />
                  </div>
                  <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Auto-detect buying signals
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    Our pipeline scans every post for budget mentions,
                    workaround descriptions, competitor name-drops, and urgency
                    language. What takes you 30 minutes per thread takes us
                    under a second.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5">
                    <Filter className="h-6 w-6 text-[#c2410c]" />
                  </div>
                  <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Filter out the noise
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    We classify every signal across the six buckets above — and
                    separate venting from genuine intent automatically. You see
                    only the threads where people are ready to buy.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5">
                    <TrendingUp className="h-6 w-6 text-[#c2410c]" />
                  </div>
                  <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Score and rank opportunities
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    Every pain point gets a composite score based on signal
                    strength, frequency, recency, and subreddit authority. You
                    don&apos;t guess which idea to pursue — the data tells you.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5">
                    <Users className="h-6 w-6 text-[#c2410c]" />
                  </div>
                  <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Surface early adopters
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    Users who mention budget and alternatives aren&apos;t just
                    signals — they&apos;re your first customers. We surface the
                    posts, the context, and the exact quote so you can engage
                    directly.
                  </p>
                </div>
              </div>
            </section>

            {/* Conclusion */}
            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                The difference between a successful SaaS and a ghost town often
                comes down to one thing: knowing when a complaint is an
                opportunity and when it&apos;s just noise. The &ldquo;I&apos;d
                Pay For This&rdquo; test is the filter that separates the two.
                Learn to apply it, and you&apos;ll stop building for venters and
                start building for buyers.
              </p>
              <div className="mt-12 text-xs font-medium tracking-[0.12em] text-neutral-500 uppercase">
                {hasLiveCounts
                  ? `Data sourced from ThreddIQ's Reddit intelligence engine. Current database: ${stats.painPoints.toLocaleString("en-US")} pain points across ${stats.subreddits.toLocaleString("en-US")} subreddits.`
                  : "Data sourced from ThreddIQ's Reddit intelligence engine."}
              </div>
            </section>

            {/* CTA */}
            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <Search className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Stop guessing. Start{" "}
                <span className="text-[#c2410c]">scoring</span>.
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                ThreddIQ automatically applies the &ldquo;I&apos;d Pay For
                This&rdquo; test to every Reddit post in your niche. You get a
                ranked list of real buying signals — venting filtered out.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Get Started Now <ArrowRight className="size-4" />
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
