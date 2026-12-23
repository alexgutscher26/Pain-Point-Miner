"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Layers,
  Lock,
  ShieldCheck,
  Tag,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { trackFunnelEvent } from "@/lib/analytics";
import {
  LTD_PRICING,
  LTD_UPGRADE_USD,
  getMonthlyScanSummary,
  getScanCreditCostSummary,
} from "@/lib/ltd-pricing";
import { GridSection, iconTile, primaryBtn, secondaryBtn } from "./primitives";

const FOUNDER = LTD_PRICING.founder;
const PRO = LTD_PRICING.professional;

const COMPARISON_ROWS = [
  {
    feature: "Monthly scan credits",
    founder: `${FOUNDER.monthlyCredits} credits / month`,
    pro: `${PRO.monthlyCredits} credits / month`,
  },
  {
    feature: "Scans covered per month",
    founder: `Up to ${getMonthlyScanSummary("founder")}`,
    pro: `Up to ${getMonthlyScanSummary("professional")}`,
  },
  { feature: "Subreddits per scan", founder: "Up to 10", pro: "Unlimited" },
  {
    feature: "AI opportunity scoring (0–100)",
    founder: "Included",
    pro: "Included",
  },
  {
    feature: "Willingness-to-pay detection",
    founder: "Included",
    pro: "Included",
  },
  {
    feature: "Data export formats",
    founder: "CSV, JSON, Notion",
    pro: "CSV, JSON, Notion",
  },
  {
    feature: "Outbound webhooks on scan completion",
    founder: "—",
    pro: "Signed webhooks",
  },
  {
    feature: "Build spec for your AI coding agent",
    founder: "Included (Copy + .md)",
    pro: "Included (Copy + .md)",
  },
  {
    feature: "Tailored domain blueprint per idea",
    founder: "Included",
    pro: "Included",
  },
  {
    feature: "BYOK — Bring Your Own AI Key (OpenRouter)",
    founder: "Included",
    pro: "Included",
  },
  { feature: "Trend velocity engine", founder: "—", pro: "Included" },
  {
    feature: "Top-up credit discount",
    founder: "20% lifetime off",
    pro: "40% lifetime off",
  },
];

const TRUST = [
  {
    icon: ShieldCheck,
    tint: "bg-green-400 text-green-900",
    title: "14-day money-back",
    desc: "Not satisfied? Get 100% refund, no questions asked.",
  },
  {
    icon: Lock,
    tint: "bg-blue-400 text-blue-900",
    title: "Bank-grade security",
    desc: "Powered by Stripe 256-bit encrypted checkout.",
  },
  {
    icon: Zap,
    tint: "bg-orange-400 text-neutral-900",
    title: "Instant activation",
    desc: "Lifetime access unlocks after checkout.",
  },
];

const FOUNDER_ALLOWANCE = [
  {
    label: `${FOUNDER.monthlyCredits} scan credits / month, refreshed monthly for life`,
    highlight: true,
  },
  {
    label: `Covers up to ${getMonthlyScanSummary("founder")} scans / month`,
  },
  { label: "20% permanent discount on extra credit top-ups" },
];

const FOUNDER_PERKS = [
  {
    label:
      "Tailored 16-section build spec for your AI coding agent (Copy + .md)",
    highlight: true,
  },
  { label: "Deep pain-point extraction & clustering" },
  {
    label:
      "Bring your own OpenRouter AI key (waives your monthly scan credit limit)",
  },
  { label: "Notion export for every report" },
  { label: "Subreddit activity heatmaps & sentiment" },
  { label: "Early access to upcoming niche scrapers" },
  { label: "Exclusive Founder badge on your account" },
  {
    label: `Upgrade to ${PRO.name} for $${LTD_UPGRADE_USD} difference anytime`,
  },
];

const PRO_ALLOWANCE = [
  {
    label: `${PRO.monthlyCredits} scan credits / month, refreshed monthly for life`,
    highlight: true,
  },
  {
    label: `Covers up to ${getMonthlyScanSummary("professional")} scans / month`,
    highlight: true,
  },
  {
    label: "40% permanent discount on extra credit top-ups",
    highlight: true,
  },
];

const PRO_ARSENAL = [
  { label: `Everything in ${FOUNDER.name} included`, highlight: true },
  { label: "Trend Velocity Scoring Engine", highlight: true },
  {
    label: "Advanced AI mining depth (200+ comments/thread)",
    highlight: true,
  },
  {
    label: "Multi-platform intelligence scrapers (early access)",
    highlight: true,
  },
  {
    label: "Pro VIP Founder badge & priority roadmap voting",
    highlight: true,
  },
  {
    label: "Signed outbound webhooks on scan completion",
    highlight: true,
  },
];

