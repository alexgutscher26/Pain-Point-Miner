/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  AlertTriangle,
  Zap,
  ShieldAlert,
  BarChart3,
  DollarSign,
  Settings2,
  Trash2,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "Why SaaS Founders Can't Stop Bleeding Users",
  description:
    "We ran customer churn feedback through a structured frustration analysis, distilled into the top five reasons users actually leave.",
  path: "/blog/why-saas-founders-cant-stop-bleeding-users",
});

const frustrations = [
  {
    title: "Navigating legal risks of cold outreach",
    severity: "7/10",
    icon: <ShieldAlert className="h-6 w-6 text-red-500" />,
    description:
      "Founders hitting commercial messaging walls. Compliance concerns around GDPR and CAN-SPAM make cold outreach feel like a legal minefield. High willingness to pay for a solution, existing tools are being used—but none fully solve it. TAM is undefined, scaling is the challenge.",
  },
  {
    title: "B2B SaaS sales and marketing remains difficult",
    severity: "7/10",
    icon: <BarChart3 className="h-6 w-6 text-blue-500" />,
    description:
      "The B2B sales cycle is still grueling. Low-cost, low-touch CRMs struggle with enterprise complexity. Founders want contracts for long-term revenue but the tooling doesn't match the ambition. Efficiency is the unlocked opportunity.",
  },
  {
    title: "Low SaaS pricing attracts unqualified, feature-requesting leads",
    severity: "7/10",
    icon: <DollarSign className="h-6 w-6 text-green-500" />,
    description:
      "Pricing low doesn't just hurt margins—it attracts the wrong customers. These users churn faster, demand more, and expect custom features at commodity prices. A $200 ACV buyer behaves very differently than a $2,000 one.",
  },
  {
    title: "SaaS products lack needed customization and flexibility",
    severity: "7/10",
    icon: <Settings2 className="h-6 w-6 text-purple-500" />,
    description:
      "Customers are immediately requesting customizations that the product doesn't support. They're not asking for luxury—they need their unique business processes to work. Generic platforms lose to tailored workflows.",
  },
  {
    title: "SaaS cancellation processes are often intentionally difficult",
    severity: "7/10",
    icon: <Trash2 className="h-6 w-6 text-orange-500" />,
    description:
      "Many SaaS companies deploy dark patterns at cancellation. Multi-step processes, buried buttons, mandatory calls—users know when they're being trapped, and they tell everyone. This is the fastest way to turn churn into reputation damage.",
  },
];

