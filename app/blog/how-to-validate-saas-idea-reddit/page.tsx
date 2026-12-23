/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  Search,
  Brain,
  Target,
  BarChart3,
  Lightbulb,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title:
    "How to Validate a SaaS Idea Using Reddit Before You Write a Line of Code",
  description:
    "Stop building in the dark. Learn how to mine Reddit for real pain points, budget signals, and market demand — before you write a single line of code.",
  path: "/blog/how-to-validate-saas-idea-reddit",
});

const steps = [
  {
    title: "Define your niche and target subreddits",
    icon: <Target className="h-6 w-6 text-[#c2410c]" />,
    body: "Start by listing the communities where your ideal customers already hang out. If you're building for developers, that's r/webdev, r/ExperiencedDevs, r/SaaS. For founders, r/startups, r/Entrepreneur, r/SaaS. The key is finding subreddits where people vent about real problems — not just memes and news.",
  },
  {
    title: "Let AI extract every frustration signal",
    icon: <Brain className="h-6 w-6 text-[#c2410c]" />,
    body: "Rather than skimming hundreds of posts manually, ThreddIQ scans each thread with a structured extraction pipeline. It identifies pain points, scores their intensity and urgency, flags budget mentions like 'I'd pay $50/month', and surfaces the underlying sentiment — all in under a second per post.",
  },
  {
    title: "Filter by intent and willingness to pay",
    icon: <Lightbulb className="h-6 w-6 text-[#c2410c]" />,
    body: "Not all complaints are opportunities. The real gold is in threads where users are actively searching for solutions — they've tried workarounds, they're frustrated, and they mention budget. ThreddIQ's scoring system lets you filter for these high-intent signals so you focus on problems people will actually pay to solve.",
  },
  {
    title: "Quantify market maturity and competition",
    icon: <BarChart3 className="h-6 w-6 text-[#c2410c]" />,
    body: "Our analysis cross-references each pain point against known tools and existing solutions. A high market maturity score with high dissatisfaction means the category is validated but no winner has emerged — the perfect entry point. Low maturity with high pain means you might be first to market.",
  },
  {
    title: "Rank opportunities by difficulty and ROI",
    icon: <MessageCircle className="h-6 w-6 text-[#c2410c]" />,
    body: "Every extracted pain point gets a difficulty rating from weekend project to VC-scale moat. Weekend projects are simple CRUD apps or browser extensions you can ship in days. VC-scale moats require network effects, regulatory complexity, or years of data. Most successful SaaS companies start in the 'side project' or 'startup MVP' bucket.",
  },
];

const signals = [
  {
    title: "Users mention specific dollar amounts",
    desc: '"I\'d pay $50/month for this" is a stronger signal than "I wish this existed."',
  },
  {
    title: "They've tried existing workarounds",
    desc: "Spreadsheets, manual processes, duct-taped tools — workarounds prove the problem is real enough to invest time in.",
  },
  {
    title: "Multiple threads repeat the same frustration",
    desc: "A pain point that surfaces across 5+ subreddits is a pattern, not a fluke. Validation by repetition.",
  },
  {
    title: "The tone is desperate, not curious",
    desc: "Sentiment analysis reveals whether users are casually wondering or genuinely stuck. 'Desperate' converts.",
  },
];

