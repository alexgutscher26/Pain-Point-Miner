/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { ArrowRight, BarChart3, PieChart } from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title:
    "We Analyzed 10,000 Reddit Complaints — Here's What SaaS Founders Are Actually Building",
  description:
    "After parsing a fixed April–June 2026 sample of 10,000 Reddit complaints from 200+ SaaS-related subreddits, we found the five categories where founder attention clusters — and the one nobody's building for.",
  path: "/blog/analyzed-10000-reddit-complaints",
});

const summaryStats = [
  { value: "10,000", label: "Reddit complaints analyzed" },
  { value: "200+", label: "SaaS subreddits monitored" },
  { value: "5", label: "Dominant pain categories" },
  { value: "1", label: "Underserved opportunity cluster" },
];

const categories = [
  {
    name: "Billing & Subscription Management",
    pct: "28%",
    desc: "By far the largest cluster. Failed payments, proration confusion, upgrade/downgrade friction, invoice disputes. Every SaaS business deals with billing, and almost none of them enjoy it. Posts here average the highest desperation scores because billing problems lose revenue directly.",
    building: "High — crowded with funded competitors",
  },
  {
    name: "Analytics & Reporting",
    pct: "22%",
    desc: "Too much data, not enough insight. Founders complain about tools that surface vanity metrics instead of actionable signals. The gap between 'what happened' and 'what to do about it' is where most analytics tools fail. GA4 comes up often in complaints.",
    building: "High — crowded space, differentiation is hard",
  },
  {
    name: "CRM & Sales Tools",
    pct: "18%",
    desc: "CRMs are universally loathed but tolerated. Complaints center on data entry burden, poor automation, and the gap between sales and product feedback loops. Founders want lightweight alternatives that don't require a dedicated admin.",
    building: "Medium — incumbents are sticky but vulnerable",
  },
  {
    name: "Customer Support & In-App Communication",
    pct: "15%",
    desc: "Founders building for other SaaS companies are obsessed with support tooling. Ticket management, knowledge bases, chatbots, and user messaging all show strong complaint velocity. The 'too many tools' problem is acute here.",
    building: "Medium-high — growing with AI support agents",
  },
  {
    name: "Dev Tools & Infrastructure Monitoring",
    pct: "12%",
    desc: "Uptime monitoring, logging, and deployment tooling generate fewer total complaints but higher specificity. When a dev tool complaint appears, it almost always includes a budget signal. These users know exactly what they want and how much they'd pay.",
    building: "Medium — entrenched players, small surface area",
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
              <span className="text-neutral-900">Research</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <BarChart3 className="h-3.5 w-3.5" /> Research
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                We analyzed{" "}
                <span className="text-[#c2410c]">10,000 Reddit complaints</span>
                <br className="hidden md:block" />
                here's what SaaS founders are actually building
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                We ran 10,000 raw Reddit complaints from a fixed sample
                collected between April and June 2026 through ThreddIQ's signal
                analysis pipeline. The results show where founder attention was
                concentrated in that sample — and where the biggest gap between
                demand and supply existed.
              </p>
            </header>

            <div className="mb-14 grid grid-cols-2 gap-4 md:grid-cols-4">
              {summaryStats.map((stat, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-xs"
                >
                  <p className="text-4xl text-[#c2410c] md:text-5xl">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs tracking-[0.12em] text-neutral-500 uppercase">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <section className="mb-14">
              <h2 className="font-display mb-6 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The data set
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600 sm:text-lg">
                We pulled 10,000 posts from 200+ SaaS-adjacent subreddits logged
                between April and June 2026. Each post was scored for
                desperation level, budget signal presence, competitor mentions,
                and pain category. Here's what we found.
              </p>

              <aside className="mb-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
                <h2 className="font-mono text-[11px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">
                  Source note
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  This post reports a fixed sample of 10,000 public Reddit posts
                  from 200+ SaaS-related subreddits, dated April–June 2026.
                  Posts were scored for desperation level, budget signal
                  presence, competitor mentions, and pain category. Percentages
                  are shares of that sample, not live ThreddIQ totals. The
                  analysis does not publish its raw dataset or full subreddit
                  query list.
                  {hasLiveCounts ? (
                    <>
                      {" "}
                      Current live database counts:{" "}
                      <strong className="font-semibold text-neutral-900">
                        {stats.painPoints.toLocaleString("en-US")} pain points
                      </strong>{" "}
                      across{" "}
                      <strong className="font-semibold text-neutral-900">
                        {stats.subreddits.toLocaleString("en-US")} subreddits
                      </strong>
                      , plus {stats.niches.toLocaleString("en-US")} pre-mined
                      niches.
                    </>
                  ) : null}{" "}
                  <Link
                    href="/#stats"
                    className="font-medium text-[#c2410c] underline underline-offset-2"
                  >
                    View the live counts
                  </Link>
                  .
                </p>
              </aside>

              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The five pain categories (ranked by volume)
              </h2>
              <div className="space-y-8">
                {categories.map((cat, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-all hover:shadow-sm sm:p-8"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div>
                        <h3 className="font-display mb-1 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                          {i + 1}. {cat.name}
                        </h3>
                        <span className="text-sm font-medium text-neutral-500">
                          {cat.building}
                        </span>
                      </div>
                      <span className="rounded-full bg-[#c2410c]/10 px-4 py-1 text-lg font-semibold text-[#c2410c]">
                        {cat.pct}
                      </span>
                    </div>
                    <p className="text-base leading-relaxed text-neutral-600">
                      {cat.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The underserved opportunity
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                While billing and analytics get the most founder attention, one
                category is conspicuously underserved relative to complaint
                volume:{" "}
                <strong className="text-neutral-900">
                  customer support and in-app communication
                </strong>
                .
              </p>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                Despite representing 15% of the complaints in this sample, fewer
                startups target this category than billing or analytics. The
                complaints are specific, budget-backed, and recurring. Every
                SaaS needs a support stack, and most founders are unhappy with
                theirs.
              </p>
              <div className="rounded-xl border border-[#c2410c]/20 bg-[#c2410c]/5 p-8">
                <p className="text-lg text-neutral-900 italic">
                  "If we had to pick one category to build in based purely on
                  data, it would be customer support tooling. The demand signal
                  is loud, the competition is fragmented, and the switching
                  costs are low."
                </p>
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Key takeaways for founders
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    title: "Red flag markets (billing + analytics)",
                    desc: "These are the most crowded founder targets. Unless you have a genuine breakthrough, you're fighting for attention against dozens of well-funded competitors. The data says demand is high — but so is supply.",
                  },
                  {
                    title: "Green flag (support + communication)",
                    desc: "Less competition, strong demand, and a clear pain narrative. Support tools also benefit from AI tailwinds — incumbents are slow to adapt.",
                  },
                  {
                    title: "Don't ignore dev tools",
                    desc: "Lower volume but higher conversion potential. Dev tool buyers arrive with budget pre-approved. A single well-executed tool can be a million-dollar business with 50 customers.",
                  },
                  {
                    title: "General CRMs are a trap",
                    desc: "The 18% CRM complaint share is real, but the incumbents (Salesforce, HubSpot) are entrenched. Better to build for a CRM sub-niche — proposal management, contact enrichment, pipeline visualization — than compete head-on.",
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
                &ldquo;The data doesn't tell you what to build. It tells you
                what people are frustrated enough to write about. The difference
                between a good idea and a bad one is whether that frustration
                comes with a wallet attached.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                This analysis was powered by ThreddIQ's signal engine. Want to
                run this same analysis on your specific niche? Every ThreddIQ
                account surfaces these categories automatically.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <PieChart className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Run your own{" "}
                <span className="text-[#c2410c]">data analysis</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                {hasLiveCounts
                  ? `ThreddIQ automatically categorizes, scores, and surfaces pain points across ${stats.subreddits.toLocaleString("en-US")} subreddits and ${stats.painPoints.toLocaleString("en-US")} pain points in its current database. See the data for your market.`
                  : "ThreddIQ automatically categorizes, scores, and surfaces pain points across public subreddits. See the data for your market."}
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Analyze Your Market <ArrowRight className="size-4" />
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
