"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Scale,
  Sparkles,
  Zap,
  Flame,
  DollarSign,
  Compass,
  Download,
  ChevronDown,
  Layers,
  ExternalLink,
} from "lucide-react";
import {
  ReportComparisonResult,
  compareReports,
  ComparisonReport,
} from "@/lib/comparison";
import { toast } from "sonner";
import { iconTile, secondaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

interface ComparisonViewProps {
  initialReportAId?: string;
  initialReportBId?: string;
  availableReports: Array<{
    id: string;
    keyword: string;
    date: string;
    painPointsCount: number;
    score: number;
  }>;
  fullReportsData: ComparisonReport[];
}

const ICON_TILE = {
  orange: "bg-orange-400 text-neutral-900",
  blue: "bg-blue-400 text-blue-900",
  green: "bg-green-400 text-green-900",
  purple: "bg-purple-400 text-purple-900",
  teal: "bg-teal-400 text-teal-900",
} as const;

const selectClass =
  "w-full cursor-pointer appearance-none rounded-lg border border-neutral-200 bg-white py-2 pr-9 pl-3 text-sm font-medium text-neutral-900 shadow-xs transition-colors outline-none hover:border-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200";

export function ComparisonView({
  initialReportAId,
  initialReportBId,
  availableReports,
  fullReportsData,
}: ComparisonViewProps) {
  const router = useRouter();
  const [selectedIdA, setSelectedIdA] = useState<string>(
    initialReportAId || availableReports[0]?.id || "",
  );
  const [selectedIdB, setSelectedIdB] = useState<string>(
    initialReportBId ||
      availableReports.find((r) => r.id !== selectedIdA)?.id ||
      availableReports[1]?.id ||
      "",
  );
  const [notionBusy, setNotionBusy] = useState(false);
  const [notionNotice, setNotionNotice] = useState<
    { type: "success"; url: string } | { type: "error"; message: string } | null
  >(null);

  const reportAData = fullReportsData.find((r) => r.id === selectedIdA);
  const reportBData = fullReportsData.find((r) => r.id === selectedIdB);

  const comparison: ReportComparisonResult | null =
    reportAData && reportBData
      ? compareReports(reportAData, reportBData)
      : null;

  const handleSelectA = (id: string) => {
    setSelectedIdA(id);
    router.replace(`/dashboard/compare?a=${id}&b=${selectedIdB}`, {
      scroll: false,
    });
  };

  const handleSelectB = (id: string) => {
    setSelectedIdB(id);
    router.replace(`/dashboard/compare?a=${selectedIdA}&b=${id}`, {
      scroll: false,
    });
  };

  const handleExportJSON = () => {
    if (!comparison) return;
    const blob = new Blob([JSON.stringify(comparison, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `comparison-${comparison.reportA.keyword}-vs-${comparison.reportB.keyword}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported comparison JSON");
  };

  const handleExportNotion = async () => {
    if (!reportAData || !reportBData || notionBusy) return;
    setNotionBusy(true);
    setNotionNotice(null);
    try {
      const response = await fetch("/api/export/notion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportIds: [reportAData.id, reportBData.id],
        }),
      });
      let payload: { url?: string; message?: string; error?: string } | null =
        null;
      try {
        payload = (await response.json()) as {
          url?: string;
          message?: string;
          error?: string;
        };
      } catch {
        payload = null;
      }
      if (!response.ok) {
        throw new Error(
          payload?.message ||
            payload?.error ||
            "Unable to export comparison to Notion.",
        );
      }
      if (!payload?.url) {
        throw new Error("Notion did not return a page link.");
      }
      setNotionNotice({ type: "success", url: payload.url });
      toast.success("Comparison exported to Notion.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to export comparison to Notion.";
      setNotionNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setNotionBusy(false);
    }
  };

  const handleExportCSV = () => {
    if (!comparison) return;
    const rows = [
      [
        "Metric",
        comparison.reportA.keyword,
        comparison.reportB.keyword,
        "Delta (B vs A)",
      ],
      [
        "Opportunity Score",
        comparison.reportA.opportunityScore,
        comparison.reportB.opportunityScore,
        `${comparison.deltas.opportunityScore.percentChange}%`,
      ],
      [
        "Pain Points Found",
        comparison.reportA.painPointsCount,
        comparison.reportB.painPointsCount,
        `${comparison.deltas.painPointsCount.percentChange}%`,
      ],
      [
        "Avg Urgency (1-10)",
        comparison.reportA.avgUrgency,
        comparison.reportB.avgUrgency,
        `${comparison.deltas.avgUrgency.percentChange}%`,
      ],
      [
        "Avg Monetization (1-10)",
        comparison.reportA.avgMonetization,
        comparison.reportB.avgMonetization,
        `${comparison.deltas.avgMonetization.percentChange}%`,
      ],
      [
        "Blue Ocean Niches",
        comparison.reportA.quadrantBreakdown.blueOcean,
        comparison.reportB.quadrantBreakdown.blueOcean,
        `${comparison.deltas.blueOceanCount.percentChange}%`,
      ],
      [
        "Budget Signals",
        comparison.reportA.budgetSignalsCount,
        comparison.reportB.budgetSignalsCount,
        `${comparison.deltas.budgetSignalsCount.percentChange}%`,
      ],
    ];
    const csvContent =
      "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `comparison-${comparison.reportA.keyword}-vs-${comparison.reportB.keyword}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported comparison CSV");
  };

  return (
    <div className="space-y-8">
      {/* Top Selectors & Export Toolbar */}
      <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Selector A */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                <span className="flex size-4 items-center justify-center rounded-sm border border-black/5 bg-orange-400 text-[9px] font-bold text-neutral-900">
                  A
                </span>
                Primary Investigation
              </label>
              <div className="relative">
                <select
                  value={selectedIdA}
                  onChange={(e) => handleSelectA(e.target.value)}
                  className={selectClass}
                >
                  {availableReports.map((r) => (
                    <option
                      key={r.id}
                      value={r.id}
                      disabled={r.id === selectedIdB}
                    >
                      {r.keyword} ({r.painPointsCount} pts, Score: {r.score})
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>

            {/* Selector B */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                <span className="flex size-4 items-center justify-center rounded-sm border border-black/5 bg-neutral-900 text-[9px] font-bold text-white">
                  B
                </span>
                Comparison Target
              </label>
              <div className="relative">
                <select
                  value={selectedIdB}
                  onChange={(e) => handleSelectB(e.target.value)}
                  className={selectClass}
                >
                  {availableReports.map((r) => (
                    <option
                      key={r.id}
                      value={r.id}
                      disabled={r.id === selectedIdA}
                    >
                      {r.keyword} ({r.painPointsCount} pts, Score: {r.score})
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>
          </div>

          {/* Export Buttons */}
          {comparison && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCSV}
                className={cn(secondaryBtn, "px-3.5 py-1.5 text-xs")}
              >
                <Download className="size-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={handleExportJSON}
                className={cn(secondaryBtn, "px-3.5 py-1.5 text-xs")}
              >
                <Download className="size-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={handleExportNotion}
                disabled={notionBusy}
                className={cn(
                  secondaryBtn,
                  "px-3.5 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50",
                )}
              >
                <ExternalLink className="size-3.5" />
                <span>{notionBusy ? "Exporting..." : "Export to Notion"}</span>
              </button>
            </div>
          )}
        </div>

        {notionNotice && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-xs">
            {notionNotice.type === "success" ? (
              <a
                href={notionNotice.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#c2410c] underline decoration-orange-300 underline-offset-4 transition-colors hover:text-[#9a3412]"
              >
                Open comparison in Notion
                <ExternalLink className="size-3.5" />
              </a>
            ) : (
              <p role="alert" className="text-rose-700">
                {notionNotice.message}{" "}
                <Link
                  href="/dashboard/settings#settings-integrations"
                  className="font-medium underline underline-offset-2"
                >
                  Open Settings
                </Link>
              </p>
            )}
          </div>
        )}
      </div>

      {!comparison ? (
        <div className="flex flex-col items-center rounded-xl border border-neutral-200 bg-white px-6 py-16 text-center shadow-xs">
          <span
            className={cn(
              iconTile,
              "size-8 rounded-lg bg-orange-400 text-neutral-900",
            )}
          >
            <Scale className="size-4" strokeWidth={2.5} />
          </span>
          <h3 className="font-display mt-4 text-2xl leading-[1.2] font-medium text-neutral-900">
            Select Two Investigations to Compare
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
            Choose two distinct research dossiers from the dropdown menus above
            to analyze pain point densities and market opportunities
            side-by-side.
          </p>
        </div>
      ) : (
        <>
          {/* Executive Summary & Verdict Card */}
          <div className="rounded-xl bg-neutral-900 p-5 text-white sm:p-6">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="size-3.5 text-orange-300" />
                  <span className="font-mono text-[11px] tracking-[0.12em] text-orange-300 uppercase">
                    Comparative viability verdict
                  </span>
                </div>
                <h3 className="font-display mt-3 text-2xl leading-[1.15] font-medium text-pretty text-white sm:text-3xl">
                  {comparison.summaryVerdict.overallWinner === "tie"
                    ? "Evenly Matched Market Potential"
                    : `Winner: "${comparison.summaryVerdict.winnerKeyword}" Shows Stronger Signal`}
                </h3>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-neutral-300">
                  {comparison.summaryVerdict.verdictStatement}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                <Link
                  href={`/dashboard/reports/${comparison.reportA.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-white transition-colors hover:text-orange-300"
                >
                  View Dossier A <ExternalLink className="size-3.5" />
                </Link>
                <Link
                  href={`/dashboard/reports/${comparison.reportB.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
                >
                  View Dossier B <ExternalLink className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Metric Comparison Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DeltaMetricCard
              title="Opportunity Score"
              icon={<Zap className="size-4" strokeWidth={2.5} />}
              tint="orange"
              labelA={comparison.reportA.keyword}
              valueA={comparison.reportA.opportunityScore}
              labelB={comparison.reportB.keyword}
              valueB={comparison.reportB.opportunityScore}
              delta={comparison.deltas.opportunityScore}
            />
            <DeltaMetricCard
              title="Pain Points Found"
              icon={<Layers className="size-4" strokeWidth={2.5} />}
              tint="blue"
              labelA={comparison.reportA.keyword}
              valueA={comparison.reportA.painPointsCount}
              labelB={comparison.reportB.keyword}
              valueB={comparison.reportB.painPointsCount}
              delta={comparison.deltas.painPointsCount}
            />
            <DeltaMetricCard
              title="Blue Ocean Niches"
              icon={<Compass className="size-4" strokeWidth={2.5} />}
              tint="green"
              labelA={comparison.reportA.keyword}
              valueA={comparison.reportA.quadrantBreakdown.blueOcean}
              labelB={comparison.reportB.keyword}
              valueB={comparison.reportB.quadrantBreakdown.blueOcean}
              delta={comparison.deltas.blueOceanCount}
              badgeText="High Pain, Low Satiation"
            />
            <DeltaMetricCard
              title="Willingness to Pay Signals"
              icon={<DollarSign className="size-4" strokeWidth={2.5} />}
              tint="purple"
              labelA={comparison.reportA.keyword}
              valueA={comparison.reportA.budgetSignalsCount}
              labelB={comparison.reportB.keyword}
              valueB={comparison.reportB.budgetSignalsCount}
              delta={comparison.deltas.budgetSignalsCount}
            />
          </div>

          {/* Side-by-side Quadrant & Sentiment Distribution */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* Quadrant Distribution Comparison */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="mb-4 flex items-center gap-2 border-b border-neutral-200 pb-3.5">
                <span
                  className={cn(iconTile, "size-8 rounded-lg", ICON_TILE.blue)}
                >
                  <Compass className="size-4" strokeWidth={2.5} />
                </span>
                <h4 className="font-display text-xl leading-snug font-medium text-neutral-900">
                  Market Quadrant Distribution
                </h4>
              </div>

              <div className="space-y-2">
                <QuadrantComparisonRow
                  name="Blue Ocean (High Pain, Low Comp)"
                  countA={comparison.reportA.quadrantBreakdown.blueOcean}
                  totalA={comparison.reportA.painPointsCount}
                  countB={comparison.reportB.quadrantBreakdown.blueOcean}
                  totalB={comparison.reportB.painPointsCount}
                  labelA={comparison.reportA.keyword}
                  labelB={comparison.reportB.keyword}
                  highlight
                />
                <QuadrantComparisonRow
                  name="Competitive Battleground"
                  countA={comparison.reportA.quadrantBreakdown.battleground}
                  totalA={comparison.reportA.painPointsCount}
                  countB={comparison.reportB.quadrantBreakdown.battleground}
                  totalB={comparison.reportB.painPointsCount}
                  labelA={comparison.reportA.keyword}
                  labelB={comparison.reportB.keyword}
                />
                <QuadrantComparisonRow
                  name="Uncharted Niche"
                  countA={comparison.reportA.quadrantBreakdown.uncharted}
                  totalA={comparison.reportA.painPointsCount}
                  countB={comparison.reportB.quadrantBreakdown.uncharted}
                  totalB={comparison.reportB.painPointsCount}
                  labelA={comparison.reportA.keyword}
                  labelB={comparison.reportB.keyword}
                />
                <QuadrantComparisonRow
                  name="Commodity Zone"
                  countA={comparison.reportA.quadrantBreakdown.commodity}
                  totalA={comparison.reportA.painPointsCount}
                  countB={comparison.reportB.quadrantBreakdown.commodity}
                  totalB={comparison.reportB.painPointsCount}
                  labelA={comparison.reportA.keyword}
                  labelB={comparison.reportB.keyword}
                />
              </div>
            </div>

            {/* Sentiment Breakdown Comparison */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="mb-4 flex items-center gap-2 border-b border-neutral-200 pb-3.5">
                <span
                  className={cn(
                    iconTile,
                    "size-8 rounded-lg",
                    ICON_TILE.orange,
                  )}
                >
                  <Flame className="size-4" strokeWidth={2.5} />
                </span>
                <h4 className="font-display text-xl leading-snug font-medium text-neutral-900">
                  Audience Sentiment Breakdown
                </h4>
              </div>

              <div className="space-y-2">
                <SentimentComparisonRow
                  emotion="Desperate Need"
                  countA={comparison.reportA.sentimentBreakdown.desperate}
                  totalA={comparison.reportA.painPointsCount}
                  countB={comparison.reportB.sentimentBreakdown.desperate}
                  totalB={comparison.reportB.painPointsCount}
                  labelA={comparison.reportA.keyword}
                  labelB={comparison.reportB.keyword}
                  color="rose"
                />
                <SentimentComparisonRow
                  emotion="High Frustration"
                  countA={comparison.reportA.sentimentBreakdown.frustrated}
                  totalA={comparison.reportA.painPointsCount}
                  countB={comparison.reportB.sentimentBreakdown.frustrated}
                  totalB={comparison.reportB.painPointsCount}
                  labelA={comparison.reportA.keyword}
                  labelB={comparison.reportB.keyword}
                  color="amber"
                />
                <SentimentComparisonRow
                  emotion="General Inconvenience"
                  countA={comparison.reportA.sentimentBreakdown.neutral}
                  totalA={comparison.reportA.painPointsCount}
                  countB={comparison.reportB.sentimentBreakdown.neutral}
                  totalB={comparison.reportB.painPointsCount}
                  labelA={comparison.reportA.keyword}
                  labelB={comparison.reportB.keyword}
                  color="neutral"
                />
              </div>
            </div>
          </div>

          {/* Head-to-Head Top Friction Points */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-5 flex items-center gap-2 border-b border-neutral-200 pb-3.5">
              <span
                className={cn(iconTile, "size-8 rounded-lg", ICON_TILE.purple)}
              >
                <Scale className="size-4" strokeWidth={2.5} />
              </span>
              <div>
                <h4 className="font-display text-xl leading-snug font-medium text-neutral-900">
                  Head-to-Head Top Opportunities
                </h4>
                <p className="mt-0.5 text-sm text-neutral-500">
                  Highest-friction user struggles ranked side-by-side
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {/* Column A */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-4 items-center justify-center rounded-sm border border-black/5 bg-orange-400 text-[9px] font-bold text-neutral-900">
                    A
                  </span>
                  <h5 className="truncate text-sm font-medium text-neutral-900">
                    {comparison.reportA.keyword} Top Signals
                  </h5>
                </div>

                <div className="space-y-2.5">
                  {comparison.topPainPointsHeadToHead.map((item) =>
                    item.painPointA ? (
                      <div
                        key={item.painPointA.id}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                              #{item.rank} Friction Signal
                            </span>
                            <p className="line-clamp-2 text-sm leading-snug font-medium text-neutral-900">
                              {item.painPointA.title}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-[#1c6e30]">
                            {item.painPointA.score}/10
                          </span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                          <span>Urgency: {item.painPointA.urgency}/10</span>
                          <span>•</span>
                          <span className="capitalize">
                            {item.painPointA.sentiment}
                          </span>
                          {item.painPointA.subreddit && (
                            <>
                              <span>•</span>
                              <span>r/{item.painPointA.subreddit}</span>
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div
                        key={`empty-a-${item.rank}`}
                        className="rounded-lg border border-dashed border-neutral-200 bg-neutral-50 p-4 text-center text-xs text-neutral-500"
                      >
                        No rank #{item.rank} signal available
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Column B */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-4 items-center justify-center rounded-sm border border-black/5 bg-neutral-900 text-[9px] font-bold text-white">
                    B
                  </span>
                  <h5 className="truncate text-sm font-medium text-neutral-900">
                    {comparison.reportB.keyword} Top Signals
                  </h5>
                </div>

                <div className="space-y-2.5">
                  {comparison.topPainPointsHeadToHead.map((item) =>
                    item.painPointB ? (
                      <div
                        key={item.painPointB.id}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                              #{item.rank} Friction Signal
                            </span>
                            <p className="line-clamp-2 text-sm leading-snug font-medium text-neutral-900">
                              {item.painPointB.title}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-[#1c6e30]">
                            {item.painPointB.score}/10
                          </span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                          <span>Urgency: {item.painPointB.urgency}/10</span>
                          <span>•</span>
                          <span className="capitalize">
                            {item.painPointB.sentiment}
                          </span>
                          {item.painPointB.subreddit && (
                            <>
                              <span>•</span>
                              <span>r/{item.painPointB.subreddit}</span>
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div
                        key={`empty-b-${item.rank}`}
                        className="rounded-lg border border-dashed border-neutral-200 bg-neutral-50 p-4 text-center text-xs text-neutral-500"
                      >
                        No rank #{item.rank} signal available
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function DeltaMetricCard({
  title,
  icon,
  tint,
  labelA,
  valueA,
  labelB,
  valueB,
  delta,
}: {
  title: string;
  icon: React.ReactNode;
  tint: keyof typeof ICON_TILE;
  labelA: string;
  valueA: number;
  labelB: string;
  valueB: number;
  delta: { diff: number; percentChange: number; favors: "A" | "B" | "neutral" };
  badgeText?: string;
}) {
  const total = valueA + valueB;
  const pctA = total > 0 ? Math.round((valueA / total) * 100) : 50;
  const pctB = total > 0 ? 100 - pctA : 50;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
            {title}
          </span>
          <span className={cn(iconTile, "size-8 rounded-lg", ICON_TILE[tint])}>
            {icon}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <span className="flex items-center gap-1.5 text-xs text-neutral-500">
              <span className="flex size-4 shrink-0 items-center justify-center rounded-sm border border-black/5 bg-orange-400 text-[9px] font-bold text-neutral-900">
                A
              </span>
              <span className="truncate">{labelA}</span>
            </span>
            <span className="mt-1.5 block font-mono text-2xl leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
              {valueA}
            </span>
          </div>
          <div>
            <span className="flex items-center gap-1.5 text-xs text-neutral-500">
              <span className="flex size-4 shrink-0 items-center justify-center rounded-sm border border-black/5 bg-neutral-900 text-[9px] font-bold text-white">
                B
              </span>
              <span className="truncate">{labelB}</span>
            </span>
            <span className="mt-1.5 block font-mono text-2xl leading-none font-medium tracking-[-0.03em] text-neutral-900">
              {valueB}
            </span>
          </div>
        </div>

        {/* Relative share bar */}
        <div className="mt-4 flex h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
          <div className="h-full bg-[#c2410c]" style={{ width: `${pctA}%` }} />
          <div
            className="h-full bg-neutral-900"
            style={{ width: `${pctB}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-3 font-mono text-[11px]">
        <span className="tracking-[0.08em] text-neutral-500 uppercase">
          Delta
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 font-medium",
            delta.favors === "neutral" ? "text-neutral-500" : "text-[#c2410c]",
          )}
        >
          {delta.diff > 0 ? `+${delta.diff}` : `${delta.diff}`}
          {delta.percentChange !== 0 &&
            ` (${delta.percentChange > 0 ? "+" : ""}${delta.percentChange}%)`}
        </span>
      </div>
    </div>
  );
}

function QuadrantComparisonRow({
  name,
  countA,
  totalA,
  countB,
  totalB,
  highlight = false,
}: {
  name: string;
  countA: number;
  totalA: number;
  countB: number;
  totalB: number;
  labelA: string;
  labelB: string;
  highlight?: boolean;
}) {
  const pctA = totalA > 0 ? Math.round((countA / totalA) * 100) : 0;
  const pctB = totalB > 0 ? Math.round((countB / totalB) * 100) : 0;

  return (
    <div
      className={cn(
        "rounded-lg p-4",
        highlight
          ? "border border-neutral-200 bg-neutral-50"
          : "border border-transparent",
      )}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1">
        <span className="flex items-center gap-2 text-sm font-medium text-neutral-900">
          {highlight && (
            <span className="size-1.5 shrink-0 rounded-full bg-[#c2410c]" />
          )}
          {name}
        </span>
        <span className="font-mono text-[11px] text-neutral-500">
          A: {countA} ({pctA}%) vs B: {countB} ({pctB}%)
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="w-4 font-mono text-[10px] font-medium text-neutral-500">
            A
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
            <div
              className="h-full rounded-full bg-[#c2410c] transition-all duration-500"
              style={{ width: `${pctA}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 font-mono text-[10px] font-medium text-neutral-500">
            B
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
            <div
              className="h-full rounded-full bg-neutral-900 transition-all duration-500"
              style={{ width: `${pctB}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SentimentComparisonRow({
  emotion,
  countA,
  totalA,
  countB,
  totalB,
  color,
}: {
  emotion: string;
  countA: number;
  totalA: number;
  countB: number;
  totalB: number;
  labelA: string;
  labelB: string;
  color: "rose" | "amber" | "neutral";
}) {
  const pctA = totalA > 0 ? Math.round((countA / totalA) * 100) : 0;
  const pctB = totalB > 0 ? Math.round((countB / totalB) * 100) : 0;
  const bar =
    color === "rose"
      ? "bg-[#c2410c]"
      : color === "amber"
        ? "bg-orange-300"
        : "bg-neutral-400";
  const dot =
    color === "rose"
      ? "bg-[#c2410c]"
      : color === "amber"
        ? "bg-orange-300"
        : "bg-neutral-400";

  return (
    <div className="rounded-lg border border-transparent p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1">
        <span className="flex items-center gap-2 text-sm font-medium text-neutral-900">
          <span className={cn("size-1.5 shrink-0 rounded-full", dot)} />
          {emotion}
        </span>
        <span className="font-mono text-[11px] text-neutral-500">
          A: {countA} ({pctA}%) vs B: {countB} ({pctB}%)
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="w-4 font-mono text-[10px] font-medium text-neutral-500">
            A
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                bar,
              )}
              style={{ width: `${pctA}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 font-mono text-[10px] font-medium text-neutral-500">
            B
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
            <div
              className={cn(
                "h-full rounded-full opacity-40 transition-all duration-500",
                bar,
              )}
              style={{ width: `${pctB}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
