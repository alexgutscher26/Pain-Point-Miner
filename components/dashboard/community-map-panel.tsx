"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Flame, Layers3, MapPinned } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { iconTile, secondaryBtn } from "@/components/landing/primitives";
import type {
  CommunityPainPointRow,
  SubredditCommunityNode,
} from "@/lib/community-map";

type CommunityMapPanelProps = {
  nodes: SubredditCommunityNode[];
  selectedWindowLabel: string;
};

function toIntensityTone(intensity: number) {
  if (intensity >= 8) {
    return {
      text: "#c2410c",
      badge: "High intensity",
    };
  }

  if (intensity >= 6) {
    return {
      text: "#404040",
      badge: "Rising pain",
    };
  }

  return {
    text: "#737373",
    badge: "Emerging signal",
  };
}

function getDesktopSpan(
  node: SubredditCommunityNode,
  largestCount: number,
): { colSpan: string; rowSpan: string } {
  const ratio = largestCount > 0 ? node.painPointCount / largestCount : 0;

  if (ratio >= 0.85) {
    return { colSpan: "md:col-span-2", rowSpan: "" };
  }

  return { colSpan: "md:col-span-1", rowSpan: "" };
}

function formatUrgency(urgency: number | null) {
  if ((urgency ?? 0) >= 8) return "Extreme urgency";
  if ((urgency ?? 0) >= 5) return "High urgency";
  if ((urgency ?? 0) > 0) return "Moderate urgency";
  return "Unscored urgency";
}

function formatSentiment(sentiment: string | null) {
  if (!sentiment) return "Unknown sentiment";
  return sentiment.charAt(0).toUpperCase() + sentiment.slice(1);
}

function formatDifficulty(difficulty: string | null) {
  const map: Record<string, { label: string; color: string }> = {
    weekend_project: {
      label: "Weekend Project",
      color: "border-black/5 bg-green-400 text-green-900",
    },
    side_project: {
      label: "Side Project",
      color: "border-black/5 bg-blue-400 text-blue-900",
    },
    startup_mvp: {
      label: "Startup MVP",
      color: "border-black/5 bg-orange-400 text-neutral-900",
    },
    vc_scale_moat: {
      label: "VC-Scale Moat",
      color: "border-black/5 bg-purple-400 text-purple-900",
    },
  };
  return map[difficulty || "weekend_project"] || map.weekend_project;
}

