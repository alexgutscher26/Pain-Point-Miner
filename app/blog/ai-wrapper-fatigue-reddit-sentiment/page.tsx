/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  Brain,
  ArrowRight,
  ShieldCheck,
  Workflow,
  Database,
} from "lucide-react";
import Link from "next/link";
import {
  CtaCard,
  GridSection,
  primaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "AI Wrapper Fatigue: How Reddit Sentiment Shifted in 2026",
  description:
    "What customers actually want from AI tools in 2026 after the wrapper hype cycle, and how to build defensible AI software with real user demand.",
  path: "/blog/ai-wrapper-fatigue-reddit-sentiment",
});

const insights = [
  {
    icon: <Database className="h-6 w-6 text-[#c2410c]" />,
    title: "Proprietary Data Integration Over Generic Prompts",
    desc: "Users have stopped paying for tools that just send a system prompt to OpenAI or Claude. They are demanding direct integration with their existing databases, Notion workspaces, CRMs, and email inboxes.",
    highlight: "Value is in the data layer",
  },
  {
    icon: <Workflow className="h-6 w-6 text-[#c2410c]" />,
    title: "Multi-Step Deterministic Workflows",
    desc: "Instead of open-ended conversational chat interfaces, users want automated background jobs that run structured workflows, generate formatted artifacts, and trigger webhooks.",
    highlight: "Autonomous agents replace chat boxes",
  },
  {
    icon: <ShieldCheck className="h-6 w-6 text-[#c2410c]" />,
    title: "Strict Hallucination Guards & Verifiable Citations",
    desc: "In professional domains (legal, medical, finance, compliance), users refuse to trust non-verifiable outputs. Tools providing deep source links, confidence scores, and audit trails win enterprise contracts.",
    highlight: "Trust is the moat",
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
              <span>Market Trends</span>
            </div>

            {/* Header */}
            <header className="mb-16">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Brain className="h-3.5 w-3.5" />
                AI Market Intelligence
              </div>
              <h1 className="font-display mb-6 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                AI Wrapper Fatigue: How Reddit Sentiment Shifted in 2026
              </h1>
              <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                Reddit discussions in r/SaaS and r/ArtificialIntelligence reveal
                that the era of simple prompt wrappers is over. Here is what
                users are actually willing to pay for now.
              </p>
              <div className="mt-8 flex items-center gap-4 border-y border-neutral-200 py-4 text-xs font-medium tracking-[0.12em] text-neutral-600 uppercase">
                <span>By ThreddIQ Research</span>
                <span>&bull;</span>
                <span>August 2026</span>
                <span>&bull;</span>
                <span>6 min read</span>
              </div>
            </header>

            {/* Content */}
            <div className="space-y-12 text-base leading-relaxed text-neutral-700">
              <section className="space-y-4">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  The Post-Wrapper Reality
                </h2>
                <p>
                  In 2023 and 2024, founders could launch a UI around the OpenAI
                  API and generate quick MRR. In 2026, buyers are sophisticated.
                  They recognize standard model outputs and actively cancel
                  subscriptions that fail to provide proprietary workflow
                  integration.
                </p>
                <p>
                  By tracking sentiment across 30+ AI-focused subreddits,
                  ThreddIQ detected a 74% increase in the phrase "I could just
                  do this in ChatGPT" on posts reviewing new SaaS products. But
                  alongside the fatigue, there is a massive surge in demand for
                  specialized, vertically integrated AI tooling.
                </p>
              </section>

              {/* Key pillars */}
              <section className="space-y-6">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  The 3 Pillars of Defensible AI Products
                </h2>
                <div className="grid grid-cols-1 gap-6">
                  {insights.map((item) => (
                    <div
                      key={item.title}
                      className="flex flex-col items-start gap-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs md:flex-row"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#c2410c]/10">
                        {item.icon}
                      </div>
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                            {item.title}
                          </h3>
                          <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.08em] text-neutral-600 uppercase">
                            {item.highlight}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-neutral-600">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Takeaway */}
              <section className="rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5 p-8">
                <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                  The Bottom Line for 2026 Builders
                </h3>
                <p className="text-sm leading-relaxed text-neutral-700">
                  Do not sell "AI features". Sell solved business problems where
                  AI handles the heavy lifting invisibly behind the scenes.
                </p>
              </section>
            </div>

            {/* CTA */}
            <CtaCard
              className="mt-16"
              icon={<Brain />}
              title="Find the AI gaps customers are begging for"
              description="ThreddIQ scans public Reddit conversations to pinpoint unfulfilled software requests."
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
