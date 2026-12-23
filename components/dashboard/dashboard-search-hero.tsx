"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Sparkles, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile, primaryBtn } from "@/components/landing/primitives";

const SEARCH_DRAFT_STORAGE_KEY = "threddiq-search-draft-v1";

type DashboardSearchHeroProps = {
  trendingTags: string[];
};

function normalizeTagToKeyword(tag: string) {
  return tag.replace(/^#/, "").replace(/-/g, " ").trim();
}

export function DashboardSearchHero({
  trendingTags,
}: DashboardSearchHeroProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");

  const visibleTags =
    trendingTags.length > 0
      ? trendingTags
      : [
          "#cold-email-deliverability",
          "#hubspot-churn",
          "#stripe-billing-gaps",
          "#notion-performance",
          "#ai-workflow-fatigue",
        ];

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedKeyword = keyword.trim();
    if (!cleanedKeyword) return;

    try {
      localStorage.setItem(
        SEARCH_DRAFT_STORAGE_KEY,
        JSON.stringify({
          keyword: cleanedKeyword,
          subreddits: "",
          customPatterns: "",
          miningDepth: "basic",
          savedAt: new Date().toISOString(),
        }),
      );
    } catch {
      // Continue without persistence.
    }

    router.push(
      `/dashboard/search?keyword=${encodeURIComponent(cleanedKeyword)}`,
    );
  };

  return (
    <div className="relative h-full overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
      {/* Subtle graph grid accent */}
      <div className="dub-hero-grid pointer-events-none absolute inset-0" />

      <div className="relative z-10 flex flex-col items-center px-5 py-10 text-center sm:px-10 sm:py-12">
        {/* Eyebrow */}
        <div className="mb-5 flex items-center gap-2">
          <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
            <Sparkles className="size-2.5" strokeWidth={2.5} />
          </span>
          <span className="text-xs font-medium text-neutral-600">
            Semantic Intent Mining Engine
          </span>
        </div>

        {/* Title */}
        <h3 className="font-display mb-3 max-w-2xl text-2xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-3xl lg:text-[36px] lg:leading-[1.1]">
          Extract Unmet Market Needs from Reddit Conversations
        </h3>

        {/* Subtitle */}
        <p className="mb-7 max-w-xl text-base text-pretty text-neutral-500">
          Scan discussions across niche subreddits to pinpoint competitor churn
          triggers, exact customer friction points, and verified willingness to
          pay.
        </p>

        {/* Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="group/search relative w-full max-w-2xl"
        >
          <div className="flex items-center rounded-lg border border-neutral-200 bg-white p-1.5 pl-3 shadow-xs transition-all focus-within:border-neutral-400 focus-within:ring-4 focus-within:ring-neutral-200">
            <span className="shrink-0 pr-2 pl-1 text-neutral-400">
              <Search className="size-4" />
            </span>
            <input
              className="w-full min-w-0 border-none bg-transparent px-2 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:ring-0 focus:outline-none"
              placeholder="Search niche, competitor, or problem (e.g. 'cold email deliverability')..."
              type="text"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              required
            />
            <button type="submit" className={cn(primaryBtn, "shrink-0 px-4")}>
              <span className="hidden sm:inline">Scan Radar</span>
              <span className="sm:hidden">Scan</span>
              <ArrowRight className="size-4 transition-transform group-hover/search:translate-x-0.5" />
            </button>
          </div>

          {/* Quick Trending Chips */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
              <Flame className="size-3.5 text-[#c2410c]" strokeWidth={2.5} />
              <span>Trending Niches:</span>
            </div>
            {visibleTags.map((tag) => (
              <button
                key={tag}
                type="button"
                className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 transition-colors hover:border-neutral-400 hover:text-[#c2410c]"
                onClick={() => setKeyword(normalizeTagToKeyword(tag))}
              >
                {tag}
              </button>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}
