"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Lock, Sparkles, ArrowRight } from "lucide-react";
import {
  type BillingPlan,
  type PlanEntitlements,
  isAtLeastPlan,
  PLAN_ENTITLEMENTS,
} from "@/lib/plan-entitlements";
import { iconTile } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export interface PlanGateProps {
  children?: React.ReactNode;
  /** Optional callback fired when a user clicks an upgrade link. */
  onUpgradeClick?: () => void;
  /** Minimum plan required to unlock this feature */
  minPlan?: BillingPlan;
  /** Specific entitlement feature key required */
  feature?: keyof Omit<
    PlanEntitlements,
    "monthlyScans" | "maxSubredditsPerSearch" | "allowedMiningDepths"
  >;
  /** Current user plan if passed as prop */
  currentPlan?: BillingPlan;
  /** Fallback render variant */
  variant?: "blur" | "card" | "inline" | "banner" | "hidden";
  /** Title for the upgrade prompt */
  title?: string;
  /** Description for the upgrade prompt */
  description?: string;
  /** Custom fallback element */
  fallback?: React.ReactNode;
  /** Optional custom className */
  className?: string;
}

export function PlanGate({
  children,
  minPlan = "professional",
  feature,
  currentPlan,
  variant = "card",
  title,
  description,
  fallback,
  className = "",
  onUpgradeClick,
}: PlanGateProps) {
  const [resolvedPlan, setResolvedPlan] = useState<BillingPlan>(
    currentPlan ?? "starter",
  );
  const [loading, setLoading] = useState(!currentPlan);

  useEffect(() => {
    if (currentPlan) {
      setResolvedPlan(currentPlan);
      setLoading(false);
      return;
    }

    let isMounted = true;
    fetch("/api/billing/entitlements")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.plan) {
          setResolvedPlan(data.plan as BillingPlan);
        }
      })
      .catch(() => {
        // Default to starter on error
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [currentPlan]);

  // Check access based on minPlan or specific feature
  let isAllowed = false;
  if (feature) {
    const entitlements =
      PLAN_ENTITLEMENTS[resolvedPlan] ?? PLAN_ENTITLEMENTS.starter;
    isAllowed = Boolean(entitlements[feature]);
  } else {
    isAllowed = isAtLeastPlan(resolvedPlan, minPlan);
  }

  if (loading) {
    return <div className="animate-pulse opacity-50">{children}</div>;
  }

  if (isAllowed) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (variant === "hidden") {
    return null;
  }

  const promptTitle =
    title ||
    `Upgrade to ${minPlan.charAt(0).toUpperCase() + minPlan.slice(1)} to Unlock`;
  const promptDescription =
    description ||
    `This premium intelligence feature requires the ${minPlan.toUpperCase()} plan. Upgrade now to get unrestricted access.`;

  if (variant === "blur") {
    return (
      <div className={`relative overflow-hidden rounded-xl ${className}`}>
        <div className="pointer-events-none opacity-40 blur-md filter select-none">
          {children}
        </div>
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 p-6 text-center">
          <div
            className={cn(
              iconTile,
              "mb-3 size-12 rounded-xl bg-orange-400 text-neutral-900",
            )}
          >
            <Lock className="size-5" strokeWidth={2.5} />
          </div>
          <h4 className="font-display mb-1 text-sm font-medium tracking-tight text-neutral-900">
            {promptTitle}
          </h4>
          <p className="mb-4 max-w-xs text-xs text-neutral-500">
            {promptDescription}
          </p>
          <Link
            href="/dashboard/billing"
            onClick={onUpgradeClick}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-black bg-black px-5 py-2 text-sm font-medium text-white shadow-xs transition-all hover:bg-neutral-800 hover:ring-4 hover:ring-neutral-200"
          >
            <Sparkles className="size-3.5" />
            <span>Upgrade Plan</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  if (variant === "banner") {
    return (
      <div
        className={`flex flex-col items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5 shadow-xs sm:flex-row ${className}`}
      >
        <div className="flex items-center gap-3 text-left">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-white text-amber-700 shadow-xs">
            <Lock className="size-4" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-neutral-900">
              {promptTitle}
            </h4>
            <p className="text-xs text-neutral-600">{promptDescription}</p>
          </div>
        </div>
        <Link
          href="/dashboard/billing"
          onClick={onUpgradeClick}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-black bg-black px-4 py-2 text-sm font-medium text-white shadow-xs transition-all hover:bg-neutral-800"
        >
          <span>Upgrade</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-lg border border-[#e5e5e5] bg-neutral-50 px-3 py-1.5 text-xs text-neutral-600 ${className}`}
      >
        <Lock className="size-3.5 text-amber-600" />
        <span className="font-medium">{promptTitle}</span>
        <Link
          href="/dashboard/billing"
          onClick={onUpgradeClick}
          className="ml-1 font-medium text-neutral-900 underline hover:text-neutral-600"
        >
          Upgrade
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-[#d4d4d4] bg-neutral-50 p-8 text-center shadow-xs ${className}`}
    >
      <div
        className={cn(
          iconTile,
          "mb-3 size-12 rounded-xl bg-orange-400 text-neutral-900",
        )}
      >
        <Lock className="size-5" strokeWidth={2.5} />
      </div>
      <h4 className="font-display mb-1 text-sm font-medium tracking-tight text-neutral-900">
        {promptTitle}
      </h4>
      <p className="mb-5 max-w-md text-xs text-neutral-500">
        {promptDescription}
      </p>
      <Link
        href="/dashboard/billing"
        onClick={onUpgradeClick}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-black bg-black px-5 py-2 text-sm font-medium text-white shadow-xs transition-all hover:bg-neutral-800 hover:ring-4 hover:ring-neutral-200"
      >
        <Sparkles className="size-3.5" />
        <span>Upgrade to Unlock</span>
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}
