import type { Metadata } from "next";
import { ArrowRight, Check, FileCode2 } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { Pricing } from "@/components/landing/Pricing";
import { FAQ } from "@/components/landing/FAQ";
import { FinalCTA } from "@/components/landing/FinalCTA";
import {
  GridSection,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { TrackedLink } from "@/components/observability/TrackedLink";
import { FunnelPageView } from "@/components/observability/FunnelPageView";
import { cn } from "@/lib/utils";
import { LTD_PRICING } from "@/lib/ltd-pricing";
import { constructMetadata, constructOgImageUrl } from "@/lib/seo";

const PRICING_DESCRIPTION = `Pay once. Mine customer demand forever. ${LTD_PRICING.founder.name} ($${LTD_PRICING.founder.priceUsd}) and ${LTD_PRICING.professional.name} ($${LTD_PRICING.professional.priceUsd}) lifetime deals with monthly scan credits, AI build specs for every idea, and a 14-day 100% money-back guarantee.`;

export const metadata: Metadata = constructMetadata({
  title: "Pricing — Lifetime Deal",
  description: PRICING_DESCRIPTION,
  path: "/pricing",
  ogImage: constructOgImageUrl({
    title: "ThreddIQ 2.0 Lifetime Deal",
    description: `Pay once. ${LTD_PRICING.founder.name} $${LTD_PRICING.founder.priceUsd} · ${LTD_PRICING.professional.name} $${LTD_PRICING.professional.priceUsd}. Monthly scan credits for life. 14-day money-back guarantee.`,
    badge: "Pricing",
    category: "Lifetime Deal",
  }),
});

const REASSURANCE = [
  "Pay once · No monthly subscriptions",
  "14-day 100% money-back guarantee",
  "Instant activation after checkout",
];

export default function PricingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <FunnelPageView event="pricing_view" />
      <Header />
      <main className="flex w-full flex-col">
        {/* Hero */}
        <GridSection
          className="border-b-0"
          overlay={
            <div
              aria-hidden
              className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            />
          }
        >
          <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-16 pb-16 text-center sm:px-12">
            <span className="animate-slide-up-fade flex divide-x divide-neutral-300 rounded-full border border-neutral-300 bg-white text-xs font-medium drop-shadow-xs">
              <span className="py-1.5 pr-2.5 pl-4 text-neutral-800">
                ThreddIQ 2.0 · Lifetime Deal pricing
              </span>
              <span className="flex items-center gap-1.5 py-1.5 pr-3 pl-2.5 text-neutral-500">
                No monthly subscriptions
              </span>
            </span>

            <h1
              className="animate-slide-up-fade font-display mt-5 max-w-[840px] text-center text-4xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-5xl"
              style={{ animationDelay: "100ms" }}
            >
              Pay once. Mine customer demand forever.
            </h1>

            <p
              className="animate-slide-up-fade mt-5 max-w-2xl text-base text-pretty text-neutral-600 sm:text-xl"
              style={{ animationDelay: "200ms" }}
            >
              Pay once for lifetime access. Your monthly scan credits refresh
              automatically every month, for life. Zero recurring invoices.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <TrackedLink
                href="/sign-up?plan=founder-ltd"
                event="upgrade_clicked"
                properties={{ plan: "founder", location: "pricing_hero" }}
                className={cn(primaryBtn, "h-10")}
              >
                {`Claim ${LTD_PRICING.founder.name} ($${LTD_PRICING.founder.priceUsd})`}
              </TrackedLink>
              <TrackedLink
                href="/sign-up?plan=professional-ltd"
                event="upgrade_clicked"
                properties={{ plan: "professional", location: "pricing_hero" }}
                className={cn(secondaryBtn, "h-10")}
              >
                {`Claim ${LTD_PRICING.professional.name} ($${LTD_PRICING.professional.priceUsd})`}
                <ArrowRight className="size-4" />
              </TrackedLink>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-500">
              {REASSURANCE.map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <Check
                    className="size-3.5 text-[#1c6b30]"
                    strokeWidth={2.5}
                  />
                  {item}
                </span>
              ))}
            </div>

            {/* New in 2.0 callout */}
            <div className="animate-slide-up-fade mt-10 flex w-full max-w-2xl flex-col items-start gap-4 rounded-xl border border-orange-200 bg-orange-50/60 p-4 text-left sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-black/5 bg-orange-400 text-neutral-900">
                  <FileCode2 className="size-4" strokeWidth={2.25} />
                </span>
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    New in 2.0: a build spec for every idea
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                    Copy a tailored 16-section spec into Cursor, Claude,
                    ChatGPT, or Codex, or download it as Markdown. Included with
                    every plan.
                  </p>
                </div>
              </div>
              <TrackedLink
                href="/sample-report"
                event="cta_clicked"
                properties={{
                  location: "pricing_hero",
                  target: "sample_report",
                }}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-neutral-900 underline decoration-neutral-400 underline-offset-4 transition-colors hover:text-[#c2410c]"
              >
                See a sample report
                <ArrowRight className="size-3.5" />
              </TrackedLink>
            </div>
          </div>
        </GridSection>

        {/* Plans, comparison table, and trust strip */}
        <Pricing showHeader={false} />

        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
