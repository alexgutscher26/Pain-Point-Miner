/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { Compass, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import {
  CtaCard,
  GridSection,
  primaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "How to Spot $10k/mo Micro-SaaS Niches Hiding in Plain Sight",
  description:
    "A proven playbook for finding boring, high-margin B2B software ideas in professional subreddits with low churn and zero VC competition.",
  path: "/blog/finding-high-intent-b2b-micro-saas-niches",
});

const nicheCriteria = [
  {
    title: "1. Industry-Specific Compliance & Regulatory Changes",
    desc: "Every time a government mandate or state compliance rule updates (OSHA, HIPAA, GDPR, local tax laws), existing enterprise software takes 18 months to adapt. Micro-SaaS founders build focused solutions in 3 weeks and capture desperate niche buyers.",
    examples: "r/tax, r/legaladvice, r/smallbusiness",
  },
  {
    title: "2. The 'Excel Sheet with 50 Tabs' Syndrome",
    desc: "When business owners post asking how to automate formulas in massive Google Sheets or Excel workbooks, they are telling you they have outgrown spreadsheets but cannot afford a $50k enterprise ERP. That gap is a $10k/mo SaaS product.",
    examples: "r/excel, r/logistics, r/supplychain",
  },
  {
    title: "3. Fragmented Local Service Operations",
    desc: "HVAC contractors, commercial cleaning crews, and property managers do not want generic CRMs. They want dispatch software, route optimization, and customer SMS review collection tailored to their exact workflow.",
    examples: "r/sweatystartup, r/HVAC, r/commercialcleaning",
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
            {/* Breadcrumb */}
            <div className="mb-8 flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-neutral-600 uppercase">
              <Link
                href="/blog"
                className="transition-colors hover:text-[#c2410c] focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Blog
              </Link>
              <span>/</span>
              <span>Micro-SaaS</span>
            </div>

            {/* Header */}
            <header className="mb-16">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Compass className="h-3.5 w-3.5" />
                Niche Discovery Playbook
              </div>
              <h1 className="font-display mb-6 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                How to Spot $10k/mo Micro-SaaS Niches Hiding in Plain Sight
              </h1>
              <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                The most profitable indie software businesses are rarely flashy
                consumer apps. They are boring B2B workflow automations
                discovered in niche professional communities.
              </p>
              <div className="mt-8 flex items-center gap-4 border-y border-neutral-200 py-4 text-xs font-medium tracking-[0.12em] text-neutral-600 uppercase">
                <span>By ThreddIQ Research</span>
                <span>&bull;</span>
                <span>August 2026</span>
                <span>&bull;</span>
                <span>8 min read</span>
              </div>
            </header>

            {/* Content */}
            <div className="space-y-12 text-base leading-relaxed text-neutral-700">
              <section className="space-y-4">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  Why 'Boring' Is Where Bootstrappers Win
                </h2>
                <p>
                  Venture-backed startups compete for billion-dollar TAMs like
                  CRM, email marketing, and general project management. Indie
                  founders, on the other hand, build sustainable wealth by
                  dominating narrow, underserved verticals with 500 to 2,000
                  potential customers who eagerly pay $49–$199/month.
                </p>
                <p>
                  The best place to find these verticals is not TechCrunch or
                  Product Hunt—it is in subreddits where professionals vent
                  about the everyday clunkiness of their operational tools.
                </p>
              </section>

              {/* Criteria Cards */}
              <section className="space-y-6">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  3 Signals of a Goldmine Niche
                </h2>
                <div className="grid grid-cols-1 gap-6">
                  {nicheCriteria.map((item) => (
                    <div
                      key={item.title}
                      className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                    >
                      <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-neutral-600">
                        {item.desc}
                      </p>
                      <div className="flex items-center gap-2 pt-2 text-xs font-medium text-[#c2410c]">
                        <span>Target subreddits:</span>
                        <span className="font-mono">{item.examples}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Checklist */}
              <section className="rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5 p-8">
                <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                  The 4-Step Validation Checklist
                </h3>
                <ul className="space-y-3 text-sm font-medium text-neutral-700">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#c2410c]" />
                    <span>
                      Can users quantify the money or hours this problem costs
                      them?
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#c2410c]" />
                    <span>
                      Are they already paying for imperfect software or manual
                      workarounds?
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#c2410c]" />
                    <span>
                      Can you reach 50 potential buyers directly in public
                      communities?
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#c2410c]" />
                    <span>
                      Is the market size large enough for $10k MRR but too small
                      for Salesforce or Oracle?
                    </span>
                  </li>
                </ul>
              </section>
            </div>

            {/* CTA */}
            <CtaCard
              className="mt-16"
              icon={<Compass />}
              title="Find your next micro-SaaS in minutes"
              description={
                hasLiveCounts
                  ? `ThreddIQ mines ${stats.subreddits.toLocaleString("en-US")} subreddits in its current index to surface high-converting B2B software ideas backed by real demand.`
                  : "ThreddIQ mines public subreddits to surface high-converting B2B software ideas backed by real demand."
              }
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