export default async function BlogPost() {
  const stats = await getLandingStats();
  const hasLiveCounts = stats.painPoints > 0 && stats.subreddits > 0;
  const statCards = [
    {
      label: "Subreddits covered",
      value: hasLiveCounts ? stats.subreddits.toLocaleString("en-US") : "—",
      sub: "Public communities in the current index",
    },
    {
      label: "Pain points in database",
      value: hasLiveCounts ? stats.painPoints.toLocaleString("en-US") : "—",
      sub: "Saved and scored by ThreddIQ",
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
                href="/resources"
                className="transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Resources
              </Link>
              <span className="text-neutral-300">/</span>
              <span className="text-neutral-900">Idea Validation</span>
            </div>

            {/* Hero */}
            <header className="mb-12">
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                How to validate a <br className="hidden md:block" />
                SaaS idea using <span className="text-[#c2410c]">Reddit</span>
              </h1>
              <em className="mb-5 block text-base font-medium text-neutral-500 sm:text-lg">
                Before you write a single line of code
              </em>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Every failed SaaS product has one thing in common: nobody asked
                if the problem was real. Reddit is the world's largest focus
                group — millions of people, organized by interest, actively
                venting about what's broken. Here's how to mine it
                systematically.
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

            {/* Why Reddit */}
            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Why Reddit is the best customer research platform
              </h2>
              <div className="grid gap-8 md:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Unfiltered honesty
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    Redditors are anonymous. They don't sugarcoat. A user who
                    says "this tool is garbage and I hate paying for it" in a
                    Reddit thread would never say that in a survey. The signal
                    is raw and real.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Pre-segmented by interest
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    Subreddits are built-in audience segments. r/smallbusiness,
                    r/webdev, r/legaladvice — each one is a self-selected group
                    of people with shared needs. You don't need a marketing
                    list; you need the right subreddit.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Real budget signals
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    Founders and professionals openly discuss what they spend.
                    Monthly budgets, tool stacks, pricing complaints — the data
                    is there if you know where to look. ThreddIQ extracts these
                    signals automatically.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Competitive intelligence, for free
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    Every mention of a competitor is a data point. Users explain
                    exactly why they switched, what's missing, and what they
                    wish existed. That's product roadmap research you can't get
                    from a landing page A/B test.
                  </p>
                </div>
              </div>
            </section>

            {/* The five steps */}
            <section className="mb-16">
              <div className="mb-16 text-center">
                <h2 className="font-display mb-6 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  The five-step validation pipeline
                </h2>
                <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                  Here's how to go from a vague idea to a data-backed product
                  decision — without leaving your terminal.
                </p>
              </div>

              <div className="space-y-16">
                {steps.map((step, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-6 md:flex-row md:items-start md:gap-12"
                  >
                    {/* Number + Icon */}
                    <div className="flex shrink-0 items-center gap-4 md:flex-col md:items-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 text-lg font-medium text-neutral-800">
                        {i + 1}
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5">
                        {step.icon}
                      </div>
                    </div>
                    {/* Content */}
                    <div className="flex-1">
                      <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {step.title}
                      </h3>
                      <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                        {step.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Key Signals Section */}
            <section className="mb-16">
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
                <h2 className="font-display mb-12 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  Four signals that separate real SaaS ideas from wishful
                  thinking
                </h2>
                <div className="grid gap-6 md:grid-cols-2">
                  {signals.map((signal, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                    >
                      <div className="mb-3 flex items-center gap-3">
                        <div className="h-2 w-2 rounded-full bg-[#c2410c]" />
                        <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                          {signal.title}
                        </h3>
                      </div>
                      <p className="text-sm leading-relaxed text-neutral-600">
                        {signal.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Red Flag Section */}
            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                When Reddit data can mislead you
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="rounded-xl border border-red-500/10 bg-red-500/2 p-8">
                  <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Vocal minority
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    A 200-upvote thread doesn't mean a market. Power users are
                    loud but small. Cross-reference thread volume with subreddit
                    size and post frequency.
                  </p>
                </div>
                <div className="rounded-xl border border-red-500/10 bg-red-500/2 p-8">
                  <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Selection bias
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    Reddit skews technical, young, and male. A validated pain
                    point on r/SaaS may not replicate in an enterprise
                    boardroom. Know your audience's audience.
                  </p>
                </div>
                <div className="rounded-xl border border-red-500/10 bg-red-500/2 p-8">
                  <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Complaints aren't contracts
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    Someone who vents about a problem isn't guaranteed to buy
                    your solution. Budget signals and explicit "I would pay X"
                    quotes are far stronger than general frustration.
                  </p>
                </div>
              </div>
            </section>

            {/* The bigger point */}
            <section className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;The best startup advice I can give: Don't build for a
                problem you invented. Find a problem people are already shouting
                about — and listen.&rdquo;
              </blockquote>
            </section>

            {/* Conclusion */}
            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                Idea validation isn't a one-time checkbox. It's a continuous
                feedback loop. The founders who win aren't the ones with the
                best intuition — they're the ones who build in public, listen in
                public, and let their market tell them what to ship next.
              </p>
              <div className="mt-12 text-xs font-medium tracking-[0.12em] text-neutral-500 uppercase">
                {hasLiveCounts
                  ? `Current ThreddIQ database counts: ${stats.painPoints.toLocaleString("en-US")} pain points across ${stats.subreddits.toLocaleString("en-US")} subreddits, plus ${stats.niches.toLocaleString("en-US")} pre-mined niches.`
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
                Find your next{" "}
                <span className="text-[#c2410c]">validated idea</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                Stop guessing. Start shipping. ThreddIQ mines Reddit for real
                pain points, budget signals, and competitive gaps — so you can
                build something people actually need.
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
