"use client";

import { useState } from "react";
import { Activity, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";
import type {
  RedditThrottleBucket,
  RedditThrottleStats,
} from "@/lib/reddit-throttle";

interface RedditThrottleChartProps {
  stats: RedditThrottleStats;
  className?: string;
}

export function RedditThrottleChart({
  stats,
  className = "",
}: RedditThrottleChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const buckets = stats.buckets;
  const maxTotal = Math.max(...buckets.map((bucket) => bucket.total), 1);

  const width = 640;
  const height = 168;
  const padding = { top: 14, right: 12, bottom: 24, left: 12 };
  const graphWidth = width - padding.left - padding.right;
  const graphHeight = height - padding.top - padding.bottom;
  const slotWidth = graphWidth / Math.max(buckets.length, 1);
  const barWidth = Math.max(3, slotWidth * 0.62);

  const hoveredBucket: RedditThrottleBucket | null =
    hoveredIndex !== null ? (buckets[hoveredIndex] ?? null) : null;

  const firstLabel = buckets[0]?.label ?? "";
  const middleLabel = buckets[Math.floor(buckets.length / 2)]?.label ?? "";
  const lastLabel = buckets[buckets.length - 1]?.label ?? "";

  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-xl border border-neutral-200 bg-white shadow-xs",
        className,
      )}
    >
      <div className="flex flex-col gap-3 border-b border-neutral-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              iconTile,
              "size-8 shrink-0 rounded-lg bg-orange-400 text-neutral-900",
            )}
          >
            <Activity className="size-4" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
              Reddit throttle activity
            </h3>
            <p className="mt-0.5 truncate text-xs text-neutral-500">
              Hourly 429 and 403 responses logged in the last{" "}
              {stats.windowHours} hours
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <div className="flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1">
            <span className="size-2 rounded-sm bg-[#c2410c]" />
            <span className="text-neutral-500">429:</span>
            <strong className="font-mono font-medium text-neutral-900">
              {stats.totals.rateLimited}
            </strong>
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1">
            <span className="size-2 rounded-sm bg-neutral-900" />
            <span className="text-neutral-500">403:</span>
            <strong className="font-mono font-medium text-neutral-900">
              {stats.totals.forbidden}
            </strong>
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 pt-4">
        <div className="relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-40 w-full"
            preserveAspectRatio="none"
            role="img"
            aria-label={`Reddit 429 and 403 responses per hour for the last ${stats.windowHours} hours`}
          >
            <line
              x1={padding.left}
              y1={padding.top}
              x2={width - padding.right}
              y2={padding.top}
              stroke="currentColor"
              className="text-neutral-200"
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={padding.left}
              y1={height - padding.bottom}
              x2={width - padding.right}
              y2={height - padding.bottom}
              stroke="currentColor"
              className="text-neutral-200"
              vectorEffect="non-scaling-stroke"
            />

            {buckets.map((bucket, index) => {
              const x =
                padding.left + index * slotWidth + (slotWidth - barWidth) / 2;
              const totalHeight = (bucket.total / maxTotal) * graphHeight;
              const forbiddenHeight =
                (bucket.forbidden / maxTotal) * graphHeight;
              const rateLimitedHeight = Math.min(
                totalHeight - forbiddenHeight,
                (bucket.rateLimited / maxTotal) * graphHeight,
              );
              const baseY = height - padding.bottom;
              const isHovered = hoveredIndex === index;

              return (
                <g
                  key={bucket.hourStart}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <title>
                    {`${bucket.label}: ${bucket.rateLimited} 429, ${bucket.forbidden} 403`}
                  </title>
                  <rect
                    x={padding.left + index * slotWidth}
                    y={padding.top}
                    width={slotWidth}
                    height={graphHeight}
                    fill={isHovered ? "#f5f5f5" : "transparent"}
                  />
                  {bucket.forbidden > 0 && (
                    <rect
                      x={x}
                      y={baseY - forbiddenHeight}
                      width={barWidth}
                      height={forbiddenHeight}
                      fill="#171717"
                      opacity={isHovered ? 1 : 0.8}
                    />
                  )}
                  {bucket.rateLimited > 0 && (
                    <rect
                      x={x}
                      y={baseY - forbiddenHeight - rateLimitedHeight}
                      width={barWidth}
                      height={rateLimitedHeight}
                      fill="#c2410c"
                      opacity={isHovered ? 1 : 0.85}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          <div className="flex justify-between pt-1 font-mono text-[10px] text-neutral-500">
            <span>{firstLabel}</span>
            <span>{middleLabel}</span>
            <span>{lastLabel}</span>
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-neutral-200 px-5 py-3 text-xs">
        <div className="flex min-h-[1.5rem] min-w-0 items-center text-neutral-600">
          {hoveredBucket ? (
            <span className="truncate">
              <strong className="font-medium text-neutral-900">
                {hoveredBucket.label}
              </strong>
              : {hoveredBucket.rateLimited} rate-limited (429),{" "}
              {hoveredBucket.forbidden} blocked (403)
            </span>
          ) : stats.totals.total === 0 ? (
            <span className="text-neutral-500">
              No Reddit rate-limit responses logged in this window
            </span>
          ) : (
            <span className="flex min-w-0 items-center gap-1.5">
              <AlertTriangle className="size-3 shrink-0 text-[#c2410c]" />
              <span className="truncate">
                <strong className="font-medium text-neutral-900">
                  {stats.totals.total}
                </strong>{" "}
                throttle events logged in the last {stats.windowHours} hours
              </span>
            </span>
          )}
        </div>
        <span className="hidden shrink-0 font-mono text-[10px] tracking-[0.08em] text-neutral-500 uppercase sm:inline">
          UTC hours
        </span>
      </div>
    </div>
  );
}
