"use client";

import { useState } from "react";
import Link from "next/link";
import { RadarPoint, RadarQuadrant } from "@/lib/dashboard-analytics";
import { Crosshair, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

interface DashboardMarketRadarProps {
  points: RadarPoint[];
  className?: string;
}

export function DashboardMarketRadar({
  points,
  className = "",
}: DashboardMarketRadarProps) {
  const [selectedQuadrant, setSelectedQuadrant] = useState<
    RadarQuadrant | "all"
  >("all");
  const [hoveredPoint, setHoveredPoint] = useState<RadarPoint | null>(null);

  const filteredPoints =
    selectedQuadrant === "all"
      ? points
      : points.filter((p) => p.quadrant === selectedQuadrant);

  const blueOceanCount = points.filter(
    (p) => p.quadrant === "blue-ocean",
  ).length;
  const battlegroundCount = points.filter(
    (p) => p.quadrant === "battleground",
  ).length;
  const unchartedCount = points.filter(
    (p) => p.quadrant === "uncharted",
  ).length;
  const commodityCount = points.filter(
    (p) => p.quadrant === "commodity",
  ).length;

  // 2D chart dimensions
  const width = 500;
  const height = 320;
  const padding = { top: 30, right: 30, bottom: 40, left: 40 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  const toX = (val: number) => padding.left + (val / 10) * plotWidth;
  const toY = (val: number) =>
    padding.top + plotHeight - (val / 10) * plotHeight;

  const filterBase =
    "cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs leading-none font-medium whitespace-nowrap transition-colors duration-150";
  const filterActive =
    "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs";
  const filterInactive =
    "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800";

  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-xl border border-neutral-200 bg-white shadow-xs",
        className,
      )}
    >
      {/* Header & Quadrant Filter Pills */}
      <div className="border-b border-neutral-200 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={cn(
                iconTile,
                "size-8 shrink-0 rounded-lg bg-blue-400 text-blue-900",
              )}
            >
              <Crosshair className="size-4" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
                  Market Competition Radar
                </h4>
                <span className="inline-flex items-center rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] font-medium text-neutral-600">
                  2D Axis
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-neutral-500">
                Pain Intensity (Y) vs Market Solution Maturity (X)
              </p>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedQuadrant("all")}
            className={cn(
              filterBase,
              selectedQuadrant === "all" ? filterActive : filterInactive,
            )}
          >
            All ({points.length})
          </button>
          <button
            type="button"
            onClick={() => setSelectedQuadrant("blue-ocean")}
            className={cn(
              filterBase,
              selectedQuadrant === "blue-ocean" ? filterActive : filterInactive,
            )}
          >
            ★ Blue Ocean ({blueOceanCount})
          </button>
          <button
            type="button"
            onClick={() => setSelectedQuadrant("battleground")}
            className={cn(
              filterBase,
              selectedQuadrant === "battleground"
                ? filterActive
                : filterInactive,
            )}
          >
            Battleground ({battlegroundCount})
          </button>
          <button
            type="button"
            onClick={() => setSelectedQuadrant("uncharted")}
            className={cn(
              filterBase,
              selectedQuadrant === "uncharted" ? filterActive : filterInactive,
            )}
          >
            Uncharted ({unchartedCount})
          </button>
          <button
            type="button"
            onClick={() => setSelectedQuadrant("commodity")}
            className={cn(
              filterBase,
              selectedQuadrant === "commodity" ? filterActive : filterInactive,
            )}
          >
            Commodity ({commodityCount})
          </button>
        </div>
      </div>

      {/* 2D Radar Canvas / SVG */}
      <div className="flex-1 p-4">
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 p-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Quadrant Background Shading */}
            <rect
              x={padding.left}
              y={padding.top}
              width={plotWidth / 2}
              height={plotHeight / 2}
              className="fill-green-500/[0.05]"
            />
            <rect
              x={padding.left + plotWidth / 2}
              y={padding.top}
              width={plotWidth / 2}
              height={plotHeight / 2}
              className="fill-amber-500/[0.05]"
            />
            <rect
              x={padding.left}
              y={padding.top + plotHeight / 2}
              width={plotWidth / 2}
              height={plotHeight / 2}
              className="fill-neutral-500/[0.04]"
            />
            <rect
              x={padding.left + plotWidth / 2}
              y={padding.top + plotHeight / 2}
              width={plotWidth / 2}
              height={plotHeight / 2}
              className="fill-red-500/[0.04]"
            />

            {/* Quadrant Watermark Labels */}
            <text
              x={padding.left + 8}
              y={padding.top + 16}
              className="fill-green-700/80 text-[13px] font-medium"
            >
              ★ Blue Ocean
            </text>
            <text
              x={padding.left + plotWidth / 2 + 8}
              y={padding.top + 16}
              className="fill-amber-700/80 text-[13px] font-medium"
            >
              Battleground
            </text>
            <text
              x={padding.left + 8}
              y={height - padding.bottom - 8}
              className="fill-neutral-500 text-[13px] font-medium"
            >
              Uncharted Niche
            </text>
            <text
              x={padding.left + plotWidth / 2 + 8}
              y={height - padding.bottom - 8}
              className="fill-red-600/80 text-[13px] font-medium"
            >
              Commodity Zone
            </text>

            {/* Center Dividing Lines */}
            <line
              x1={padding.left + plotWidth / 2}
              y1={padding.top}
              x2={padding.left + plotWidth / 2}
              y2={height - padding.bottom}
              stroke="currentColor"
              className="text-neutral-300"
              strokeDasharray="4 4"
            />
            <line
              x1={padding.left}
              y1={padding.top + plotHeight / 2}
              x2={width - padding.right}
              y2={padding.top + plotHeight / 2}
              stroke="currentColor"
              className="text-neutral-300"
              strokeDasharray="4 4"
            />

            {/* Outer Axes */}
            <line
              x1={padding.left}
              y1={padding.top}
              x2={padding.left}
              y2={height - padding.bottom}
              stroke="currentColor"
              className="text-neutral-400"
            />
            <line
              x1={padding.left}
              y1={height - padding.bottom}
              x2={width - padding.right}
              y2={height - padding.bottom}
              stroke="currentColor"
              className="text-neutral-400"
            />

            {/* Axis Labels */}
            <text
              x={padding.left + 4}
              y={padding.top - 10}
              className="fill-neutral-500 text-[13px] font-medium"
            >
              ↑ Pain intensity (10)
            </text>
            <text
              x={width - padding.right}
              y={height - padding.bottom + 24}
              textAnchor="end"
              className="fill-neutral-500 text-[13px] font-medium"
            >
              Market maturity (incumbent density) →
            </text>

            {/* Pain Point Dots */}
            {filteredPoints.map((pt) => {
              const cx = toX(pt.marketMaturity);
              const cy = toY(pt.painIntensity);
              const isHovered = hoveredPoint?.id === pt.id;

              let fillColor = "#171717";
              if (pt.quadrant === "blue-ocean") fillColor = "#16a34a";
              else if (pt.quadrant === "battleground") fillColor = "#d97706";
              else if (pt.quadrant === "commodity") fillColor = "#dc2626";
              else fillColor = "#737373";

              return (
                <g
                  key={pt.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  {isHovered && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="14"
                      fill={fillColor}
                      opacity="0.22"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 7 : 5}
                    fill={fillColor}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Point Tooltip / Inspection Bar */}
      <div className="mt-auto flex min-h-[3rem] items-center border-t border-neutral-200 px-5 py-3 text-xs">
        {hoveredPoint ? (
          <div className="flex w-full flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={cn(
                  "inline-block size-2 shrink-0 rounded-full",
                  hoveredPoint.quadrant === "blue-ocean"
                    ? "bg-green-600"
                    : hoveredPoint.quadrant === "battleground"
                      ? "bg-amber-600"
                      : hoveredPoint.quadrant === "commodity"
                        ? "bg-red-600"
                        : "bg-neutral-400",
                )}
              />
              <span className="truncate font-medium text-neutral-900">
                &ldquo;{hoveredPoint.title}&rdquo;
              </span>
              <span className="hidden shrink-0 font-mono text-[11px] text-neutral-500 sm:inline">
                (Pain: {hoveredPoint.painIntensity}/10, Maturity:{" "}
                {hoveredPoint.marketMaturity}/10)
              </span>
            </div>
            <Link
              href={`/dashboard/reports/${hoveredPoint.reportId}`}
              className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
            >
              Open Dossier <ArrowRight className="size-3" />
            </Link>
          </div>
        ) : (
          <div className="text-neutral-500">
            Hover over radar nodes to inspect market quadrant &amp; opportunity
            score
          </div>
        )}
      </div>
    </div>
  );
}
