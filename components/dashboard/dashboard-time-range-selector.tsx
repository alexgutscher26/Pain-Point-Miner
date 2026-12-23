"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

export type TimeRangeWindow = "24h" | "7d" | "30d" | "90d" | "1y" | "all";

export const TIME_RANGE_OPTIONS: {
  id: TimeRangeWindow;
  label: string;
  subLabel: string;
}[] = [
  { id: "24h", label: "24h", subLabel: "Realtime" },
  { id: "7d", label: "7d", subLabel: "Past Week" },
  { id: "30d", label: "30d", subLabel: "Past Month" },
  { id: "90d", label: "90d", subLabel: "Quarter" },
  { id: "1y", label: "1y", subLabel: "1 Year" },
  { id: "all", label: "All", subLabel: "All Time" },
];

interface DashboardTimeRangeSelectorProps {
  currentWindow: string;
  className?: string;
}

export function DashboardTimeRangeSelector({
  currentWindow,
  className = "",
}: DashboardTimeRangeSelectorProps) {
  const searchParams = useSearchParams();

  const getHref = (windowId: TimeRangeWindow) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("window", windowId);
    return `/dashboard?${params.toString()}`;
  };

  // Normalize currentWindow: "realtime" maps to "24h"
  const activeWindow: TimeRangeWindow =
    currentWindow === "realtime"
      ? "24h"
      : TIME_RANGE_OPTIONS.some((o) => o.id === currentWindow)
        ? (currentWindow as TimeRangeWindow)
        : "30d";

  return (
    <div className={cn("flex max-w-full items-center gap-2", className)}>
      <span
        className={cn(
          iconTile,
          "hidden size-6 shrink-0 rounded-md bg-blue-400 text-blue-900 sm:flex",
        )}
      >
        <Clock className="size-3" strokeWidth={2.5} />
      </span>
      <div className="scrollbar-none flex items-center gap-1.5 overflow-x-auto">
        {TIME_RANGE_OPTIONS.map((opt) => {
          const isActive = activeWindow === opt.id;
          return (
            <Link
              key={opt.id}
              href={getHref(opt.id)}
              title={opt.subLabel}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                isActive
                  ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                  : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
              )}
            >
              {opt.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
