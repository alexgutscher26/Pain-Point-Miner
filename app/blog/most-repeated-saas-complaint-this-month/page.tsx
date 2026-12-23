/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  ArrowRight,
  TrendingUp,
  Calendar,
  AlertTriangle,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "The Most-Repeated SaaS Complaint on Reddit This Month",
  description:
    "July 2026 edition: we look at one complaint that keeps returning in SaaS communities — analytics tools show data, but not answers — and why founders keep talking about it.",
  path: "/blog/most-repeated-saas-complaint-this-month",
});

const topPosts = [
  {
    subreddit: "r/SaaS",
    title:
      '"Every analytics tool shows me what happened. None tell me what to do about it."',
    score: "9/10",
    signal: "Analytics insight gap — high budget signal present",
  },
  {
    subreddit: "r/startups",
    title:
      "\"I spent 3 hours building a dashboard in Mixpanel and still can't answer 'where did my users go?'\"",
    score: "8/10",
    signal: "Dashboard fatigue — multiple tool-switching mentions",
  },
  {
    subreddit: "r/webdev",
    title:
      '"GA4 is actively worse than nothing. It gives me confidence in wrong data."',
    score: "10/10",
    signal: "GA4 frustration — highest engagement thread this month",
  },
  {
    subreddit: "r/ProductManagement",
    title: '"I have 7 analytics tools and zero answers. Who\'s solving this?"',
    score: "9/10",
    signal: "Tool sprawl pain — explicit 'who's solving this' callout",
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
              <span className="text-neutral-900">Monthly Series</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Calendar className="h-3.5 w-3.5" /> July 2026
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                The most-repeated SaaS complaint on Reddit{" "}
                <span className="text-[#c2410c]">this month</span>
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                In this July 2026 edition, we look at one complaint that keeps
                returning across SaaS and founder communities. It is a useful
                signal for anyone building analytics or reporting tools.
                <span className="mt-4 block text-base font-semibold text-neutral-600">
                  Edition: July 2026
                </span>
              </p>
            </header>

            <div className="mb-14 rounded-2xl border border-neutral-200 bg-white p-12 text-center shadow-xs md:p-20">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-red-500/10 px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-red-500 uppercase">
                <AlertTriangle className="h-3.5 w-3.5" /> #1 complaint
              </div>
              <h2 className="font-display mb-6 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                "My analytics tool gives me data, not answers"
              </h2>
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600">
                This complaint — in various forms — is one of the most common
                tool frustrations in SaaS communities. Founders and operators
                keep asking for analytics tools that answer &ldquo;what should I
                do next?&rdquo;, not just &ldquo;what happened?&rdquo;
              </p>
              {hasLiveCounts && (
                <div className="mt-8 flex flex-wrap justify-center gap-8">
                  <div className="text-center">
                    <p className="text-5xl text-[#c2410c]">
                      {stats.painPoints.toLocaleString("en-US")}
                    </p>
                    <p className="mt-1 text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                      Pain points in database
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-5xl text-[#c2410c]">
                      {stats.subreddits.toLocaleString("en-US")}
                    </p>
                    <p className="mt-1 text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                      Subreddits covered
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-5xl text-[#c2410c]">
                      {stats.niches.toLocaleString("en-US")}
                    </p>
                    <p className="mt-1 text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                      Pre-mined niches
                    </p>
                  </div>
                </div>
              )}
            </div>

            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The top posts driving this signal
              </h2>
              <div className="space-y-6">
                {topPosts.map((post, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-[#c2410c]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#c2410c] uppercase">
                          {post.subreddit}
                        </span>
                      </div>
                      <span className="text-lg font-semibold text-neutral-900">
                        {post.score}
                      </span>
                    </div>
                    <p className="mb-4 text-xl leading-snug text-neutral-900 italic">
                      {post.title}
                    </p>
                    <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      <Zap className="h-3.5 w-3.5 text-[#c2410c]" />{" "}
                      {post.signal}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Why this complaint matters
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    title: "It's not new, but it's getting louder",
                    desc: "The 'data not answers' complaint keeps returning in SaaS and founder communities. Founders aren't getting less frustrated — they're getting more vocal.",
                  },
                  {
                    title: "Budget signals are embedded",
                    desc: "Many of these posts mention what the poster currently spends on analytics tools. That's switching intent backed by existing budget.",
                  },
                  {
                    title: "The incumbents are vulnerable",
                    desc: "GA4 comes up often in complaints. When the market leader becomes the punchline, there's room for a challenger.",
                  },
                  {
                    title: "It spans every audience segment",
                    desc: "This complaint crosses SaaS founders, marketers, product managers, and developers. A solution that works for one segment can expand to others.",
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

            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Other complaints on our radar
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                Here are other complaints that keep coming up alongside
                analytics:
              </p>
              <div className="space-y-4">
                {[
                  { complaint: "Billing dunning and failed payment recovery" },
                  { complaint: "CRM data entry burden and poor automation" },
                  { complaint: "Customer support ticket tool sprawl" },
                  {
                    complaint:
                      "Integration fatigue — too many disconnected tools",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-baseline gap-4 rounded-xl border border-neutral-200 p-5"
                  >
                    <span className="min-w-[40px] text-lg font-semibold text-[#c2410c]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-lg font-medium text-neutral-800">
                      {item.complaint}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;The complaint that wins the month isn't always the one
                that matters most. But when the same frustration keeps showing
                up across many communities, it's not noise — it's a market
                begging for a better answer.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                Check back next month for the August edition. We'll be tracking
                how these complaints evolve — and whether anyone finally builds
                a solution for the #1 pain point.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <TrendingUp className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Get next month's report{" "}
                <span className="text-[#c2410c]">early</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                ThreddIQ lets you scan these complaint themes in your own niche
                — no waiting for the monthly roundup.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Scan your niche <ArrowRight className="size-4" />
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
