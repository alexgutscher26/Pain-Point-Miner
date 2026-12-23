"use client";

import { useMemo, useEffect } from "react";
import {
  CheckCircle2,
  Eye,
  ArrowRight,
  Clock,
  Sparkles,
  Search,
  BrainCircuit,
  BarChart4,
  AlertTriangle,
} from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMiningStream, type MiningPhase } from "@/hooks/use-mining-stream";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { LiveScanCounter } from "@/components/dashboard/live-scan-counter";
import { iconTile, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export default function AnalysisPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const scraperId = searchParams.get("id");

  const {
    phase,
    message: statusText,
    progress,
    painPointCount,
    postsFetched,
    postsSkipped,
    commentsFetched,
    subreddits,
    timeWindow,
    customPatterns,
    throttleWarnings,
    isDone,
    hasFailed,
    hasHydrated,
  } = useMiningStream(scraperId);

  // New: Graceful redirect if ID is missing or invalid
  useEffect(() => {
    if (!scraperId) {
      router.push("/dashboard/search");
    }
  }, [scraperId, router]);

  // New: Toast management for mining operations
  useEffect(() => {
    if (!scraperId || !hasHydrated) return;

    if (hasFailed) {
      toast.error("Analysis Failed", {
        description: "There was a problem processing the Reddit data.",
        id: `mining-${scraperId}`,
        action: {
          label: "Retry",
          onClick: () => window.location.reload(), // Simple retry by reload for now, or could re-trigger mining
        },
      });
      return;
    }

    if (isDone) {
      if (painPointCount === 0) {
        toast.info("Scan complete — no strong pain points", {
          description:
            "No scan credit was used. Open the report to see what we checked and how to widen your next scan.",
          id: `mining-${scraperId}`,
          duration: 6000,
        });
        return;
      }
      toast.success("Mining Complete", {
        description: `Discovered ${painPointCount} unique pain points.`,
        id: `mining-${scraperId}`,
        duration: 5000,
      });
      return;
    }

    if (progress > 0 && progress < 100) {
      toast.info(`Mining in progress: ${progress}%`, {
        description: statusText,
        id: `mining-${scraperId}`,
        duration: Infinity, // Keep it visible until complete or failed
      });
    }

    return () => {
      // Clear progress toast if it's still there when unmounting
      if (!isDone && !hasFailed) {
        toast.dismiss(`mining-${scraperId}`);
      }
    };
  }, [
    scraperId,
    hasHydrated,
    isDone,
    hasFailed,
    progress,
    painPointCount,
    statusText,
  ]);

  // Derive step status from the live SSE phase
  const steps = useMemo(() => {
    const phaseOrder: MiningPhase[] = [
      "scanning",
      "extracting",
      "clustering",
      "completed",
    ];
    const currentIdx = phaseOrder.indexOf(phase);

    function stepStatus(
      stepPhase: MiningPhase,
    ): "completed" | "in-progress" | "pending" {
      const stepIdx = phaseOrder.indexOf(stepPhase);
      if (phase === "completed" || phase === "failed" || phase === "canceled")
        return "completed";
      if (currentIdx > stepIdx) return "completed";
      if (currentIdx === stepIdx) return "in-progress";
      return "pending";
    }

    return [
      {
        icon: <Search className="size-4" />,
        title: "Collecting Reddit posts...",
        description:
          postsFetched > 0
            ? `Found ${postsFetched} posts across ${
                subreddits.length > 0
                  ? subreddits
                      .map((s) => `r/${s}`)
                      .slice(0, 3)
                      .join(", ")
                  : "target subreddits"
              }.`
            : subreddits.length > 0
              ? `Scanning r/${subreddits[0]}${subreddits.length > 1 ? ` and ${subreddits.length - 1} more...` : "..."}`
              : "Analyzing search relevance...",
        status: stepStatus("scanning"),
      },
      {
        icon: <BrainCircuit className="size-4" />,
        title: "Extracting pain points...",
        description:
          painPointCount > 0
            ? `Discovered ${painPointCount} unique frustration markers.`
            : "AI is reading content for intensity and budget...",
        status: stepStatus("extracting"),
      },
      {
        icon: <Sparkles className="size-4" />,
        title: "Clustering repeated themes...",
        description:
          phase === "completed" || phase === "clustering"
            ? painPointCount > 0
              ? `Clustered ${painPointCount} insights into high-value opportunities.`
              : "No repeated pain themes passed the signal threshold."
            : "Structuring data hierarchies for the final report...",
        status: stepStatus("clustering"),
      },
      {
        icon: <BarChart4 className="size-4" />,
        title: "Finalizing Report...",
        description: isDone
          ? painPointCount > 0
            ? "Scoring market viability and difficulty scores."
            : "Preparing your scan summary and next steps."
          : "Preparing your analysis dashboard...",
        status: stepStatus("completed"),
      },
    ];
  }, [phase, postsFetched, painPointCount, subreddits, isDone]);

  if (!hasHydrated && scraperId) {
    return <AnalysisSkeletonView />;
  }

  return (
    <div className="relative flex min-h-[calc(100vh-10rem)] w-full flex-col items-center bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      <div
        aria-hidden
        className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
      />

      {/* Header */}
      <div className="relative w-full px-4 pt-10 pb-8 sm:px-10 sm:pt-14">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <Eye className="size-2.5 animate-pulse" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Live scan
            </span>
          </div>
          <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
            Mining Market Secrets
          </h1>
          <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
            Our specialized algorithms are decoding the Reddit pulse for you.
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-neutral-600 shadow-xs">
            <Clock className="size-3.5 text-neutral-500" />
            Active window: {timeWindow}
          </span>
        </div>
      </div>

      <div className="relative w-full px-4 pb-14 sm:px-10">
        <div className="mx-auto w-full max-w-3xl space-y-5">
          {/* Progress Card */}
          <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
            <div className="space-y-8 p-5 sm:p-8">
              {/* Rate Limit Warnings */}
              {throttleWarnings.length > 0 && (
                <div className="space-y-2.5 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs leading-relaxed text-neutral-700">
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                    >
                      <AlertTriangle className="size-2.5" strokeWidth={2.5} />
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-600 uppercase">
                      Mining alerts
                    </span>
                  </div>
                  {throttleWarnings.map((warning) => (
                    <div
                      key={warning}
                      className="flex gap-2 border-l-2 border-[#c2410c] pl-3"
                    >
                      <span className="font-mono text-[#c2410c] tabular-nums">
                        [
                        {new Date().toLocaleTimeString([], {
                          hour12: false,
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                        ]
                      </span>
                      <span className="font-medium">{warning}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Overall Progress */}
              <div className="space-y-3">
                <div className="flex items-end justify-between gap-3">
                  <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                    Analysis progress
                  </span>
                  <span className="font-mono text-[28px] leading-none font-medium tracking-[-0.03em] text-[#c2410c] tabular-nums">
                    {progress}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                  <div
                    className="h-full rounded-full bg-[#c2410c] transition-all duration-1000"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <span className="size-1.5 animate-pulse rounded-full bg-[#c2410c]" />
                  {statusText}
                </div>
              </div>

              {/* Live Stream Ingestion & Extraction Counters */}
              <LiveScanCounter
                postsFetched={postsFetched}
                postsSkipped={postsSkipped}
                commentsFetched={commentsFetched}
                painPointCount={painPointCount}
                subreddits={subreddits}
                phase={phase}
                progress={progress}
              />

              {/* Timeline Steps */}
              <div className="rounded-xl border border-neutral-200 bg-white">
                <div className="flex items-center gap-2 border-b border-neutral-200 px-5 py-4">
                  <span className={cn(iconTile, "bg-green-400 text-green-900")}>
                    <Sparkles className="size-2.5" strokeWidth={2.5} />
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                    Execution pipeline
                  </span>
                </div>
                <div className="divide-y divide-neutral-200">
                  {steps.map((step, idx) => (
                    <AnalysisStep
                      key={step.title}
                      index={idx}
                      icon={step.icon}
                      title={step.title}
                      description={step.description}
                      status={
                        step.status as "completed" | "in-progress" | "pending"
                      }
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Footer info */}
            <div className="flex flex-col items-start justify-between gap-4 border-t border-neutral-200 bg-neutral-50 px-5 py-5 sm:flex-row sm:items-center sm:px-8">
              <div className="flex items-center gap-2 font-mono text-xs text-neutral-500">
                <Clock className="size-3.5" />
                {isDone ? "Mining complete" : `${progress}% — ${statusText}`}
              </div>
              <button
                disabled={!isDone}
                onClick={() => router.push(`/dashboard/reports/${scraperId}`)}
                className={cn(
                  primaryBtn,
                  "disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:shadow-none disabled:hover:ring-0",
                )}
              >
                {isDone
                  ? painPointCount > 0
                    ? "View Detailed Report"
                    : "View Scan Summary"
                  : hasFailed
                    ? "Scan Failed"
                    : "Processing..."}{" "}
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>

          {/* Pro Tip & Active Signals */}
          <div className="flex w-full flex-col gap-4">
            {customPatterns.length > 0 && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                <div className="mb-3 flex items-center gap-2">
                  <span
                    className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                  >
                    <Sparkles className="size-2.5" strokeWidth={2.5} />
                  </span>
                  <span className="text-xs font-medium text-neutral-600">
                    Active custom intelligence signals
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {customPatterns.map((pattern) => (
                    <div
                      key={pattern}
                      className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-xs text-neutral-700"
                    >
                      {pattern}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-start gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <span
                className={cn(
                  iconTile,
                  "size-8 rounded-lg bg-orange-400 text-neutral-900",
                )}
              >
                <Sparkles className="size-4" strokeWidth={2.5} />
              </span>
              <div>
                <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Intelligence protocol active
                </span>
                <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                  Our engine is specifically hunting for{" "}
                  <span className="font-medium text-neutral-900">
                    Pain Intensity
                  </span>
                  ,{" "}
                  <span className="font-medium text-neutral-900">Budgets</span>,
                  and{" "}
                  <span className="font-medium text-neutral-900">
                    Switching Costs
                  </span>
                  . We ignore generic comments to find high-conviction market
                  gaps.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalysisSkeletonView() {
  return (
    <div className="relative flex min-h-[calc(100vh-10rem)] w-full flex-col items-center bg-white">
      <div
        aria-hidden
        className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
      />

      <div className="relative w-full px-4 pt-10 pb-8 sm:px-10 sm:pt-14">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Skeleton className="h-3 w-20 rounded bg-neutral-100" />
          <Skeleton className="mt-3 h-10 w-72 rounded-lg bg-neutral-200" />
          <Skeleton className="mt-3 h-4 w-96 max-w-full rounded bg-neutral-100" />
          <Skeleton className="mt-5 h-7 w-40 rounded-lg bg-neutral-100" />
        </div>
      </div>

      <div className="relative w-full px-4 pb-14 sm:px-10">
        <div className="mx-auto w-full max-w-3xl space-y-5">
          <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
            <div className="space-y-8 p-5 sm:p-8">
              <div className="space-y-3">
                <div className="flex items-end justify-between">
                  <Skeleton className="h-3 w-28 rounded bg-neutral-100" />
                  <Skeleton className="h-7 w-14 rounded bg-neutral-200" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full bg-neutral-100" />
                <Skeleton className="h-3 w-48 rounded bg-neutral-100" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {["ct-sk1", "ct-sk2", "ct-sk3", "ct-sk4"].map((key) => (
                  <div
                    key={key}
                    className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
                      <Skeleton className="size-8 rounded-lg bg-neutral-100" />
                    </div>
                    <Skeleton className="h-7 w-24 rounded bg-neutral-200" />
                    <Skeleton className="h-3 w-32 rounded bg-neutral-100" />
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white">
                <div className="border-b border-neutral-200 px-5 py-4">
                  <Skeleton className="h-3 w-32 rounded bg-neutral-100" />
                </div>
                <div className="divide-y divide-neutral-200">
                  {["st-sk1", "st-sk2", "st-sk3", "st-sk4"].map((stepId) => (
                    <AnalysisSkeletonStep key={stepId} />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-50 px-5 py-5 sm:px-8">
              <Skeleton className="h-3 w-40 rounded bg-neutral-100" />
              <Skeleton className="h-10 w-44 rounded-lg bg-neutral-200" />
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
            <Skeleton className="size-8 rounded-lg bg-neutral-100" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-3 w-44 rounded bg-neutral-100" />
              <Skeleton className="h-4 w-full rounded bg-neutral-100" />
              <Skeleton className="h-4 w-5/6 rounded bg-neutral-100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalysisSkeletonStep() {
  return (
    <div className="flex gap-4 px-5 py-5 sm:px-6">
      <Skeleton className="h-4 w-5 rounded bg-neutral-100" />
      <Skeleton className="size-8 shrink-0 rounded-lg bg-neutral-100" />
      <div className="flex-1">
        <div className="mb-2 flex items-center gap-3">
          <Skeleton className="h-5 w-52 rounded bg-neutral-200" />
          <Skeleton className="h-5 w-20 rounded bg-neutral-100 md:block" />
        </div>
        <Skeleton className="h-4 w-full max-w-lg rounded bg-neutral-100" />
      </div>
    </div>
  );
}

function AnalysisStep({
  icon,
  title,
  description,
  status,
  index,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  status: "completed" | "in-progress" | "pending";
  index: number;
}) {
  return (
    <div
      className={`flex gap-4 px-5 py-5 transition-opacity duration-500 sm:px-6 ${
        status === "pending" ? "opacity-50" : "opacity-100"
      }`}
    >
      <span className="pt-1.5 font-mono text-sm font-medium text-[#c2410c]">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg border border-black/5 transition-all duration-500",
          status === "completed"
            ? "bg-green-400 text-green-900"
            : status === "in-progress"
              ? "bg-orange-400 text-neutral-900"
              : "bg-neutral-200 text-neutral-600",
        )}
      >
        {status === "completed" ? (
          <CheckCircle2 className="size-4" strokeWidth={2.5} />
        ) : (
          icon
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p
            className={`font-display text-base leading-snug font-medium ${
              status === "pending" ? "text-neutral-500" : "text-neutral-900"
            }`}
          >
            {title}
          </p>
          {status === "completed" && (
            <span className="rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] leading-none font-medium text-[#1c6e30]">
              Analyzed
            </span>
          )}
          {status === "in-progress" && (
            <span className="rounded-md bg-orange-100 px-2 py-1 font-mono text-[11px] leading-none font-medium text-neutral-900">
              In Progress
            </span>
          )}
        </div>
        <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-neutral-500">
          {description}
        </p>
      </div>
    </div>
  );
}
