import Link from "next/link";
import {
  TrendingUp,
  Sparkles,
  AlertCircle,
  Database,
  ArrowUpRight,
} from "lucide-react";
import {
  formatTrendChangePercent,
  type TrendInsight,
} from "@/lib/trend-detection";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

interface DashboardMarketPulseProps {
  trendingInsight: TrendInsight | null;
  trendingReportId?: string;
  urgentPainPoint: { title: string } | null;
  urgentPainPointReportId?: string;
  urgentPainPointMentions: number;
}

export function DashboardMarketPulse({
  trendingInsight,
  trendingReportId,
  urgentPainPoint,
  urgentPainPointReportId,
  urgentPainPointMentions,
}: DashboardMarketPulseProps) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-neutral-200 bg-white shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              iconTile,
              "size-8 rounded-lg bg-purple-400 text-purple-900",
            )}
          >
            <TrendingUp className="size-4" strokeWidth={2.5} />
          </span>
          <h4 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
            Market Pulse
          </h4>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium text-[#1c6e30]">
          <span className="size-1.5 animate-pulse rounded-full bg-[#1c6b30]" />
          Live Signals
        </span>
      </div>

      <div className="flex flex-1 flex-col divide-y divide-neutral-200">
        {/* Trending Niche */}
        <div className="p-5">
          <p className="mb-2 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
            Top Trending Topic
          </p>
          <Link
            href={
              trendingReportId
                ? `/dashboard/reports/${trendingReportId}`
                : `/dashboard/search?keyword=${encodeURIComponent(trendingInsight?.key || "")}`
            }
            className="group/item flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 transition-colors hover:border-neutral-400 hover:bg-white"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={cn(
                  iconTile,
                  "size-8 shrink-0 rounded-lg bg-orange-400 text-neutral-900",
                )}
              >
                <Sparkles className="size-4" strokeWidth={2.5} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-neutral-900">
                  {trendingInsight?.key || "No active trend yet"}
                </p>
                <p className="mt-0.5 truncate text-xs text-neutral-500">
                  {trendingInsight
                    ? trendingInsight.direction === "new"
                      ? "New velocity surge detected"
                      : `${formatTrendChangePercent(trendingInsight.percentChange)} volume spike`
                    : "Run searches to detect velocity trends"}
                </p>
              </div>
            </div>
            <ArrowUpRight className="size-4 shrink-0 text-neutral-400 transition-all group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:text-[#c2410c]" />
          </Link>
        </div>

        {/* Urgent Pain Point */}
        <div className="flex-1 p-5">
          <p className="mb-2 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
            High-Urgency Buyer Frustration
          </p>
          <Link
            href={
              urgentPainPointReportId
                ? `/dashboard/reports/${urgentPainPointReportId}`
                : "/dashboard/reports"
            }
            className="group/item block rounded-lg border border-neutral-200 bg-neutral-50 p-4 transition-colors hover:border-neutral-400 hover:bg-white"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <AlertCircle className="size-3.5 text-rose-600" />
                <span className="text-sm font-medium text-neutral-900">
                  Urgent Friction
                </span>
              </div>
              <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-1 font-mono text-[11px] font-medium text-rose-700">
                Critical
              </span>
            </div>
            <p className="text-sm leading-relaxed text-neutral-600">
              &ldquo;
              {urgentPainPoint?.title ||
                "No high-urgency pain point detected in recent scans."}
              &rdquo;
            </p>
          </Link>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500">
            <Database className="size-3.5" /> Cited across{" "}
            <span className="font-mono font-medium text-neutral-900">
              {urgentPainPointMentions || 0}
            </span>{" "}
            discussions
          </p>
        </div>
      </div>
    </div>
  );
}
