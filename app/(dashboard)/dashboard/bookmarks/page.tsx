"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  ArrowUpRight,
  Loader2,
  Search,
  Trash2,
  BookOpen,
  Bookmark,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";

const CATEGORY_TINTS = [
  "bg-orange-400 text-neutral-900",
  "bg-blue-400 text-blue-900",
  "bg-green-400 text-green-900",
  "bg-purple-400 text-purple-900",
];

interface SavedReport {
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

export default function BookmarksPage() {
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [unbookmarkingId, setUnbookmarkingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSavedReports() {
      try {
        const params = new URLSearchParams({
          days: "all",
          status: "all",
          minScore: "0",
          savedOnly: "true",
          category: selectedCategory,
        });
        const response = await fetch(`/api/reports?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch bookmarks");
        const data = await response.json();
        if (!cancelled) setReports(data);
      } catch (error) {
        if (cancelled) return;
        console.error("Error fetching bookmarks:", error);
        toast.error("Failed to load saved bookmarks");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadSavedReports();
    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  async function handleRemoveBookmark(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setUnbookmarkingId(id);
    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ saved: false }),
      });
      if (!response.ok) throw new Error("Failed to remove bookmark");
      setReports((prev) => prev.filter((r) => r.id !== id));
      toast.success("Removed from bookmarks");
    } catch (error) {
      console.error("Error removing bookmark:", error);
      toast.error("Unable to remove bookmark");
    } finally {
      setUnbookmarkingId(null);
    }
  }

  const filteredReports = reports.filter((r) => {
    if (!searchQuery.trim()) return true;
    return r.niche.toLowerCase().includes(searchQuery.toLowerCase().trim());
  });

  const categories = [
    "all",
    ...Array.from(
      new Set(
        reports
          .map((r) => r.category)
          .filter((c) => Boolean(c) && c !== "Uncategorized"),
      ),
    ),
  ];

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
                  <Bookmark className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Curated Vault
                </span>
              </div>

              <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Bookmarked Ideas &amp; Reports
              </h1>
              <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
                Access your saved high-signal SaaS opportunities and deep
                research briefs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/dashboard/reports"
                className={cn(secondaryBtn, "h-10 px-4 text-sm")}
              >
                <BookOpen className="size-4" />
                <span>All Reports</span>
              </Link>
              <Link
                href="/dashboard/search"
                className={cn(primaryBtn, "h-10 px-4 text-sm")}
              >
                <Plus className="size-4" />
                <span>New Search</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 pb-12 sm:px-10">
        {/* Filter & search bar */}
        <div className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:flex-row sm:items-center">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved ideas & niches..."
              className="w-full rounded-lg border border-neutral-200 bg-white py-2 pr-4 pl-9 text-sm text-neutral-900 shadow-xs transition-colors placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            {!isLoading && (
              <span className="hidden font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase sm:inline">
                {filteredReports.length}
                {filteredReports.length === 1 ? " bookmark" : " bookmarks"}
              </span>
            )}
            {categories.length > 1 && (
              <div className="scrollbar-none flex items-center gap-1.5 overflow-x-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setIsLoading(true);
                      setSelectedCategory(cat);
                    }}
                    className={cn(
                      "shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-xs leading-none font-medium capitalize transition-colors duration-150",
                      selectedCategory === cat
                        ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                        : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Grid of saved reports */}
        <div className="mt-4">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="animate-pulse rounded-xl border border-neutral-200 bg-white p-5 shadow-xs"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3.5">
                    <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
                    <Skeleton className="size-6 rounded bg-neutral-100" />
                  </div>
                  <Skeleton className="h-5 w-4/5 rounded bg-neutral-200" />
                  <Skeleton className="mt-2.5 h-3 w-1/2 rounded bg-neutral-100" />
                  <div className="mt-5 flex justify-between border-t border-neutral-200 pt-3.5">
                    <Skeleton className="h-4 w-20 rounded bg-neutral-100" />
                    <Skeleton className="h-4 w-16 rounded bg-neutral-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredReports.length === 0 ? (
            <EmptyState
              title="No Bookmarks Found"
              description={
                searchQuery
                  ? "No saved reports match your search query."
                  : "You haven't saved any reports yet. Click 'Bookmark' on any report to save it here for quick access."
              }
              icon="search"
              variant="inline"
              className="rounded-xl border border-neutral-200 bg-white py-16"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredReports.map((report, index) => {
                const isUnbookmarking = unbookmarkingId === report.id;
                const tint =
                  CATEGORY_TINTS[index % CATEGORY_TINTS.length] ??
                  CATEGORY_TINTS[0];

                return (
                  <Link
                    key={report.id}
                    href={`/dashboard/reports/${report.id}`}
                    className="group relative flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-xs transition-colors duration-200 hover:border-neutral-300"
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-2 border-b border-neutral-200 pb-3.5">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className={cn(iconTile, tint)}>
                            <Bookmark className="size-2.5" strokeWidth={2.5} />
                          </span>
                          <span className="truncate text-xs font-medium text-neutral-600">
                            {report.category || "General SaaS"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleRemoveBookmark(report.id, e)}
                          disabled={isUnbookmarking}
                          className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          title="Remove Bookmark"
                        >
                          {isUnbookmarking ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Trash2 className="size-4" />
                          )}
                        </button>
                      </div>

                      <h3 className="font-display text-xl leading-snug font-medium text-neutral-900">
                        {report.niche}
                      </h3>

                      <p className="mt-2 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                        Saved on {report.savedAt || report.date}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-neutral-200 pt-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-medium text-[#c2410c]">
                          ★ {((report.score || 75) / 10).toFixed(1)}/10
                        </span>
                        <span className="text-xs text-neutral-500">
                          {report.painPoints} ideas
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-sm font-medium text-neutral-900 transition-colors group-hover:text-[#c2410c]">
                        <span>View Idea</span>
                        <ArrowUpRight className="size-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
