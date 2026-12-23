"use client";

import { useState } from "react";
import {
  ClusterGrowthData,
  ClusterGrowthPoint,
} from "@/lib/dashboard-analytics";
import { TrendingUp, Layers, Compass, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

interface DashboardClusterGrowthProps {
  data: ClusterGrowthData;
  className?: string;
}

export function DashboardClusterGrowth({
  data,
  className = "",
}: DashboardClusterGrowthProps) {
  const [hoveredPoint, setHoveredPoint] = useState<ClusterGrowthPoint | null>(
    null,
  );

  const timeline = data.timeline;
  const maxCumulativePoints = Math.max(
    ...timeline.map((t) => t.cumulativePainPoints),
    1,
  );

  // Generate SVG path for cumulative pain points & clusters
  const width = 600;
  const height = 140;
  const padding = { top: 15, right: 15, bottom: 25, left: 15 };
  const graphWidth = width - padding.left - padding.right;
  const graphHeight = height - padding.top - padding.bottom;

  const points = timeline.map((pt, idx) => {
    const x =
      padding.left + (idx / Math.max(timeline.length - 1, 1)) * graphWidth;
    const y =
      padding.top +
      graphHeight -
      (pt.cumulativePainPoints / maxCumulativePoints) * graphHeight;
    return { x, y, pt };
  });

  const pathD = points.reduce((acc, curr, idx) => {
    return `${acc} ${idx === 0 ? "M" : "L"} ${curr.x} ${curr.y}`;
  }, "");

  const areaD = `${pathD} L ${points[points.length - 1]?.x ?? width} ${height - padding.bottom} L ${points[0]?.x ?? 0} ${height - padding.bottom} Z`;

  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-xl border border-neutral-200 bg-white shadow-xs",
        className,
      )}
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-neutral-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              iconTile,
              "size-8 shrink-0 rounded-lg bg-green-400 text-green-900",
            )}
          >
            <TrendingUp className="size-4" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
                Cluster Growth &amp; Evolution
              </h4>
              <span className="inline-flex items-center rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium text-[#1c6e30]">
                +{data.growthPercent}% 30d
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-neutral-500">
              Expansion of semantic clusters &amp; market problem themes
            </p>
          </div>
        </div>

        {/* Stats Badges */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <div className="flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1">
            <Layers className="size-3 text-neutral-500" />
            <span className="text-neutral-500">Clusters:</span>
            <strong className="font-mono font-medium text-neutral-900">
              {data.totalClusters}
            </strong>
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1">
            <Compass className="size-3 text-neutral-500" />
            <span className="text-neutral-500">Density:</span>
            <strong className="font-mono font-medium text-neutral-900">
              {data.avgDensity} pts/cluster
            </strong>
          </div>
        </div>
      </div>

      {/* Sparkline Visual */}
      <div className="flex-1 px-5 pt-4">
        <div className="relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-36 w-full"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="clusterGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c2410c" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#c2410c" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line
              x1={padding.left}
              y1={padding.top}
              x2={width - padding.right}
              y2={padding.top}
              stroke="currentColor"
              className="text-neutral-200"
              strokeDasharray="4 4"
            />
            <line
              x1={padding.left}
              y1={height - padding.bottom}
              x2={width - padding.right}
              y2={height - padding.bottom}
              stroke="currentColor"
              className="text-neutral-200"
            />

            {/* Area Fill */}
            <path d={areaD} fill="url(#clusterGrad)" />

            {/* Sparkline Line */}
            <path
              d={pathD}
              fill="none"
              stroke="#c2410c"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />

            {/* Data Points */}
            {points.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={hoveredPoint?.date === p.pt.date ? 5 : 2.5}
                className="cursor-pointer fill-[#c2410c] stroke-white transition-all"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                onMouseEnter={() => setHoveredPoint(p.pt)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}
          </svg>

          {/* Date Markers on X-Axis */}
          <div className="flex justify-between pt-1 font-mono text-[10px] text-neutral-500">
            <span>{timeline[0]?.formattedDate}</span>
            <span>
              {timeline[Math.floor(timeline.length / 2)]?.formattedDate}
            </span>
            <span>{timeline[timeline.length - 1]?.formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Footer Info & Active Tooltip */}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-neutral-200 px-5 py-3 text-xs">
        <div className="flex min-h-[1.5rem] min-w-0 items-center text-neutral-600">
          {hoveredPoint ? (
            <span className="truncate">
              <strong className="font-medium text-neutral-900">
                {hoveredPoint.formattedDate}
              </strong>
              : {hoveredPoint.cumulativePainPoints} cumulative pain points (
              {hoveredPoint.cumulativeClusters} active clusters)
            </span>
          ) : data.topClusterTitle ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <Sparkles className="size-3 shrink-0 text-[#c2410c]" />
              <span className="shrink-0 text-neutral-500">
                Dominant Cluster:
              </span>
              <strong className="truncate font-medium text-neutral-900">
                &ldquo;{data.topClusterTitle}&rdquo;
              </strong>
            </span>
          ) : (
            <span className="text-neutral-500">
              Hover along timeline to inspect cluster density evolution
            </span>
          )}
        </div>

        <span className="hidden shrink-0 font-mono text-[10px] tracking-[0.08em] text-neutral-500 uppercase sm:inline">
          Updated in Realtime
        </span>
      </div>
    </div>
  );
}
