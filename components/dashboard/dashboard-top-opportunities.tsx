"use client";

import Link from "next/link";
import {
  Flame,
  ArrowRight,
  DollarSign,
  Zap,
  TrendingUp,
  Sparkles,
  Layers,
} from "lucide-react";
import { TopOpportunityItem } from "@/lib/dashboard-analytics";
import { cn } from "@/lib/utils";
import { iconTile, primaryBtn } from "@/components/landing/primitives";

interface DashboardTopOpportunitiesProps {
  opportunities: TopOpportunityItem[];
  className?: string;
}

export function DashboardTopOpportunities({
  opportunities,
  className = "",
}: DashboardTopOpportunitiesProps) {
  const header = (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 px-5 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={cn(
            iconTile,
            "size-8 rounded-lg bg-orange-400 text-neutral-900",
          )}
        >
          <Flame className="size-4" strokeWidth={2.5} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
              Top Opportunities This Week
            </h4>
            <span className="inline-flex items-center rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium text-[#1c6e30]">
              AI Scored
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-neutral-500">
            Ranked by validation signal, urgency &amp; monetization potential
          </p>
        </div>
      </div>
      <Link
        href="/dashboard/reports"
        className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 text-sm font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
      >
        All Dossiers <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );

  if (opportunities.length === 0) {
    return (
      <div
        className={cn(
          "flex h-full flex-col rounded-xl border border-neutral-200 bg-white shadow-xs",
          className,
        )}
      >
        {header}
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
          <div
            className={cn(
              iconTile,
              "size-10 rounded-lg bg-orange-400 text-neutral-900",
            )}
          >
            <Sparkles className="size-4" strokeWidth={2.5} />
          </div>
          <p className="mt-4 text-sm font-medium text-neutral-900">
            No opportunities identified yet
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-neutral-500">
            Launch a scan across subreddits to surface high-intent problems and
            willingness to pay.
          </p>
          <Link href="/dashboard/search" className={cn(primaryBtn, "mt-4")}>
            Launch First Scan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-xl border border-neutral-200 bg-white shadow-xs",
        className,
      )}
    >
      {header}

      <div className="flex-1 space-y-3 p-4">
        {opportunities.map((opp, index) => {
          const isTop = index === 0;
          return (
            <Link
              key={opp.id}
              href={`/dashboard/reports/${opp.reportId}`}
              className={cn(
                "group block rounded-lg border p-4 transition-colors",
                isTop
                  ? "border-neutral-300 bg-neutral-50 hover:border-neutral-400"
                  : "border-neutral-200 bg-neutral-50 hover:border-neutral-400 hover:bg-white",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-sm border border-black/5 font-mono text-[11px] font-medium",
                      isTop
                        ? "bg-orange-400 text-neutral-900"
                        : "bg-neutral-200 text-neutral-700",
                    )}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <h5 className="truncate text-sm font-medium text-neutral-900">
                      {opp.title}
                    </h5>
                    <p className="mt-0.5 line-clamp-1 text-xs text-neutral-500">
                      {opp.body}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 font-mono text-sm font-medium text-[#c2410c] tabular-nums">
                  <Zap className="size-3" strokeWidth={2.5} />
                  {opp.opportunityScore}
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pl-9 text-[11px] text-neutral-500">
                {opp.subreddit && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-neutral-600">
                    <Layers className="size-3 text-neutral-400" />
                    r/{opp.subreddit}
                  </span>
                )}
                <span className="truncate">
                  Keyword:{" "}
                  <strong className="font-medium text-neutral-700">
                    {opp.reportKeyword}
                  </strong>
                </span>
                {opp.budgetSignalsCount > 0 && (
                  <span className="inline-flex items-center gap-0.5 font-medium text-[#1c6e30]">
                    <DollarSign className="size-3" />
                    {opp.budgetSignalsCount} Budget Signal
                    {opp.budgetSignalsCount > 1 ? "s" : ""}
                  </span>
                )}
                {opp.urgency >= 7 && (
                  <span className="inline-flex items-center gap-0.5 font-medium text-[#c2410c]">
                    <TrendingUp className="size-3" />
                    High Urgency
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
