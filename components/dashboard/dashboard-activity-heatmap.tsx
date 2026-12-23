"use client";

import { useState } from "react";
import { ActivityHeatmapData, HeatmapDay } from "@/lib/dashboard-analytics";
import { Calendar, Flame, Zap, Award } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

interface DashboardActivityHeatmapProps {
  data: ActivityHeatmapData;
  className?: string;
}

export function DashboardActivityHeatmap({
  data,
  className = "",
}: DashboardActivityHeatmapProps) {
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);

  // Group into weeks of 7 days
  const weeks: HeatmapDay[][] = [];
  let currentWeek: HeatmapDay[] = [];

  // Align starting day of week
  const firstDayOfWeek = data.days[0]?.dayOfWeek ?? 0;
  // Pad if first day is not Sunday (0)
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push({
      date: `pad-${i}`,
      dayOfWeek: i,
      count: 0,
      painPointsCount: 0,
      runsCount: 0,
      level: 0,
    });
  }

  for (const day of data.days) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  const levelClass = (level: number) => {
    if (level === 4) return "bg-[#c2410c]";
    if (level === 3) return "bg-orange-400 hover:bg-orange-500";
    if (level === 2) return "bg-orange-200 hover:bg-orange-300";
    if (level === 1) return "bg-neutral-200 hover:bg-neutral-300";
    return "bg-neutral-100 hover:bg-neutral-200";
  };

  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-xl border border-neutral-200 bg-white shadow-xs",
        className,
      )}
    >
      {/* Header & Stats */}
      <div className="flex flex-col gap-3 border-b border-neutral-200 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={cn(
                iconTile,
                "size-8 shrink-0 rounded-lg bg-green-400 text-green-900",
              )}
            >
              <Calendar className="size-4" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h4 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
                Scan &amp; Insight Activity
              </h4>
              <p className="mt-0.5 truncate text-xs text-neutral-500">
                Daily market ingestion over past 90 days
              </p>
            </div>
          </div>
        </div>

        {/* Quick Streak Stats */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <div className="flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1">
            <Flame className="size-3 text-[#c2410c]" strokeWidth={2.5} />
            <span className="text-neutral-500">Streak:</span>
            <strong className="font-mono font-medium text-neutral-900">
              {data.currentStreak}d
            </strong>
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1">
            <Award className="size-3 text-purple-600" strokeWidth={2.5} />
            <span className="text-neutral-500">Best:</span>
            <strong className="font-mono font-medium text-neutral-900">
              {data.longestStreak}d
            </strong>
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1">
            <Zap className="size-3 text-[#1c6b30]" strokeWidth={2.5} />
            <span className="text-neutral-500">Total:</span>
            <strong className="font-mono font-medium text-neutral-900">
              {data.totalPainPoints} insights
            </strong>
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="flex flex-1 flex-col justify-center px-5 py-4">
        <div
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
          }}
        >
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {week.map((day, dIdx) => {
                const isPadding = day.date.startsWith("pad-");
                if (isPadding) {
                  return (
                    <div
                      key={dIdx}
                      className="aspect-square w-full opacity-0"
                    />
                  );
                }

                return (
                  <div
                    key={day.date}
                    onMouseEnter={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className={cn(
                      "aspect-square w-full cursor-pointer rounded-[3px] transition-transform hover:scale-110",
                      levelClass(day.level),
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-neutral-500">
          <span>90 days ago</span>
          <span>Today</span>
        </div>
      </div>

      {/* Footer Details / Legend & Tooltip readout */}
      <div className="mt-auto flex flex-col justify-between gap-2 border-t border-neutral-200 px-5 py-3 text-xs">
        {/* Dynamic Tooltip Info */}
        <div className="flex min-h-[1.5rem] items-center text-neutral-600">
          {hoveredDay ? (
            <span>
              <strong className="font-medium text-neutral-900">
                {new Date(hoveredDay.date + "T00:00:00").toLocaleDateString(
                  "en-US",
                  {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  },
                )}
              </strong>
              :{" "}
              {hoveredDay.count === 0
                ? "No activity recorded"
                : `${hoveredDay.painPointsCount} pain points extracted across ${hoveredDay.runsCount} scan(s)`}
            </span>
          ) : (
            <span className="text-neutral-500">
              Hover over a square to inspect daily extraction volume
            </span>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-[10px] text-neutral-500">
          <span>Less</span>
          <div className="size-2.5 rounded-[2px] bg-neutral-100" />
          <div className="size-2.5 rounded-[2px] bg-neutral-200" />
          <div className="size-2.5 rounded-[2px] bg-orange-200" />
          <div className="size-2.5 rounded-[2px] bg-orange-400" />
          <div className="size-2.5 rounded-[2px] bg-[#c2410c]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
