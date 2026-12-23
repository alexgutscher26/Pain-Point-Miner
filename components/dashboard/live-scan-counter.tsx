"use client";

import {
  Search,
  Filter,
  MessageSquare,
  Sparkles,
  Radio,
  Layers,
} from "lucide-react";
import { type MiningPhase } from "@/hooks/use-mining-stream";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

export interface LiveScanCounterProps {
  postsFetched: number;
  postsSkipped: number;
  commentsFetched: number;
  painPointCount: number;
  subreddits: string[];
  phase: MiningPhase;
  progress: number;
  className?: string;
}

export function LiveScanCounter({
  postsFetched,
  postsSkipped,
  commentsFetched,
  painPointCount,
  subreddits,
  phase,
  progress,
  className = "",
}: LiveScanCounterProps) {
  void progress;
  const isScanning = phase === "scanning" || phase === "running";
  const isExtracting = phase === "extracting";
  const isClustering = phase === "clustering";
  const isDone = phase === "completed";

  return (
    <div className={cn("space-y-5", className)}>
      {/* Live Counter Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Card 1: Posts Scanned */}
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                <Search className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Posts scanned
              </span>
            </div>
            <span
              className={cn(
                iconTile,
                "size-8 rounded-lg bg-blue-400 text-blue-900",
              )}
            >
              <Search className="size-4" strokeWidth={2.5} />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] leading-none font-medium tracking-[-0.03em] text-[#c2410c] tabular-nums">
              {postsFetched.toLocaleString()}
            </span>
            <span className="text-sm text-neutral-500">posts</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-sm text-neutral-500">
            {isScanning && (
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c2410c] opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-[#c2410c]" />
              </span>
            )}
            <Radio className="size-3.5 text-neutral-400" />
            <span>
              {isScanning
                ? "Live stream active"
                : isDone
                  ? "Extraction complete"
                  : "Ingestion parsed"}
            </span>
          </div>
        </div>

        {/* Card 2: Filtered Noise */}
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-purple-400 text-purple-900")}>
                <Filter className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Filtered noise
              </span>
            </div>
            <span
              className={cn(
                iconTile,
                "size-8 rounded-lg bg-purple-400 text-purple-900",
              )}
            >
              <Filter className="size-4" strokeWidth={2.5} />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] leading-none font-medium tracking-[-0.03em] text-[#c2410c] tabular-nums">
              {postsSkipped.toLocaleString()}
            </span>
            <span className="text-sm text-neutral-500">skipped</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            Deleted &amp; low-relevance
          </p>
        </div>

        {/* Card 3: Comments & Threads */}
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-green-400 text-green-900")}>
                <MessageSquare className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Discussions
              </span>
            </div>
            <span
              className={cn(
                iconTile,
                "size-8 rounded-lg bg-green-400 text-green-900",
              )}
            >
              <MessageSquare className="size-4" strokeWidth={2.5} />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] leading-none font-medium tracking-[-0.03em] text-[#c2410c] tabular-nums">
              {commentsFetched.toLocaleString()}
            </span>
            <span className="text-sm text-neutral-500">comments</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-sm leading-relaxed text-neutral-500">
            {isExtracting && (
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c2410c] opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-[#c2410c]" />
              </span>
            )}
            <span>
              {isExtracting
                ? "Traversing comment trees"
                : "Deep trees analyzed"}
            </span>
          </div>
        </div>

        {/* Card 4: Discovered Pain Points */}
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
                <Sparkles className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Pain points
              </span>
            </div>
            <span
              className={cn(
                iconTile,
                "size-8 rounded-lg bg-orange-400 text-neutral-900",
              )}
            >
              <Sparkles className="size-4" strokeWidth={2.5} />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] leading-none font-medium tracking-[-0.03em] text-[#c2410c] tabular-nums">
              {painPointCount.toLocaleString()}
            </span>
            <span className="text-sm text-neutral-500">insights</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            {isClustering ? "Clustering themes..." : "High-conviction gaps"}
          </p>
        </div>
      </div>

      {/* Per-Subreddit Breakdown Pills */}
      {subreddits.length > 0 && (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-purple-400 text-purple-900")}>
                <Layers className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Target communities ({subreddits.length})
              </span>
            </div>
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              {phase === "completed" ? "All scanned" : "Live ingestion"}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {subreddits.map((sub, idx) => (
              <span
                key={sub}
                className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-xs text-neutral-700"
              >
                <span className="text-neutral-400">r/</span>
                <span>{sub}</span>
                {isScanning && idx === 0 && (
                  <span className="ml-0.5 size-1.5 animate-pulse rounded-full bg-[#c2410c]" />
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
