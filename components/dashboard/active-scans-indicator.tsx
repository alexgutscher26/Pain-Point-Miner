"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Radio,
  Sparkles,
  ChevronDown,
  ArrowRight,
  RefreshCw,
  Search,
  Activity,
  Layers,
} from "lucide-react";
import { primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export interface ActiveRun {
  id: string;
  scraperId: string;
  scraperName: string;
  keyword: string;
  subreddits: string[];
  status: string;
  startedAt: string;
  postsFetched: number;
  postsMatched: number;
  commentsFetched: number;
  newPainPoints: number;
}

interface ActiveScansResponse {
  activeScansCount: number;
  activeRuns: ActiveRun[];
}

export function ActiveScansIndicator() {
  const [data, setData] = useState<ActiveScansResponse>({
    activeScansCount: 0,
    activeRuns: [],
  });
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchActiveScans = async () => {
    try {
      const res = await fetch("/api/scans/active");
      if (res.ok) {
        const json: ActiveScansResponse = await res.json();
        setData(json);
      }
    } catch {
      // silently ignore polling errors
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveScans();

    const intervalMs = data.activeScansCount > 0 ? 3500 : 12000;
    const timer = setInterval(fetchActiveScans, intervalMs);

    const handleFocus = () => {
      fetchActiveScans();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", handleFocus);
    };
  }, [data.activeScansCount]);

  // Close popover on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const hasActiveScans = data.activeScansCount > 0;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`group flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors select-none ${
          hasActiveScans
            ? "border-neutral-300 bg-white text-neutral-900 shadow-xs hover:border-neutral-400"
            : "border-[#e5e5e5] bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900"
        }`}
        aria-expanded={isOpen}
        title={
          hasActiveScans
            ? `${data.activeScansCount} active scan(s) running`
            : "No active scans currently running"
        }
      >
        {hasActiveScans ? (
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-75"></span>
            <span className="relative inline-flex size-2 rounded-full bg-orange-500"></span>
          </span>
        ) : (
          <span className="size-2 rounded-full bg-green-600" />
        )}

        <span>
          {hasActiveScans
            ? `${data.activeScansCount} ${data.activeScansCount === 1 ? "Active Scan" : "Active Scans"}`
            : "Scanners Idle"}
        </span>

        <ChevronDown
          className={`size-3 text-neutral-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-[#e5e5e5] bg-white p-4 shadow-xl sm:w-96">
          <div className="mb-3 flex items-center justify-between border-b border-[#e5e5e5] pb-2.5">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-neutral-500" />
              <span className="text-sm font-medium text-neutral-900">
                Live Scraper Activity
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                fetchActiveScans();
              }}
              className="flex cursor-pointer items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900"
              title="Refresh scan status"
            >
              <RefreshCw
                className={`size-3 ${isLoading ? "animate-spin text-neutral-900" : ""}`}
              />
            </button>
          </div>

          {hasActiveScans ? (
            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {data.activeRuns.map((run) => (
                <div
                  key={run.id}
                  className="rounded-xl border border-[#e5e5e5] bg-neutral-50 p-3 text-left transition-colors hover:border-neutral-300 hover:bg-white"
                >
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <div>
                      <p className="line-clamp-1 text-sm font-medium text-neutral-900">
                        {run.scraperName ||
                          run.keyword ||
                          "Reddit Intelligence Scan"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Keyword:{" "}
                        <span className="font-medium text-neutral-700">
                          &ldquo;{run.keyword}&rdquo;
                        </span>
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${
                        run.status === "extracting"
                          ? "border-blue-200 bg-blue-50 text-blue-700"
                          : run.status === "clustering"
                            ? "border-amber-200 bg-amber-50 text-amber-700"
                            : "border-black/5 bg-orange-400 text-neutral-900"
                      }`}
                    >
                      <Radio className="size-2.5 animate-pulse" />
                      {run.status}
                    </span>
                  </div>

                  {run.subreddits && run.subreddits.length > 0 && (
                    <div className="mb-2 flex items-center gap-1 overflow-hidden text-xs text-neutral-500">
                      <Layers className="size-3 shrink-0 text-neutral-400" />
                      <span className="truncate">
                        {run.subreddits.map((s) => `r/${s}`).join(", ")}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-[#e5e5e5] pt-2 text-xs text-neutral-600">
                    <div className="flex items-center gap-3">
                      <span>
                        <strong className="font-medium text-neutral-900">
                          {run.postsFetched}
                        </strong>{" "}
                        posts
                      </span>
                      <span>
                        <strong className="font-medium text-neutral-900">
                          {run.newPainPoints}
                        </strong>{" "}
                        insights
                      </span>
                    </div>
                    <Link
                      href="/dashboard/search"
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1 font-medium text-neutral-900 hover:underline"
                    >
                      View <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center">
              <div className="mx-auto mb-2 flex size-9 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-600">
                <Search className="size-4" />
              </div>
              <p className="text-sm font-medium text-neutral-900">
                All scrapers are currently idle
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">
                Start a scan to mine pain points from subreddits
              </p>
              <Link
                href="/dashboard/search"
                onClick={() => setIsOpen(false)}
                className={cn(primaryBtn, "mt-3")}
              >
                <Sparkles className="size-3.5" />
                <span>Start New Scan</span>
              </Link>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-[#e5e5e5] pt-2 text-xs text-neutral-500">
            <span>ThreddIQ Realtime Ingestion</span>
            <Link
              href="/dashboard/health"
              onClick={() => setIsOpen(false)}
              className="hover:text-neutral-900"
            >
              System Health
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
