/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { ArrowRight, Target, Eye, Zap } from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "Where Marketers Complain Online",
  description:
    "The top subreddits and communities where marketers vent about their tools — and what those complaints mean if you're building a marketing SaaS.",
  path: "/blog/where-marketers-complain-online",
});

const marketers = [
  {
    name: "r/marketing",
    desc: "The biggest marketing subreddit. Expect broad complaints — analytics sucks, attribution is broken, content calendars are a mess. Great for spotting category-level pain points. Filter for threads with 100+ upvotes to find universal frustrations.",
    signal: "Analytics, attribution, reporting",
    tier: "Primary",
  },
  {
    name: "r/PPC",
    desc: "Ad spend managers are vocal about waste. Every complaint about budget leakage, bad targeting, or platform changes is a product opportunity. These users have high budgets and low tolerance for bad UX.",
    signal: "Ad platforms, bidding, reporting",
    tier: "Primary",
  },
  {
    name: "r/SEO",
    desc: "SEO tools are a crowded space, but the complaints tell you exactly where the gaps are. Algorithm updates killing rankings, link-building pain, content optimization friction — all documented daily.",
    signal: "Rank tracking, content, analytics",
    tier: "Primary",
  },
  {
    name: "r/EmailMarketing",
    desc: "Deliverability, spam filters, template builders — email marketers have a long list of grievances. If you're building in the email space, this subreddit is your spec sheet.",
    signal: "Deliverability, templates, automation",
    tier: "Secondary",
  },
  {
    name: "r/socialmedia",
    desc: "Social media managers complain about scheduling tools, analytics gaps, and platform algorithm changes. The pain is real and recurring — tool-switching is common here.",
    signal: "Scheduling, analytics, content",
    tier: "Secondary",
  },
  {
    name: "r/content_marketing",
    desc: "Content marketers gripe about production workflows, distribution challenges, and measuring ROI. These complaints often include tool-stack details and willingness to switch.",
    signal: "Content ops, measurement, AI tools",
    tier: "Secondary",
  },
];

export default function BlogPost() {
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
              <span className="text-neutral-900">Industry Deep-Dive</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Target className="h-3.5 w-3.5" /> Industry Deep-Dive
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Where marketers complain online,
                <br className="hidden md:block" />
                and what it means if you're{" "}
                <span className="text-[#c2410c]">building for them</span>
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Marketers are a vocal bunch. They post daily about what's
                broken, what they'd pay to fix, and which tools they're about to
                cancel. Here's where to listen and what to look for.
              </p>
            </header>

            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The top marketing subreddits for pain point mining
              </h2>
              <p className="mb-10 text-base leading-relaxed text-neutral-600 sm:text-lg">
                Marketing professionals cluster in specific communities. Each
                one has a distinct complaint profile. Here are the
                highest-signal subreddits ranked by tool-related desperation.
              </p>
              <div className="space-y-8">
                {marketers.map((sub, i) => (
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
                          {sub.tier} source
                        </span>
                      </div>
                      <span className="rounded-full bg-[#c2410c]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#c2410c] uppercase">
                        {sub.tier}
                      </span>
                    </div>
                    <p className="mb-4 text-base leading-relaxed text-neutral-600">
                      {sub.desc}
                    </p>
                    <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      <Zap className="h-3.5 w-3.5 text-[#c2410c]" />{" "}
                      {sub.signal}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                What marketers' complaints actually mean
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                The key to turning marketing subreddit complaints into product
                ideas is pattern recognition. Here are the three most common
                complaint archetypes and what they signal:
              </p>
              <div className="space-y-6">
                {[
                  {
                    archetype:
                      '"Our analytics tool shows everything but tells us nothing"',
                    meaning:
                      "Marketers are data-rich and insight-poor. They want tools that interpret, not just display. Opportunity: AI-powered recommendations layered on existing data.",
                  },
                  {
                    archetype:
                      '"I"m managing 5 different tools and nothing talks to each other"',
                    meaning:
                      "Integration fatigue is real. They'd pay a premium for a tool that replaces two or more existing ones. Opportunity: all-in-one platforms or best-in-class integrations.",
                  },
                  {
                    archetype:
                      '"I have no idea which channel is actually driving revenue"',
                    meaning:
                      "Attribution is the #1 unsolved pain in marketing. Any tool that credibly solves it — even for a specific channel — has a built-in audience.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-neutral-200 p-6"
                  >
                    <p className="mb-2 text-lg text-neutral-900 italic">
                      "{item.archetype}"
                    </p>
                    <p className="text-sm leading-relaxed text-neutral-600">
                      {item.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Niche communities worth watching
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    title: "r/analytics",
                    desc: "Hardcore analytics practitioners. Their complaints are technical and detailed — exactly the kind of signal that translates into a spec.",
                  },
                  {
                    title: "r/GoogleAnalytics",
                    desc: "Half the posts are people frustrated with GA4. Every frustrated GA4 user is a potential customer for a simpler analytics tool.",
                  },
                  {
                    title: "r/copywriting",
                    desc: "Copywriters complain about workflow tools, AI writing assistants, and client feedback cycles. Niche but high-signal for content tool builders.",
                  },
                  {
                    title: "r/AskMarketing",
                    desc: "Q&A format means people explicitly ask 'is there a tool that does X?' These are direct, unqualified feature requests with no middleman.",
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
                &ldquo;Marketers complain about tools more than any other
                profession. It's not that they're hard to please — it's that
                most marketing tools were built by engineers who've never run a
                campaign. Build for the person who wakes up to 17 tabs open and
                3 reports due.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                For a complete breakdown of every industry and its
                highest-signal subreddits, check out our{" "}
                <Link
                  href="/resources/best-subreddits-by-industry"
                  className="font-medium text-[#c2410c] underline underline-offset-4 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  Best Subreddits by Industry
                </Link>{" "}
                resource.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <Eye className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Stop scrolling. Start{" "}
                <span className="text-[#c2410c]">building</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                Let ThreddIQ monitor the marketing subreddits for you. Get
                alerts when someone describes exactly what you should build
                next.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Monitor Marketing Pain Points{" "}
                  <ArrowRight className="size-4" />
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
