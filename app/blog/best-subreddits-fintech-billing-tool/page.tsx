/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { ArrowRight, DollarSign, CreditCard, Zap } from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "Best Subreddits for Validating a Fintech or Billing Tool Idea",
  description:
    "The highest-signal subreddits for fintech and billing tool validation — where finance professionals, founders, and operators complain about payment processing, invoicing, and subscription management.",
  path: "/blog/best-subreddits-fintech-billing-tool",
});

const fintechSubs = [
  {
    name: "r/fintech",
    desc: "The central hub for fintech professionals. Discussions cover payment rails, regulatory friction, banking APIs, and embedded finance. High concentration of people who understand the space deeply — their complaints are detailed and actionable.",
    focus: "Payments, APIs, compliance, banking",
    score: "10/10",
  },
  {
    name: "r/SaaS",
    desc: "SaaS founders complain about billing constantly. Stripe fees, dunning management, invoice generation, revenue recognition — every operational billing pain shows up here. These are people who will pay to never think about billing again.",
    focus: "Subscription billing, invoicing, dunning",
    score: "9/10",
  },
  {
    name: "r/smallbusiness",
    desc: "Owner-operators who handle their own billing. They want tools that 'just work' without enterprise complexity. Their complaints are cost-sensitive and practical — perfect for validating simple billing solutions.",
    focus: "Invoicing, payment processing, accounting",
    score: "8/10",
  },
  {
    name: "r/stripe",
    desc: "A dedicated community of Stripe users who post about every edge case, limitation, and frustration. If Stripe doesn't do something natively, someone in this sub has hacked around it — and that hack is a feature request.",
    focus: "Payment gateways, webhooks, fraud",
    score: "9/10",
  },
  {
    name: "r/Bookkeeping",
    desc: "Bookkeepers deal with billing messes all day. Their complaints about reconciliation, categorization, and client payment follow-ups are a roadmap for any billing or accounting tool.",
    focus: "Reconciliation, categorization, reporting",
    score: "7/10",
  },
  {
    name: "r/Accounting",
    desc: "Accountants who work with multiple clients see the full spectrum of billing failures. Their pain points are experienced across dozens of businesses — multiply every complaint by 50 clients and you see the market size.",
    focus: "Compliance, reporting, audit trails",
    score: "7/10",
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
                <CreditCard className="h-3.5 w-3.5" /> Industry Deep-Dive
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                The best subreddits for validating a{" "}
                <span className="text-[#c2410c]">fintech or billing tool</span>{" "}
                idea
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Billing and fintech tools solve high-stakes problems — payment
                failures lose revenue, compliance gaps invite audits, bad UX
                costs customers. Here's where to find the people living those
                problems every day.
              </p>
            </header>

            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The top subreddits for billing and fintech signals
              </h2>
              <p className="mb-10 text-base leading-relaxed text-neutral-600 sm:text-lg">
                These communities consistently surface high-desperation,
                budget-backed complaints about payment processing, billing
                systems, and financial tools.
              </p>
              <div className="space-y-8">
                {fintechSubs.map((sub, i) => (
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
                Top billing pain points showing up right now
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                Based on current Reddit signal volume, these are the billing and
                fintech problems generating the most high-desperation posts:
              </p>
              <div className="space-y-4">
                {[
                  {
                    pain: "Subscription management complexity",
                    context:
                      "Proration, upgrades, downgrades, failed payments — tools handle these poorly and customers feel the friction directly.",
                  },
                  {
                    pain: "International payment and tax compliance",
                    context:
                      "Sales tax, VAT, currency conversion — expanding globally means multiplying billing complexity, and current tools fall short.",
                  },
                  {
                    pain: "Revenue recognition and reporting",
                    context:
                      "ASC 606 compliance, deferred revenue tracking, MRR calculations that actually match bank statements.",
                  },
                  {
                    pain: "Dunning and failed payment recovery",
                    context:
                      "Tools either automate nothing or automate everything, leaving no room for nuanced customer communication.",
                  },
                  {
                    pain: "Invoice customization and delivery",
                    context:
                      "Enterprise clients want branded invoices, specific formats, and automated delivery — most billing tools treat this as an afterthought.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-baseline gap-4 rounded-xl border border-neutral-200 p-5"
                  >
                    <span className="min-w-[200px] font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      {item.pain}
                    </span>
                    <span className="text-lg font-medium text-neutral-800">
                      {item.context}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Niche fintech communities worth tracking
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    title: "r/plaid",
                    desc: "Plaid users post about connection issues, data quality, and authentication friction. Every complaint is a signal about the broader open-banking ecosystem.",
                  },
                  {
                    title: "r/PaymentProcessing",
                    desc: "Merchants and developers discuss gateway options, rate negotiation, and fraud prevention. High-density budget signal community.",
                  },
                  {
                    title: "r/defi",
                    desc: "DeFi users complain about gas fees, UX complexity, and protocol risks. Smaller audience but extremely high signal quality for Web3 fintech ideas.",
                  },
                  {
                    title: "r/personalfinance",
                    desc: "Consumer-side pain points. Not directly B2B, but the frustrations consumers express often mirror what SMBs experience — and SMB tools are where the money is.",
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
                &ldquo;Billing is the last thing anyone wants to think about —
                which means the people who are thinking about it are already
                desperate. A post in r/SaaS about dunning emails is worth ten
                posts in r/startups about invoicing features. Follow the money
                pain.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                For a complete list of industry-by-industry subreddits, visit
                our{" "}
                <Link
                  href="/resources/best-subreddits-by-industry"
                  className="font-medium text-[#c2410c] underline underline-offset-4 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  Best Subreddits by Industry
                </Link>{" "}
                guide.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <DollarSign className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Find billing pain points{" "}
                <span className="text-[#c2410c]">automatically</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                ThreddIQ scans fintech and billing subreddits around the clock.
                Get alerted when someone describes exactly the billing problem
                you're trying to solve.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Monitor Fintech Signals <ArrowRight className="size-4" />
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
