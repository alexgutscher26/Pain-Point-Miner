import React from "react";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

const TILE_TINTS: Record<string, string> = {
  orange: "bg-orange-400 text-neutral-900",
  blue: "bg-blue-400 text-blue-900",
  green: "bg-green-400 text-green-900",
  purple: "bg-purple-400 text-purple-900",
  teal: "bg-blue-400 text-blue-900",
  neutral: "bg-neutral-200 text-neutral-700",
};

export function MetricCard({
  title,
  value,
  icon,
  progress,
  subtext,
  trend,
  trendSub,
  badge,
  isHighlight,
  tint,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  progress?: number;
  subtext?: string;
  trend?: string;
  trendSub?: string;
  badge?: string;
  isHighlight?: boolean;
  tint?: "orange" | "blue" | "green" | "purple" | "teal" | "neutral";
}) {
  const tintKey = tint ?? (isHighlight ? "orange" : "neutral");
  return (
    <div className="flex h-full flex-col rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
          {title}
        </p>
        <span
          className={cn(iconTile, "size-8 rounded-lg", TILE_TINTS[tintKey])}
        >
          {icon}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline gap-2">
        <p className="font-mono text-[28px] leading-none font-medium tracking-[-0.03em] break-words text-[#c2410c]">
          {value}
        </p>
        {trend && (
          <span className="flex items-center gap-0.5 font-mono text-[11px] font-medium text-[#1c6b30]">
            <TrendingUp className="size-3" strokeWidth={2.5} /> {trend}
          </span>
        )}
        {badge && (
          <span className="inline-flex items-center rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium text-[#1c6e30]">
            {badge}
          </span>
        )}
      </div>

      {progress !== undefined && (
        <div className="mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-neutral-200 ring-inset">
            <div
              className="h-full rounded-full bg-[#c2410c]"
              style={{ width: `${progress}%` }}
            />
          </div>
          {subtext && (
            <p className="mt-2 text-xs leading-relaxed text-neutral-500">
              {subtext}
            </p>
          )}
        </div>
      )}

      {trendSub && (
        <p className="mt-2 text-xs leading-relaxed text-neutral-500">
          {trendSub}
        </p>
      )}
      {!trendSub && progress === undefined && subtext && (
        <p className="mt-2 text-xs leading-relaxed text-neutral-500">
          {subtext}
        </p>
      )}
    </div>
  );
}
