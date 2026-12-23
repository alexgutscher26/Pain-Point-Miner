/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import {
  CtaCard,
  GridSection,
  primaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title:
    "Automating User Research: From 20 Hours of Calls to 2 Minutes of AI Mining",
  description:
    "How modern founders and product managers use automated semantic intelligence to validate customer pain points without cold outreach.",
  path: "/blog/automating-user-research-with-ai-scrapers",
});

const comparison = [
  {
    feature: "Time to First 50 Data Points",
    manual: "3–4 weeks of calendar scheduling & cold DMs",
    automated: "90 seconds of AI semantic extraction",
  },
  {
    feature: "Customer Bias Risk",
    manual: "High — people say what sounds polite on Zoom",
    automated: "Zero — organic, unprompted venting in public forums",
  },
  {
    feature: "Sample Size",
    manual: "10–15 customer interviews",
    automated: "Categorized threads & comment trees from your scan",
  },
  {
    feature: "Willingness to Pay Signal",
    manual: "Hypothetical ('Would you buy this?')",
    automated: "Historical ('I spent $3k on tool X and it broke')",
  },
];

export default function BlogPost() {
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
              <span>Product Discovery</span>
            </div>

            {/* Header */}
            <header className="mb-16">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Continuous Customer Discovery
              </div>
              <h1 className="font-display mb-6 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Automating User Research: From 20 Hours of Calls to 2 Minutes of
                AI Mining
              </h1>
              <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                Why product teams are replacing slow, biased customer discovery
                calls with real-time semantic mining across Reddit discussions.
              </p>
              <div className="mt-8 flex items-center gap-4 border-y border-neutral-200 py-4 text-xs font-medium tracking-[0.12em] text-neutral-600 uppercase">
                <span>By ThreddIQ Research</span>
                <span>&bull;</span>
                <span>August 2026</span>
                <span>&bull;</span>
                <span>5 min read</span>
              </div>
            </header>

            {/* Content */}
            <div className="space-y-12 text-base leading-relaxed text-neutral-700">
              <section className="space-y-4">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  The 'Mom Test' Problem on Zoom
                </h2>
                <p>
                  Traditional user research tells you to get on 20 Zoom calls.
                  But every founder who has done this knows the trap: people are
                  naturally agreeable. When you ask if they would use your app,
                  they say "Yes, that looks amazing!"—and then never convert
                  when you launch.
                </p>
                <p>
                  When people post on Reddit, they are not trying to be polite.
                  They are angry, exhausted, and desperately asking their peers
                  for recommendations. That is where raw, unfiltered product
                  truth lives.
                </p>
              </section>

              {/* Table */}
              <section className="space-y-6">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  Manual Interviews vs. AI Semantic Mining
                </h2>
                <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-neutral-50 font-mono text-xs text-neutral-500 uppercase">
                      <tr>
                        <th className="p-4">Dimension</th>
                        <th className="p-4 text-neutral-500">Manual Calls</th>
                        <th className="p-4 text-[#c2410c]">ThreddIQ Mining</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {comparison.map((row) => (
                        <tr
                          key={row.feature}
                          className="hover:bg-neutral-50/50"
                        >
                          <td className="p-4 font-medium text-neutral-900">
                            {row.feature}
                          </td>
                          <td className="p-4 text-neutral-600">{row.manual}</td>
                          <td className="bg-[#c2410c]/5 p-4 font-semibold text-neutral-900">
                            {row.automated}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* How to use both */}
              <section className="rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5 p-8">
                <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                  The Hybrid Discovery Engine
                </h3>
                <p className="text-sm leading-relaxed text-neutral-700">
                  Use automated semantic mining first to detect recurring
                  clusters, exact competitor frustrations, and market urgency.
                  Then, if needed, reach out to authors of high-signal comments
                  with questions tailored to their exact situation.
                </p>
              </section>
            </div>

            {/* CTA */}
            <CtaCard
              className="mt-16"
              icon={<Sparkles />}
              title="Run your first semantic customer search"
              description="Enter your niche or competitor name and extract structured pain points in seconds."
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