export default async function BlogPost() {
  const stats = await getLandingStats();
  const hasLiveCounts = stats.painPoints > 0 && stats.subreddits > 0;
  const statCards = [
    {
      label: "Core frustrations",
      value: "5",
      sub: "Common reasons users leave",
    },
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
                href="/resources/best-subreddits-by-industry"
                className="transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Resources
              </Link>
              <span className="text-neutral-300">/</span>
              <span className="text-neutral-900">Churn Analysis</span>
            </div>

            {/* Hero */}
            <header className="mb-12">
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Why SaaS founders <br className="hidden md:block" />
                can&apos;t stop{" "}
                <span className="text-[#c2410c]">bleeding users</span>
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                We ran customer churn feedback from Thematic&apos;s SaaS Churn
                research through a structured frustration analysis, distilled
                into the top five reasons users actually leave. The findings are
                blunt. And most of them are fixable.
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

            {/* Intro Body */}
            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The five frustrations
              </h2>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                Every frustration in our analysis scored a 7 out of 10 on
                severity—not catastrophic, but consistently painful. That&apos;s
                actually more dangerous than a single 10/10 crisis. These are
                the slow bleeds.
              </p>
            </section>

            {/* Frustrations List */}
            <section className="mb-16 space-y-12">
              {frustrations.map((item, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-10 md:flex-row md:items-start"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-neutral-800">
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <div className="mb-4 flex items-center gap-4">
                      <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {i + 1}. {item.title}
                      </h3>
                      <span className="flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-red-500 uppercase">
                        <AlertTriangle className="h-3 w-3" />
                        {item.severity}
                      </span>
                    </div>
                    <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </section>

            {/* Quote */}
            <div className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;They only ask us to go. We only count the ways we made it
                hard for them to leave.&rdquo;
              </blockquote>
            </div>

            {/* Signal Section */}
            <section className="mb-16 grid gap-16 md:grid-cols-2">
              <div>
                <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  What the signals are really saying
                </h2>
                <p className="mb-10 text-base leading-relaxed text-neutral-600 sm:text-lg">
                  Across all five frustrations, three underlying signals repeat
                  themselves. Customers have high willingness to
                  pay—they&apos;re not leaving because SaaS is too expensive.
                  They&apos;re leaving because the experience doesn&apos;t
                  justify the cost.
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    "High willingness to pay",
                    "Existing tools already in use",
                    "No clear TAM leader",
                    "Scaling is the gap",
                    "Feature mismatch",
                    "Trust erosion at cancellation",
                  ].map((signal) => (
                    <div
                      key={signal}
                      className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 text-[13px] font-medium text-neutral-700 shadow-xs"
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-[#c2410c]" />
                      {signal}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-center rounded-2xl rounded-[40px] border border-neutral-200 bg-white p-10 shadow-xs">
                <p className="text-lg leading-relaxed text-neutral-600 italic md:text-xl">
                  &ldquo;The market isn&apos;t lacking demand. It&apos;s lacking
                  products that grow with their customers. The founders who win
                  are the ones who price for the customer they want, build
                  flexibility in from day one, and make it embarrassingly easy
                  to cancel—because customers who leave cleanly often come
                  back.&rdquo;
                </p>
              </div>
            </section>

            {/* Pricing Trap */}
            <section className="mb-16 rounded-2xl border border-[#c2410c]/10 bg-orange-50/50 p-6 sm:p-10">
              <div className="max-w-3xl">
                <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  The B2B pricing trap
                </h2>
                <p className="mb-8 text-base leading-relaxed text-neutral-600 sm:text-lg">
                  Frustrations three and four are deeply linked. When you price
                  at $200/month, you attract buyers with $200/month
                  expectations. Those buyers then request features that would
                  only make sense at $2,000/month.
                </p>
                <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                  Your roadmap gets pulled in a direction that serves the wrong
                  segment—and your best-fit customers churn because the product
                  drifted away from them.
                  <br />
                  <br />
                  Our analysis found{" "}
                  <span className="font-semibold text-neutral-900">
                    $200 ACV
                  </span>{" "}
                  and{" "}
                  <span className="font-semibold text-neutral-900">
                    $2,000 ACV
                  </span>{" "}
                  behavior diverging sharply. High-user accounts with many
                  products locked into annual contracts require dedicated
                  sales—yet most SaaS tooling treats them the same as a
                  single-seat starter.
                </p>
              </div>
            </section>

            {/* What to do about it */}
            <section className="mb-16">
              <h2 className="font-display mb-12 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                What to do about it
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    title: "Price for your ideal customer",
                    desc: "Not your easiest customer. High-intent users deserve premium attention.",
                  },
                  {
                    title: "Build a compliance layer",
                    desc: "Cold outreach tooling needs built-in GDPR/CAN-SPAM safety by default.",
                  },
                  {
                    title: "Audit your cancellation flow",
                    desc: "Like a regulator would. Then fix it. Transparency builds long-term trust.",
                  },
                  {
                    title: "Offer configurability",
                    desc: "Focus on the contract level, not just the settings level. Workflows must adapt.",
                  },
                  {
                    title: "Separate your pipelines",
                    desc: "Enterprise and SMB tracks need different tooling and different focus levels.",
                  },
                ].map((task, i) => (
                  <div
                    key={i}
                    className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-10 shadow-xs transition-all"
                  >
                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#c2410c]/10 text-[#c2410c]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h4 className="font-display mb-4 text-base leading-snug font-medium text-pretty text-neutral-900 sm:text-lg">
                      {task.title}
                    </h4>
                    <p className="text-sm leading-relaxed text-neutral-600">
                      {task.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Conclusion */}
            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                Churn isn&apos;t a product problem or a pricing problem in
                isolation. It&apos;s a fit problem. The companies that solve it
                aren&apos;t the ones with the most features—they're the ones who
                made every friction point feel intentional rather than
                accidental.
              </p>
              <div className="mt-12 text-xs font-medium tracking-[0.12em] text-neutral-500 uppercase">
                Analysis sourced from Thematic SaaS Churn research.
              </div>
            </section>

            {/* CTA */}
            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <Zap className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Find your high-intent{" "}
                <span className="text-[#c2410c]">opportunities</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                Stop guessing what customers want. Use ThreddIQ to mine Reddit
                for real-world pain points and build a product that retains
                users.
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