function CommunityPainPointCard({
  painPoint,
}: {
  painPoint: CommunityPainPointRow;
}) {
  const tone = toIntensityTone(painPoint.score);

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm leading-tight font-medium text-neutral-900">
            {painPoint.title}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
            <span>{formatUrgency(painPoint.urgency)}</span>
            <span className="size-1 rounded-full bg-neutral-300" />
            <span>{formatSentiment(painPoint.sentiment)}</span>
            <span className="size-1 rounded-full bg-neutral-300" />
            {(() => {
              const { label, color } = formatDifficulty(painPoint.difficulty);
              return (
                <span
                  className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${color}`}
                >
                  {label}
                </span>
              );
            })()}
            <span className="size-1 rounded-full bg-neutral-300" />
            <span>{Math.max(0, painPoint.mentionCount ?? 0)} mentions</span>
          </div>
        </div>
        <div
          className="shrink-0 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-xs font-medium"
          style={{ color: tone.text }}
        >
          {painPoint.score}/10
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-neutral-200 pt-3">
        <div>
          <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
            Investigation
          </p>
          <p className="mt-1 text-sm font-medium text-neutral-900">
            {painPoint.reportTitle}
          </p>
        </div>
        <Link
          href={`/dashboard/reports/${painPoint.reportId}`}
          className={cn(secondaryBtn, "px-3 py-1.5 text-xs")}
        >
          Open report
          <ExternalLink className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function CommunityMapPanel({
  nodes,
  selectedWindowLabel,
}: CommunityMapPanelProps) {
  const [selectedNode, setSelectedNode] =
    useState<SubredditCommunityNode | null>(null);
  const largestCount = nodes[0]?.painPointCount ?? 0;

  return (
    <>
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
        <div className="flex items-center justify-between gap-4 border-b border-neutral-200 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={cn(
                iconTile,
                "size-8 shrink-0 rounded-lg bg-orange-400 text-neutral-900",
              )}
            >
              <MapPinned className="size-4" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h4 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
                Community Map
              </h4>
              <p className="mt-0.5 truncate text-xs text-neutral-500">
                Subreddit problem density over {selectedWindowLabel}
              </p>
            </div>
          </div>
          <div className="hidden shrink-0 items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] font-medium text-neutral-600 sm:flex">
            <Flame className="size-3 text-[#c2410c]" strokeWidth={2.5} />
            Color = avg intensity
          </div>
        </div>

        {nodes.length === 0 ? (
          <div className="flex min-h-[280px] flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <div
              className={cn(
                iconTile,
                "size-10 rounded-lg bg-orange-400 text-neutral-900",
              )}
            >
              <MapPinned className="size-4" strokeWidth={2.5} />
            </div>
            <div className="space-y-1">
              <p className="font-display text-base font-medium text-neutral-900">
                No community map yet
              </p>
              <p className="max-w-md text-sm leading-relaxed text-neutral-500">
                Run more investigations in this time window to see where pain is
                concentrating across subreddits.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="hidden flex-1 gap-3 p-4 md:grid md:grid-cols-2">
              {nodes.map((node) => {
                const tone = toIntensityTone(node.averageIntensity);
                const span = getDesktopSpan(node, largestCount);

                return (
                  <button
                    key={node.subreddit}
                    type="button"
                    onClick={() => setSelectedNode(node)}
                    className={cn(
                      "group cursor-pointer rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-left transition-colors hover:border-neutral-400 hover:bg-white",
                      span.colSpan,
                      span.rowSpan,
                    )}
                  >
                    <div className="flex h-full flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-neutral-900">
                            {node.label}
                          </p>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            {node.painPointCount} pain points
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md border border-neutral-200 bg-white px-2 py-1 font-mono text-[11px] font-medium text-neutral-600">
                          {tone.badge}
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p
                            className="font-mono text-xl leading-none font-medium tracking-[-0.03em]"
                            style={{ color: tone.text }}
                          >
                            {node.averageIntensity}/10
                          </p>
                          <p className="mt-1 text-xs text-neutral-500">
                            avg intensity
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-sm font-medium text-neutral-900">
                            {node.averageUrgency}/10
                          </p>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            urgency
                          </p>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 md:hidden">
              {nodes.map((node) => {
                const tone = toIntensityTone(node.averageIntensity);
                return (
                  <button
                    key={node.subreddit}
                    type="button"
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-left transition-colors hover:border-neutral-400"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-neutral-900">
                          {node.label}
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">
                          {node.painPointCount} pain points
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className="font-mono text-lg leading-none font-medium tracking-[-0.03em]"
                          style={{ color: tone.text }}
                        >
                          {node.averageIntensity}/10
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">
                          avg intensity
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-neutral-200 bg-neutral-50 px-5 py-3">
              <p className="text-xs leading-relaxed text-neutral-500">
                Largest blocks reflect pain-point count. Darker tones indicate
                stronger average intensity.
              </p>
            </div>
          </>
        )}
      </div>

      <Drawer
        open={Boolean(selectedNode)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedNode(null);
          }
        }}
        direction="right"
      >
        <DrawerContent className="border-l border-neutral-200 bg-white text-neutral-900 sm:max-w-xl">
          {selectedNode ? (
            <>
              <DrawerHeader className="border-b border-neutral-200 px-6 py-5 text-left">
                <div className="flex items-center gap-2 text-neutral-500">
                  <Layers3 className="size-4" />
                  <p className="font-mono text-[11px] tracking-[0.12em] uppercase">
                    Community drill-in
                  </p>
                </div>
                <DrawerTitle className="font-display mt-2 text-xl font-medium tracking-tight text-neutral-900">
                  {selectedNode.label}
                </DrawerTitle>
                <DrawerDescription className="mt-2 text-sm text-neutral-500">
                  {selectedNode.painPointCount} pain points, average intensity{" "}
                  {selectedNode.averageIntensity}/10, average urgency{" "}
                  {selectedNode.averageUrgency}/10.
                </DrawerDescription>
              </DrawerHeader>
              <div className="space-y-4 overflow-y-auto bg-neutral-50 px-6 py-6">
                {selectedNode.topPainPoints.map((painPoint) => (
                  <CommunityPainPointCard
                    key={painPoint.id}
                    painPoint={painPoint}
                  />
                ))}
              </div>
            </>
          ) : null}
        </DrawerContent>
      </Drawer>
    </>
  );
}