export function Pricing({ showHeader = true }: { showHeader?: boolean }) {
  const [showFeatureMatrix, setShowFeatureMatrix] = useState(false);
  const location = showHeader ? "landing_pricing" : "pricing_page";

  return (
    <GridSection
      id="pricing"
      innerClassName={cn(
        "scroll-mt-20 px-4 pb-16",
        showHeader ? "pt-10 sm:pt-20" : "pt-6 sm:pt-10",
      )}
    >
      {/* Header */}
      {showHeader && (
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <Tag className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Pricing · One-time payment
            </span>
          </div>
          <h2 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-balance text-neutral-900 sm:text-4xl md:text-5xl">
            Pay once. Mine customer demand forever.
          </h2>
          <p className="mt-3 max-w-lg text-base text-pretty text-neutral-500 sm:text-lg">
            Pay once for lifetime access. Your monthly scan credits refresh
            automatically every month, for life. Zero recurring invoices.
          </p>
        </div>
      )}

      {/* Allocation bar */}
      <div
        className={cn(
          "mx-auto flex max-w-[920px] flex-col items-start justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-50 px-5 py-4 sm:flex-row sm:items-center",
          showHeader ? "mt-10" : "",
        )}
      >
        <div className="flex items-center gap-3.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-[#c2410c]">
            <Zap className="size-4" />
          </span>
          <div>
            <h3 className="text-[15px] font-medium text-neutral-900">
              Lifetime scan allocation
            </h3>
            <p className="text-sm text-neutral-500">
              Pay once, unlock monthly scan credits that refresh every month for
              life.
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-neutral-600">
          <Lock className="size-3.5 text-neutral-500" />
          One-time lifetime purchase
        </span>
      </div>

      {/* Price math */}
      <div className="mx-auto mt-6 max-w-[920px] rounded-xl border border-neutral-200 bg-white px-5 py-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 className="text-[15px] font-medium text-neutral-900">The math</h3>
          <p className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
            No monthly plan
          </p>
        </div>
        <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 text-sm text-neutral-600 sm:grid-cols-3">
          <div>
            <dt className="font-medium text-neutral-900">{FOUNDER.name}</dt>
            <dd className="mt-0.5">
              {`$${FOUNDER.priceUsd} once · ${FOUNDER.monthlyCredits} scan credits/month for life`}
            </dd>
            <dd className="mt-0.5 text-xs text-neutral-500">
              {`Up to ${getMonthlyScanSummary("founder")} scans/month`}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-neutral-900">{PRO.name}</dt>
            <dd className="mt-0.5">
              {`$${PRO.priceUsd} once · ${PRO.monthlyCredits} scan credits/month for life`}
            </dd>
            <dd className="mt-0.5 text-xs text-neutral-500">
              {`Up to ${getMonthlyScanSummary("professional")} scans/month`}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-neutral-900">
              Upgrade to {PRO.name}
            </dt>
            <dd className="mt-0.5">
              {`$${FOUNDER.priceUsd} + $${LTD_UPGRADE_USD} = $${PRO.priceUsd} total`}
            </dd>
            <dd className="mt-0.5 text-xs text-neutral-500">
              One-time difference
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-neutral-500">
          Scan credit costs: {getScanCreditCostSummary()} per scan. Founder Pass
          covers Basic and Deep scans. Studio Master covers all four depths.
          Unused monthly credits do not roll over. There is no separate monthly
          plan, so there is no monthly price to compare against. These are the
          full one-time prices.
        </p>
      </div>

      {/* Plans */}
      <div className="mx-auto mt-6 grid max-w-[920px] grid-cols-1 gap-6 md:grid-cols-2">
        {/* Founder */}
        <div className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Tier 1 — Founder LTD
            </span>
            <span className="font-mono text-[11px] text-neutral-500">
              Pay once
            </span>
          </div>
          <h3 className="font-display mt-3 text-2xl leading-tight font-medium text-neutral-900">
            {FOUNDER.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            Ideal for solo founders and builders who want continuous market
            validation without monthly SaaS subscriptions.
          </p>

          <div className="mt-6 flex items-baseline gap-2">
            <span className="font-mono text-[44px] leading-none font-medium tracking-[-0.03em] text-neutral-900">
              {`$${FOUNDER.priceUsd}`}
            </span>
            <span className="text-sm text-neutral-500">one-time payment</span>
          </div>
          <p className="mt-2 text-sm font-medium text-[#1c6b30]">
            {FOUNDER.monthlyCredits} scan credits every month for life · No
            renewal fees
          </p>

          <div className="mt-6 flex-1 space-y-6 border-t border-neutral-200 pt-6">
            <div>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Recurring allowance
              </span>
              <ul className="mt-3 space-y-2.5">
                {FOUNDER_ALLOWANCE.map((item) => (
                  <FeatureItem key={item.label} {...item} />
                ))}
              </ul>
            </div>
            <div>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Founder perks
              </span>
              <ul className="mt-3 space-y-2.5">
                {FOUNDER_PERKS.map((item) => (
                  <FeatureItem key={item.label} {...item} />
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-7 border-t border-neutral-200 pt-5">
            <Link
              href="/sign-up?plan=founder-ltd"
              onClick={() =>
                trackFunnelEvent("upgrade_clicked", {
                  plan: "founder",
                  location,
                })
              }
              className={cn(secondaryBtn, "w-full")}
            >
              {`Claim ${FOUNDER.name} ($${FOUNDER.priceUsd})`}
            </Link>
            <p className="mt-3 text-center text-xs text-neutral-500">
              Lifetime entitlement · Instant activation · No renewal fees
            </p>
          </div>
        </div>

        {/* Professional (featured) */}
        <div className="relative flex flex-col rounded-2xl border border-neutral-900 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Tier 2 — Professional LTD
            </span>
            <span className="rounded-md bg-neutral-900 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-white">
              Best lifetime value
            </span>
          </div>
          <h3 className="font-display mt-3 text-2xl leading-tight font-medium text-neutral-900">
            {PRO.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            For active market researchers, growth agencies, and studios running
            deep weekly competitor teardowns.
          </p>

          <div className="mt-6 flex items-baseline gap-2">
            <span className="font-mono text-[44px] leading-none font-medium tracking-[-0.03em] text-neutral-900">
              {`$${PRO.priceUsd}`}
            </span>
            <span className="text-sm text-neutral-500">one-time payment</span>
          </div>
          <p className="mt-2 text-sm font-medium text-[#1c6b30]">
            {PRO.monthlyCredits} scan credits every month for life · No renewal
            fees
          </p>

          <div className="mt-6 flex-1 space-y-6 border-t border-neutral-200 pt-6">
            <div>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Power allowance
              </span>
              <ul className="mt-3 space-y-2.5">
                {PRO_ALLOWANCE.map((item) => (
                  <FeatureItem key={item.label} {...item} />
                ))}
              </ul>
            </div>
            <div>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Studio arsenal
              </span>
              <ul className="mt-3 space-y-2.5">
                {PRO_ARSENAL.map((item) => (
                  <FeatureItem key={item.label} {...item} />
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-7 border-t border-neutral-200 pt-5">
            <Link
              href="/sign-up?plan=professional-ltd"
              onClick={() =>
                trackFunnelEvent("upgrade_clicked", {
                  plan: "professional",
                  location,
                })
              }
              className={cn(primaryBtn, "h-10 w-full")}
            >
              <span>{`Claim ${PRO.name} ($${PRO.priceUsd})`}</span>
              <ArrowRight className="size-4" />
            </Link>
            <p className="mt-3 text-center text-xs text-neutral-500">
              One-time payment · Guaranteed lifetime maintenance & updates
            </p>
          </div>
        </div>
      </div>

      {/* Comparison toggle */}
      <div className="mx-auto mt-10 flex max-w-[920px] flex-col items-center">
        <button
          type="button"
          onClick={() => setShowFeatureMatrix(!showFeatureMatrix)}
          aria-expanded={showFeatureMatrix}
          aria-controls="ltd-comparison"
          className={secondaryBtn}
        >
          <Layers className="size-3.5 text-neutral-500" />
          {showFeatureMatrix
            ? "Hide LTD tier comparison"
            : "View detailed LTD tier comparison"}
        </button>

        {showFeatureMatrix && (
          <div
            id="ltd-comparison"
            className="mt-6 w-full overflow-hidden rounded-xl border border-neutral-200 bg-white"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50">
                    <th className="px-5 py-3.5 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      Feature / capability
                    </th>
                    <th className="px-5 py-3.5 text-center font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      {`${FOUNDER.name} LTD ($${FOUNDER.priceUsd})`}
                    </th>
                    <th className="px-5 py-3.5 text-center font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-900 uppercase">
                      {`${PRO.name} LTD ($${PRO.priceUsd})`}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-5 py-3.5 font-medium text-neutral-900">
                        {row.feature}
                      </td>
                      <td className="px-5 py-3.5 text-center text-neutral-600">
                        {row.founder}
                      </td>
                      <td className="px-5 py-3.5 text-center font-medium text-neutral-900">
                        {row.pro}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Trust strip */}
      <div className="mx-auto mt-8 grid max-w-[920px] grid-cols-1 divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {TRUST.map((item) => (
          <div key={item.title} className="flex items-start gap-3.5 p-5">
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg border border-black/5",
                item.tint,
              )}
            >
              <item.icon className="size-4" />
            </span>
            <div>
              <h4 className="text-sm font-medium text-neutral-900">
                {item.title}
              </h4>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-500">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </GridSection>
  );
}

function FeatureItem({
  label,
  highlight = false,
}: {
  label: string;
  highlight?: boolean;
}) {
  return (
    <li className="flex items-start gap-2.5">
      <Check
        className={cn(
          "mt-0.5 size-4 shrink-0",
          highlight ? "text-[#c2410c]" : "text-neutral-400",
        )}
        strokeWidth={2.5}
      />
      <span
        className={cn(
          "text-sm leading-snug",
          highlight ? "font-medium text-neutral-900" : "text-neutral-600",
        )}
      >
        {label}
      </span>
    </li>
  );
}
