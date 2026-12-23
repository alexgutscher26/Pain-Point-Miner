"use client";

import { useState } from "react";
import {
  Check,
  CreditCard,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { BillingPlan, PlanEntitlements } from "@/lib/plan-gating";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { trackFunnelEvent } from "@/lib/analytics";
import {
  LTD_PRICING,
  LTD_UPGRADE_USD,
  getMonthlyScanSummary,
} from "@/lib/ltd-pricing";

const FOUNDER = LTD_PRICING.founder;
const PRO = LTD_PRICING.professional;

type BillingPurchaseOption = {
  plan: BillingPlan;
  yearlyAvailable: boolean;
};

type BillingPageClientProps = {
  stripeConfigured: boolean;
  availablePlans: BillingPurchaseOption[];
  plan: BillingPlan;
  planPurchaseRequired: boolean;
  entitlements: PlanEntitlements;
  usage: {
    monthlyUsed: number;
    monthlyLimit: number | null;
    monthlyRemaining: number | null;
    purchasedRemaining: number;
    totalRemaining: number | null;
  };
  ltdTier?: string | null;
  /** True when a paid user has saved a BYOK key, which waives the monthly scan credit limit. */
  byokActive: boolean;
};

type BillingActionState = {
  type: "success" | "error";
  message: string;
} | null;

async function safeJson(res: Response): Promise<any> {
  try {
    const text = await res.text();
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

export function BillingPageClient({
  stripeConfigured,
  availablePlans,
  plan,
  ltdTier,
  planPurchaseRequired,
  entitlements,
  usage,
  byokActive,
}: BillingPageClientProps) {
  const [openingPortal, setOpeningPortal] = useState(false);
  const [startingCheckoutPlan, setStartingCheckoutPlan] = useState<
    string | null
  >(null);
  const [actionState, setActionState] = useState<BillingActionState>(null);

  const displayLtdTier = ltdTier || "none";
  const hasLifetimeAccess = Boolean(ltdTier && ltdTier !== "none");

  async function openBillingPortal() {
    if (!stripeConfigured) {
      return;
    }

    setOpeningPortal(true);

    try {
      const res = await fetch("/api/auth/subscription/billing-portal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          returnUrl: `${window.location.origin}/dashboard/billing`,
          disableRedirect: false,
        }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        throw new Error(
          data?.message ?? "Unable to open billing portal right now.",
        );
      }

      if (data?.url) {
        const url = new URL(data.url, window.location.origin);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          throw new Error("Invalid redirect URL.");
        }
        window.location.href = data.url;
        return;
      }
    } catch (error) {
      console.error("Error opening billing portal:", error);
      setActionState({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to open billing portal.",
      });
    } finally {
      setOpeningPortal(false);
    }
  }

  async function startLtdCheckout(targetTier: "founder" | "professional") {
    if (!stripeConfigured) {
      return;
    }

    setStartingCheckoutPlan(targetTier);
    setActionState(null);
    trackFunnelEvent("upgrade_clicked", {
      plan: targetTier,
      location: "billing_page",
    });

    try {
      const res = await fetch("/api/billing/create-ltd-checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tier: targetTier }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        throw new Error(data?.message ?? "Unable to start LTD checkout.");
      }

      if (data?.url) {
        window.location.href = data.url;
        return;
      }

      throw new Error("Checkout URL was not returned.");
    } catch (error) {
      console.error("Error starting LTD checkout:", error);
      setActionState({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to start LTD checkout.",
      });
    } finally {
      setStartingCheckoutPlan(null);
    }
  }

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Page Header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <CreditCard className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Account &amp; Quota Engine
            </span>
          </div>

          <h1 className="font-display mt-3 max-w-3xl text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
            Billing &amp; Lifetime Access
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-500 sm:text-lg">
            Manage your Lifetime Deal allocation, review Stripe receipts, or
            upgrade your monthly scan credits.
          </p>
        </div>
      </header>

      <div className="px-4 pb-14 sm:px-10 sm:pb-16">
        {/* Plan Inactive / Read Only Banner */}
        {planPurchaseRequired ? (
          <div className="mb-8 flex flex-col gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-5 sm:mb-10 sm:flex-row sm:items-center">
            <span
              className={cn(
                iconTile,
                "size-8 shrink-0 rounded-lg bg-orange-400 text-neutral-900",
              )}
            >
              <ShieldCheck className="size-4" strokeWidth={2.5} />
            </span>
            <div>
              <p className="font-mono text-[11px] tracking-[0.12em] text-[#c2410c] uppercase">
                Read-only mode active
              </p>
              <p className="mt-1.5 text-sm leading-relaxed font-medium text-neutral-900">
                Your account is currently in read-only mode. Claim a Lifetime
                Deal below to unlock unlimited search depth, automated
                discovery, and AI pain point clustering.
              </p>
            </div>
          </div>
        ) : null}

        {/* Account Overview: plan, quota and Stripe portal */}
        <section className="border-t border-neutral-200 pt-8 sm:pt-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                  <CreditCard className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Account overview
                </span>
              </div>
              <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                Plan, quota &amp; billing portal
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-500">
                Your current plan, quota, and Stripe billing portal.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              <button
                type="button"
                onClick={openBillingPortal}
                disabled={openingPortal}
                className={cn(
                  secondaryBtn,
                  "disabled:cursor-not-allowed disabled:opacity-60",
                )}
              >
                {openingPortal ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ExternalLink className="size-4 text-neutral-500" />
                )}
                <span>Open Customer Portal</span>
              </button>
              {actionState?.type === "error" ? (
                <p className="text-xs text-rose-600">{actionState.message}</p>
              ) : null}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* Current Plan */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Current plan
              </span>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <p className="font-display text-2xl leading-none font-medium text-neutral-900 capitalize">
                  {planPurchaseRequired ? "Read Only" : plan}
                </p>
                {hasLifetimeAccess && (
                  <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] font-medium text-neutral-600">
                    {ltdTier === "founder" ? "Founder LTD" : "Studio LTD"}
                  </span>
                )}
              </div>
              <p className="mt-3 text-xs text-neutral-500">
                Status:{" "}
                <span
                  className={cn(
                    "font-medium",
                    hasLifetimeAccess
                      ? "text-[#1c6e30]"
                      : planPurchaseRequired
                        ? "text-neutral-500"
                        : "text-[#1c6e30]",
                  )}
                >
                  {hasLifetimeAccess
                    ? "Lifetime active"
                    : planPurchaseRequired
                      ? "Read-only"
                      : "Active"}
                </span>
              </p>
            </div>

            {/* Monthly Credits */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Monthly credits
                </span>
                {byokActive ? (
                  <span className="rounded-md bg-[#e8f5ec] px-2 py-0.5 font-mono text-[10px] font-medium text-[#1c6b30]">
                    BYOK · Waived
                  </span>
                ) : null}
              </div>
              <p className="mt-3 font-mono text-2xl leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
                {usage.monthlyUsed}
                <span className="text-neutral-400">
                  {" "}
                  / {usage.monthlyLimit ?? "∞"}
                </span>
              </p>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  className="h-full rounded-full bg-[#c2410c] transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      (usage.monthlyUsed / (usage.monthlyLimit ?? 100)) * 100,
                      100,
                    )}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-neutral-500">
                {byokActive
                  ? "BYOK active — monthly scan credit limit waived."
                  : usage.monthlyRemaining === null
                    ? "Unlimited monthly allowance"
                    : `${usage.monthlyRemaining} credits remaining this month`}
              </p>
            </div>

            {/* Max Subreddits */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Max subreddits
              </span>
              <p className="mt-3 font-mono text-2xl leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
                {entitlements.maxSubredditsPerSearch ?? "Unlimited"}
              </p>
              <p className="mt-3 text-xs text-neutral-500">Per investigation</p>
            </div>

            {/* Save Dossiers */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Save dossiers
              </span>
              <p
                className={cn(
                  "font-display mt-3 text-2xl leading-none font-medium",
                  entitlements.canSaveReports
                    ? "text-[#1c6b30]"
                    : "text-neutral-500",
                )}
              >
                {entitlements.canSaveReports ? "Enabled" : "Disabled"}
              </p>
              <p className="mt-3 text-xs text-neutral-500">
                Report library access
              </p>
            </div>
          </div>
        </section>

        {/*
          NOTE: Recurring monthly subscription plans are intentionally commented out
          per business model update. Only Lifetime Deals (LTD) are active.
        */}

        {/* LTD (Lifetime Deals) Section */}
        <section className="mt-8 border-t border-neutral-200 pt-8 sm:mt-10 sm:pt-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, "bg-green-400 text-green-900")}>
                  <Sparkles className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  One-time Lifetime Deals (LTD)
                </span>
              </div>
              <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-pretty text-neutral-900 sm:text-3xl">
                Pay once. Mine forever.
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-500">
                Zero recurring fees. Your monthly scan credits reset every month
                for life.
              </p>
            </div>

            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-neutral-600">
              <ShieldCheck className="size-3.5 text-[#1c6b30]" />
              <span>14-Day 100% Money-Back Guarantee</span>
            </span>
          </div>

          {/* Pricing Grid */}
          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* TIER 1: FOUNDER LTD */}
            <div className="flex flex-col rounded-xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Tier 1 pass
                </span>
                <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-neutral-600">
                  {`${FOUNDER.monthlyCredits} Credits / Mo`}
                </span>
              </div>
              <h3 className="font-display mt-3 text-2xl leading-tight font-medium text-neutral-900">
                {FOUNDER.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                Ideal for solo founders, indie hackers, and early product
                builders.
              </p>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-mono text-[44px] leading-none font-medium tracking-[-0.03em] text-neutral-900">
                  {`$${FOUNDER.priceUsd}`}
                </span>
                <span className="text-sm text-neutral-500">
                  one-time payment
                </span>
              </div>

              <div className="mt-6 flex-1 space-y-3 border-t border-neutral-200 pt-6 text-sm">
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    <strong className="font-medium text-neutral-900">
                      {FOUNDER.monthlyCredits} scan credits
                    </strong>{" "}
                    per month (resets monthly)
                    <span className="mt-1 block text-xs text-neutral-500">
                      {`Up to ${getMonthlyScanSummary("founder")} scans per month`}
                    </span>
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    Basic + Deep Reddit semantic extraction
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    Subreddit community map &amp; sentiment scoring
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    Willingness-to-pay ($/mo) quote extraction
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    20% lifetime discount on bonus credit top-ups
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    Bring your own OpenRouter AI key (BYOK)
                  </span>
                </div>
              </div>

              <div className="mt-7 border-t border-neutral-200 pt-5">
                <button
                  type="button"
                  onClick={() => startLtdCheckout("founder")}
                  disabled={
                    ltdTier === "founder" ||
                    ltdTier === "professional" ||
                    startingCheckoutPlan === "founder"
                  }
                  className={cn(
                    secondaryBtn,
                    "w-full py-2.5 disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  {startingCheckoutPlan === "founder" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  {ltdTier === "founder" || ltdTier === "professional"
                    ? "Active on Account"
                    : `Claim ${FOUNDER.name} — $${FOUNDER.priceUsd}`}
                </button>
                <p className="mt-3 text-center text-xs text-neutral-500">
                  Lifetime entitlement · Instant activation · No renewal fees
                </p>
              </div>
            </div>

            {/* TIER 2: PROFESSIONAL / STUDIO LTD */}
            <div className="relative flex flex-col rounded-xl border border-neutral-900 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Tier 2 Studio pass
                </span>
                <span className="rounded-md bg-neutral-900 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-white">
                  Most popular
                </span>
              </div>
              <h3 className="font-display mt-3 text-2xl leading-tight font-medium text-neutral-900">
                {`${PRO.name} LTD`}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                For growth teams, SaaS studios, and product consultancies.
              </p>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-mono text-[44px] leading-none font-medium tracking-[-0.03em] text-neutral-900">
                  {ltdTier === "founder"
                    ? `$${LTD_UPGRADE_USD}`
                    : `$${PRO.priceUsd}`}
                </span>
                <span className="text-sm text-neutral-500">
                  {ltdTier === "founder"
                    ? "upgrade difference"
                    : "one-time payment"}
                </span>
              </div>

              <div className="mt-6 flex-1 space-y-3 border-t border-neutral-200 pt-6 text-sm">
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    <strong className="font-medium text-neutral-900">
                      {PRO.monthlyCredits} scan credits
                    </strong>{" "}
                    per month (resets monthly)
                    <span className="mt-1 block text-xs text-neutral-500">
                      {`Up to ${getMonthlyScanSummary("professional")} scans per month`}
                    </span>
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    Ultra + Advanced AI depth scanning
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    Custom intelligence pattern filters
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    Trend Velocity spike detection engine
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    40% lifetime discount on credit top-ups
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                    strokeWidth={2.5}
                  />
                  <span className="leading-snug text-neutral-600">
                    Bring your own OpenRouter AI key (BYOK)
                  </span>
                </div>
              </div>

              <div className="mt-7 border-t border-neutral-200 pt-5">
                <button
                  type="button"
                  onClick={() => startLtdCheckout("professional")}
                  disabled={
                    ltdTier === "professional" ||
                    startingCheckoutPlan === "professional"
                  }
                  className={cn(
                    primaryBtn,
                    "w-full py-2.5 disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  {startingCheckoutPlan === "professional" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  {ltdTier === "professional"
                    ? "Active on Account"
                    : ltdTier === "founder"
                      ? `Upgrade to ${PRO.name} — $${LTD_UPGRADE_USD}`
                      : `Claim ${PRO.name} — $${PRO.priceUsd}`}
                </button>
                <p className="mt-3 text-center text-xs text-neutral-500">
                  One-time payment · Guaranteed lifetime maintenance &amp;
                  updates
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
