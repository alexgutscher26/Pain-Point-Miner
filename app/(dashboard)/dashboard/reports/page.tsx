"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Calendar,
  Filter,
  Star,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Scale,
  CheckSquare,
  Square,
  X,
  FileText,
  Activity,
  Bookmark,
  Radar,
} from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SavedFiltersMenu } from "@/components/dashboard/saved-filters-menu";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";

interface Report {
  id: string;
  niche: string;
  date: string;
  painPoints: number;
  score: number;
  status: string;
  saved: boolean;
  category: string;
  savedAt: string | null;
}

const filterTriggerClass =
  "group flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm leading-none font-medium text-neutral-700 shadow-xs transition-colors outline-none hover:border-neutral-400";
const filterItemClass =
  "cursor-pointer rounded-lg text-sm font-medium focus:bg-neutral-100 focus:text-neutral-900";
const filterMenuClass =
  "min-w-[180px] rounded-xl border border-neutral-200 bg-white p-1 text-neutral-700 shadow-lg";
const filterMenuLabelClass =
  "px-2 py-1.5 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase";

const ROW_TINTS = [
  "bg-orange-400 text-neutral-900",
  "bg-blue-400 text-blue-900",
  "bg-green-400 text-green-900",
  "bg-purple-400 text-purple-900",
];

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter states
  const [days, setDays] = useState("30");
  const [status, setStatus] = useState("all");
  const [minScore, setMinScore] = useState("0");
  const [savedOnly, setSavedOnly] = useState("false");
  const [category, setCategory] = useState("all");

  // Comparison selection state
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const toggleReportSelection = (id: string) => {
    setSelectedForCompare((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 2) {
        return [prev[1], id];
      }
      return [...prev, id];
    });
  };

  const fetchReports = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        days,
        status,
        minScore,
        savedOnly,
        category,
      });
      const response = await fetch(`/api/reports?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch reports");
      const data = await response.json();
      setReports(data);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setIsLoading(false);
    }
  }, [days, status, minScore, savedOnly, category]);

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
      try {
        const params = new URLSearchParams({
          days,
          status,
          minScore,
          savedOnly,
          category,
        });
        const response = await fetch(`/api/reports?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch reports");
        const data = await response.json();
        if (!cancelled) setReports(data);
      } catch (error) {
        if (!cancelled) console.error("Error fetching reports:", error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadReports();
    return () => {
      cancelled = true;
    };
  }, [days, status, minScore, savedOnly, category]);

  // Real-time polling while active scans exist
  useEffect(() => {
    const hasActiveScans = reports.some(
      (report) => report.status === "In Progress",
    );
    if (!hasActiveScans) return;

    const pollInterval = setInterval(() => {
      fetchReports();
    }, 4000);

    return () => clearInterval(pollInterval);
  }, [reports, fetchReports]);

  const isInitialLoading = isLoading && reports.length === 0;

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Page header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <span
                  className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                >
                  <Radar className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Investigation Archives
                </span>
              </div>

              <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Research Dossiers
              </h1>
              <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
                Browse, filter, and export all past Reddit mining runs and
                market teardowns.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/dashboard/compare"
                className={cn(secondaryBtn, "h-10 px-4 text-sm")}
              >
                <Scale className="size-4" />
                <span>Comparison Mode</span>
              </Link>
              <Link
                href="/dashboard/search"
                className={cn(primaryBtn, "h-10 px-4 text-sm")}
              >
                <Plus className="size-4" />
                <span>New Investigation</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 pb-12 sm:px-10">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <SummaryStat
            label="Dossiers loaded"
            value={isInitialLoading ? "—" : reports.length.toString()}
            hint={
              isLoading && !isInitialLoading ? "Refreshing…" : "In current view"
            }
            tint="orange"
            icon={<FileText className="size-4" strokeWidth={2.5} />}
          />
          <SummaryStat
            label="Pain points"
            value={
              isInitialLoading
                ? "—"
                : reports
                    .reduce((sum, report) => sum + (report.painPoints || 0), 0)
                    .toString()
            }
            hint="Across loaded dossiers"
            tint="blue"
            icon={<Activity className="size-4" strokeWidth={2.5} />}
          />
          <SummaryStat
            label="Average score"
            value={
              isInitialLoading
                ? "—"
                : reports.length > 0
                  ? Math.round(
                      reports.reduce((sum, report) => sum + report.score, 0) /
                        reports.length,
                    ).toString()
                  : "0"
            }
            hint="Opportunity rating /100"
            tint="green"
            icon={<Star className="size-4" strokeWidth={2.5} />}
          />
          <SummaryStat
            label="Saved dossiers"
            value={
              isInitialLoading
                ? "—"
                : reports.filter((report) => report.saved).length.toString()
            }
            hint="In the bookmarks vault"
            tint="purple"
            icon={<Bookmark className="size-4" strokeWidth={2.5} />}
          />
        </div>

        {/* Filter bar */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
          <SavedFiltersMenu
            currentFilters={{
              days,
              status,
              minScore,
              savedOnly,
              category,
            }}
            onApplyPreset={(preset) => {
              if (preset.days) setDays(preset.days);
              if (preset.status) setStatus(preset.status);
              if (preset.minScore) setMinScore(preset.minScore);
              if (preset.savedOnly) setSavedOnly(preset.savedOnly);
              if (preset.category) setCategory(preset.category);
            }}
          />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={filterTriggerClass}>
                <Calendar className="size-4 text-neutral-400" />
                {days === "all" ? "All Time" : `Last ${days} Days`}
                <ChevronRight className="size-3.5 rotate-90 text-neutral-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className={filterMenuClass}>
              <DropdownMenuLabel className={filterMenuLabelClass}>
                Date Range
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-neutral-200" />
              <DropdownMenuRadioGroup value={days} onValueChange={setDays}>
                <DropdownMenuRadioItem value="7" className={filterItemClass}>
                  Last 7 Days
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="30" className={filterItemClass}>
                  Last 30 Days
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="90" className={filterItemClass}>
                  Last 90 Days
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="all" className={filterItemClass}>
                  All Time
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={filterTriggerClass}>
                <Filter className="size-4 text-neutral-400" />
                Status:{" "}
                {status === "all"
                  ? "All"
                  : status.charAt(0).toUpperCase() + status.slice(1)}
                <ChevronRight className="size-3.5 rotate-90 text-neutral-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className={filterMenuClass}>
              <DropdownMenuLabel className={filterMenuLabelClass}>
                Scraper Status
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-neutral-200" />
              <DropdownMenuRadioGroup value={status} onValueChange={setStatus}>
                <DropdownMenuRadioItem value="all" className={filterItemClass}>
                  All Statuses
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="completed"
                  className={filterItemClass}
                >
                  Completed
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="in-progress"
                  className={filterItemClass}
                >
                  In Progress
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={filterTriggerClass}>
                <Star className="size-4 text-neutral-400" />
                Min Score: {minScore}+
                <ChevronRight className="size-3.5 rotate-90 text-neutral-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className={filterMenuClass}>
              <DropdownMenuLabel className={filterMenuLabelClass}>
                Minimum Score
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-neutral-200" />
              <DropdownMenuRadioGroup
                value={minScore}
                onValueChange={setMinScore}
              >
                <DropdownMenuRadioItem value="0" className={filterItemClass}>
                  Any Score
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="50" className={filterItemClass}>
                  50+
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="70" className={filterItemClass}>
                  70+
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="85" className={filterItemClass}>
                  85+ (High Potential)
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={filterTriggerClass}>
                <Star className="size-4 text-neutral-400" />
                {savedOnly === "true" ? "Saved Only" : "All Dossiers"}
                <ChevronRight className="size-3.5 rotate-90 text-neutral-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className={filterMenuClass}>
              <DropdownMenuLabel className={filterMenuLabelClass}>
                Saved Filter
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-neutral-200" />
              <DropdownMenuRadioGroup
                value={savedOnly}
                onValueChange={setSavedOnly}
              >
                <DropdownMenuRadioItem
                  value="false"
                  className={filterItemClass}
                >
                  All Dossiers
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="true" className={filterItemClass}>
                  Saved Only
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="ml-auto hidden items-center gap-2 px-2 sm:flex">
            <span className="size-1.5 rounded-full bg-[#c2410c]" />
            <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              {isInitialLoading
                ? "Counting..."
                : isLoading
                  ? "Refreshing..."
                  : `${reports.length} Dossiers`}
            </p>
          </div>
        </div>

        {/* Reports table card */}
        <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
          <div className="min-h-[300px] overflow-x-auto">
            {isInitialLoading ? (
              <ReportsTableSkeleton />
            ) : reports.length === 0 ? (
              <EmptyState
                title="No Investigations Found"
                description="You haven't run any mining sessions yet. Start a scan to uncover SaaS opportunities from Reddit, or explore a preloaded sample report."
                actionLabel="Run First Scan"
                actionHref="/dashboard/search"
                secondaryActionLabel="Explore Sample Demo"
                secondaryActionHref="/dashboard/reports/demo-sample-report-v1"
                icon="reports"
                variant="card"
                className="border-none bg-transparent py-24 shadow-none"
              />
            ) : (
              <table className="w-full min-w-[840px] table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                    <th className="w-12 px-3 py-3 text-center">
                      <Scale className="mx-auto size-3.5 text-neutral-400" />
                    </th>
                    <th className="px-6 py-3 font-medium sm:px-8">
                      Investigation
                    </th>
                    <th className="px-6 py-3 font-medium sm:px-8">
                      Created Date
                    </th>
                    <th className="px-6 py-3 font-medium sm:px-8">
                      Pain Points
                    </th>
                    <th className="px-6 py-3 font-medium sm:px-8">Top Score</th>
                    <th className="px-6 py-3 font-medium sm:px-8">Category</th>
                    <th className="px-6 py-3 font-medium sm:px-8">Status</th>
                    <th className="px-6 py-3 text-right font-medium sm:px-8">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 text-sm">
                  {reports.map((report, index) => {
                    const isSelected = selectedForCompare.includes(report.id);
                    const tint = ROW_TINTS[index % ROW_TINTS.length];
                    return (
                      <tr
                        key={report.id}
                        className={cn(
                          "group transition-colors",
                          isSelected ? "bg-neutral-50" : "hover:bg-neutral-50",
                        )}
                      >
                        <td className="w-12 px-3 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => toggleReportSelection(report.id)}
                            className="cursor-pointer text-neutral-400 transition-colors hover:text-neutral-900"
                            title={
                              isSelected
                                ? "Deselect for comparison"
                                : "Select for side-by-side comparison"
                            }
                          >
                            {isSelected ? (
                              <CheckSquare className="size-4 text-[#c2410c]" />
                            ) : (
                              <Square className="size-4" />
                            )}
                          </button>
                        </td>
                        <td className="px-6 py-4 sm:px-8">
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={cn(
                                iconTile,
                                "size-8 rounded-lg",
                                tint,
                              )}
                            >
                              <Search className="size-4" strokeWidth={2.5} />
                            </span>
                            <p className="min-w-0 truncate text-sm font-medium text-neutral-900">
                              {report.niche}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-neutral-500 sm:px-8">
                          {report.date}
                        </td>
                        <td className="px-6 py-4 text-neutral-700 sm:px-8">
                          {report.painPoints} signals
                        </td>
                        <td className="px-6 py-4 sm:px-8">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-md px-2 py-1 font-mono text-[11px] font-medium",
                              report.score >= 80
                                ? "bg-[#e8f5ec] text-[#1c6e30]"
                                : "border border-neutral-200 bg-neutral-50 text-neutral-700",
                            )}
                          >
                            {report.score}
                          </span>
                        </td>
                        <td className="px-6 py-4 sm:px-8">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-neutral-500">
                              {report.category}
                            </span>
                            {report.saved && (
                              <span className="rounded-md bg-[#e8f5ec] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#1c6e30]">
                                Saved
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 sm:px-8">
                          <div className="flex items-center gap-2">
                            {report.status === "Completed" ? (
                              <div className="flex items-center gap-1.5 text-[#1c6e30]">
                                <div className="size-1.5 rounded-full bg-[#1c6b30]" />
                                <span className="text-xs font-medium">
                                  Analyzed
                                </span>
                              </div>
                            ) : report.status === "Failed" ? (
                              <div className="flex items-center gap-1.5 text-rose-600">
                                <div className="size-1.5 rounded-full bg-rose-500" />
                                <span className="text-xs font-medium">
                                  Failed
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-neutral-700">
                                <Loader2 className="size-3 animate-spin" />
                                <span className="text-xs font-medium">
                                  Mining
                                </span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right sm:px-8">
                          <Link
                            href={`/dashboard/reports/${report.id}`}
                            className={cn(
                              secondaryBtn,
                              "px-3 py-1.5 text-xs shadow-xs",
                            )}
                          >
                            <span>Open</span>
                            <ArrowUpRight className="size-3" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Table footer */}
          <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-50 px-6 py-3 sm:px-8">
            <p className="text-xs text-neutral-500">
              Showing {reports.length} of {reports.length} investigations
            </p>
            <div className="flex items-center gap-1">
              <PaginationButton
                disabled
                icon={<ChevronLeft className="size-3.5" />}
              />
              <PaginationButton active label="1" />
              <PaginationButton icon={<ChevronRight className="size-3.5" />} />
            </div>
          </div>
        </div>
      </div>

      {/* Floating sticky comparison bar */}
      {selectedForCompare.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 lg:left-60">
          <div className="animate-in slide-in-from-bottom-5 pointer-events-auto flex items-center gap-4 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-neutral-900 shadow-xl">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  iconTile,
                  "size-8 rounded-lg bg-orange-400 text-neutral-900",
                )}
              >
                <Scale className="size-4" strokeWidth={2.5} />
              </span>
              <span className="text-sm font-medium text-neutral-700">
                {selectedForCompare.length === 1
                  ? "1 report selected (pick 1 more to compare)"
                  : "2 reports selected"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {selectedForCompare.length === 2 ? (
                <Link
                  href={`/dashboard/compare?a=${selectedForCompare[0]}&b=${selectedForCompare[1]}`}
                  className={cn(primaryBtn, "px-4 py-2 text-sm")}
                >
                  Compare Head-to-Head →
                </Link>
              ) : (
                <Link
                  href={`/dashboard/compare?a=${selectedForCompare[0]}`}
                  className={cn(secondaryBtn, "px-4 py-2 text-sm")}
                >
                  Open Compare Page
                </Link>
              )}

              <button
                type="button"
                onClick={() => setSelectedForCompare([])}
                className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                title="Clear selection"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const STAT_TINTS = {
  orange: "bg-orange-400 text-neutral-900",
  blue: "bg-blue-400 text-blue-900",
  green: "bg-green-400 text-green-900",
  purple: "bg-purple-400 text-purple-900",
} as const;

function SummaryStat({
  label,
  value,
  hint,
  tint,
  icon,
}: {
  label: string;
  value: string;
  hint: string;
  tint: keyof typeof STAT_TINTS;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] leading-none tracking-[0.12em] text-neutral-500 uppercase">
          {label}
        </p>
        <span className={cn(iconTile, "size-8 rounded-lg", STAT_TINTS[tint])}>
          {icon}
        </span>
      </div>
      <p className="mt-4 font-mono text-[28px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
        {value}
      </p>
      <p className="mt-2.5 text-sm text-neutral-500">{hint}</p>
    </div>
  );
}

function ReportsTableSkeleton() {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <thead>
        <tr className="border-b border-neutral-200 bg-neutral-50">
          {[
            "Investigation",
            "Created Date",
            "Pain Points",
            "Top Score",
            "Category",
            "Status",
            "Action",
          ].map((label) => (
            <th
              key={label}
              className="px-6 py-3 font-mono text-[11px] font-normal tracking-[0.12em] text-neutral-500 uppercase sm:px-8"
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-200">
        {["sk1", "sk2", "sk3", "sk4"].map((skId) => (
          <tr key={skId}>
            <td className="px-6 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <Skeleton className="size-8 rounded-lg bg-neutral-100" />
                <Skeleton className="h-4 w-32 rounded bg-neutral-100" />
              </div>
            </td>
            <td className="px-6 py-4 sm:px-8">
              <Skeleton className="h-4 w-20 rounded bg-neutral-100" />
            </td>
            <td className="px-6 py-4 sm:px-8">
              <Skeleton className="h-4 w-12 rounded bg-neutral-100" />
            </td>
            <td className="px-6 py-4 sm:px-8">
              <Skeleton className="h-6 w-10 rounded bg-neutral-100" />
            </td>
            <td className="px-6 py-4 sm:px-8">
              <Skeleton className="h-4 w-16 rounded bg-neutral-100" />
            </td>
            <td className="px-6 py-4 sm:px-8">
              <Skeleton className="h-4 w-16 rounded bg-neutral-100" />
            </td>
            <td className="px-6 py-4 text-right sm:px-8">
              <Skeleton className="ml-auto h-8 w-16 rounded-lg bg-neutral-100" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PaginationButton({
  label,
  icon,
  active = false,
  disabled = false,
}: {
  label?: string;
  icon?: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      className={cn(
        "flex size-8 items-center justify-center rounded-lg text-xs font-medium transition-all",
        active
          ? "border border-black bg-black text-white shadow-xs"
          : disabled
            ? "cursor-not-allowed border border-transparent text-neutral-300"
            : "cursor-pointer border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400",
      )}
    >
      {icon || label}
    </button>
  );
}
