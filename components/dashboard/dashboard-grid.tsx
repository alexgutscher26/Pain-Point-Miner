"use client";

import React, { useState, useTransition } from "react";
import {
  GripVertical,
  RotateCcw,
  SlidersHorizontal,
  Check,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { notify } from "@/lib/notifications";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { cn } from "@/lib/utils";
import { primaryBtn, secondaryBtn } from "@/components/landing/primitives";

export type DashboardCardId =
  | "metrics"
  | "quick-actions"
  | "search-hero"
  | "top-opportunities"
  | "market-radar"
  | "activity-heatmap"
  | "cluster-growth"
  | "community-map"
  | "recent-reports";

export const DEFAULT_CARD_ORDER: DashboardCardId[] = [
  "search-hero",
  "metrics",
  "quick-actions",
  "top-opportunities",
  "market-radar",
  "recent-reports",
  "community-map",
  "activity-heatmap",
  "cluster-growth",
];

/** Bento spans on the 12-column desktop grid. */
const CARD_SPANS: Record<DashboardCardId, string> = {
  metrics: "xl:col-span-12",
  "quick-actions": "xl:col-span-12",
  "search-hero": "xl:col-span-12",
  "top-opportunities": "xl:col-span-7",
  "market-radar": "xl:col-span-5",
  "activity-heatmap": "xl:col-span-5",
  "cluster-growth": "xl:col-span-12",
  "community-map": "xl:col-span-7",
  "recent-reports": "xl:col-span-12",
};

const CARD_TITLES: Record<DashboardCardId, string> = {
  metrics: "Core Metrics & Quotas",
  "quick-actions": "Quick Actions Panel",
  "search-hero": "Live Reddit Search Hero",
  "top-opportunities": "Top Opportunities This Week",
  "market-radar": "Market Competition Radar (2D)",
  "activity-heatmap": "Scan & Insight Activity Heatmap",
  "cluster-growth": "Cluster Growth Sparkline",
  "community-map": "Target Communities Map",
  "recent-reports": "Recent Investigations & Market Pulse",
};

interface DashboardGridProps {
  initialCardOrder?: DashboardCardId[];
  metricsSlot: React.ReactNode;
  quickActionsSlot?: React.ReactNode;
  searchHeroSlot: React.ReactNode;
  topOpportunitiesSlot: React.ReactNode;
  marketRadarSlot?: React.ReactNode;
  heatmapSlot: React.ReactNode;
  clusterGrowthSlot: React.ReactNode;
  communityMapSlot: React.ReactNode;
  recentReportsSlot: React.ReactNode;
}

export function DashboardGrid({
  initialCardOrder,
  metricsSlot,
  quickActionsSlot,
  searchHeroSlot,
  topOpportunitiesSlot,
  marketRadarSlot,
  heatmapSlot,
  clusterGrowthSlot,
  communityMapSlot,
  recentReportsSlot,
}: DashboardGridProps) {
  const sanitizeOrder = (order?: DashboardCardId[]): DashboardCardId[] => {
    if (!order || !Array.isArray(order) || order.length === 0) {
      return DEFAULT_CARD_ORDER;
    }
    const valid = order.filter((id) => DEFAULT_CARD_ORDER.includes(id));
    // Append any missing default cards
    for (const d of DEFAULT_CARD_ORDER) {
      if (!valid.includes(d)) valid.push(d);
    }
    return valid;
  };

  const [cardOrder, setCardOrder] = useState<DashboardCardId[]>(() =>
    sanitizeOrder(initialCardOrder),
  );
  const [isReordering, setIsReordering] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  const persistLayout = (newOrder: DashboardCardId[]) => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/settings/layout", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cardOrder: newOrder }),
        });
        if (!res.ok) {
          throw new Error("Failed to save layout");
        }
      } catch {
        notify.error("Could not save dashboard layout preferences.");
      }
    });
  };

  const moveCard = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= cardOrder.length) return;
    const updated = [...cardOrder];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setCardOrder(updated);
    persistLayout(updated);
  };

  const resetLayout = () => {
    setCardOrder(DEFAULT_CARD_ORDER);
    persistLayout(DEFAULT_CARD_ORDER);
    notify.success("Dashboard layout reset to default.");
  };

  const slotMap: Record<DashboardCardId, React.ReactNode> = {
    metrics: metricsSlot,
    "quick-actions": quickActionsSlot,
    "search-hero": searchHeroSlot,
    "top-opportunities": topOpportunitiesSlot,
    "market-radar": marketRadarSlot,
    "activity-heatmap": heatmapSlot,
    "cluster-growth": clusterGrowthSlot,
    "community-map": communityMapSlot,
    "recent-reports": recentReportsSlot,
  };

  return (
    <div className="space-y-4">
      {/* Layout Customizer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-neutral-500">
          {isReordering
            ? "Drag a card, or use the arrows, to change its position."
            : "Overview sections"}
        </p>

        <div className="ml-auto flex items-center gap-2">
          {isReordering && (
            <button
              type="button"
              onClick={resetLayout}
              className={cn(secondaryBtn, "h-8 px-3 text-xs")}
            >
              <RotateCcw className="size-3.5" />
              <span>Reset Default</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsReordering((prev) => {
                if (prev) {
                  notify.success("Layout arrangement saved.");
                }
                return !prev;
              });
            }}
            className={
              isReordering
                ? cn(primaryBtn, "h-8 px-3 text-xs")
                : cn(secondaryBtn, "h-8 px-3 text-xs")
            }
          >
            {isReordering ? (
              <>
                <Check className="size-3.5" />
                <span>Done Editing</span>
              </>
            ) : (
              <>
                <SlidersHorizontal className="size-3.5 text-neutral-500" />
                <span>Reorder Cards</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bento Grid of Reorderable Cards */}
      <div className="grid grid-flow-dense grid-cols-1 items-stretch gap-4 xl:grid-cols-12">
        {cardOrder.map((cardId, index) => {
          const isDragging = draggedIndex === index;
          const isDragOver = dragOverIndex === index && draggedIndex !== index;

          return (
            <div
              key={cardId}
              draggable={isReordering}
              onDragStart={(e) => {
                setDraggedIndex(index);
                e.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverIndex(index);
              }}
              onDragLeave={() => {
                if (dragOverIndex === index) setDragOverIndex(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedIndex !== null && draggedIndex !== index) {
                  moveCard(draggedIndex, index);
                }
                setDraggedIndex(null);
                setDragOverIndex(null);
              }}
              className={cn(
                "relative min-w-0 transition-all duration-200",
                CARD_SPANS[cardId],
                isDragging &&
                  "scale-[0.99] rounded-xl opacity-40 ring-2 ring-[#c2410c]/40",
                isDragOver &&
                  "scale-[1.005] rounded-xl ring-2 ring-[#c2410c] ring-offset-4",
                isReordering &&
                  "space-y-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-2",
              )}
            >
              {/* Reorder Header Badge in Customization Mode */}
              {isReordering && (
                <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-3 py-2 text-neutral-900 shadow-xs">
                  <div className="flex items-center gap-2">
                    <GripVertical className="size-4 cursor-grab text-neutral-400 active:cursor-grabbing" />
                    <span className="text-xs font-medium">
                      {CARD_TITLES[cardId]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveCard(index, index - 1)}
                      className="cursor-pointer rounded-md p-1 transition-colors hover:bg-neutral-100 disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === cardOrder.length - 1}
                      onClick={() => moveCard(index, index + 1)}
                      className="cursor-pointer rounded-md p-1 transition-colors hover:bg-neutral-100 disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* The Actual Card Component with Error Boundary */}
              <SectionErrorBoundary title={CARD_TITLES[cardId]}>
                <div className="h-full">{slotMap[cardId]}</div>
              </SectionErrorBoundary>
            </div>
          );
        })}
      </div>
    </div>
  );
}
