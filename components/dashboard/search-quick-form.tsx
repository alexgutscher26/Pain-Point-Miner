"use client";

import Link from "next/link";
import {
  Rocket,
  Zap,
  Clock,
  Users,
  Target,
  Sparkles,
  Loader2,
  Lock,
  Database,
  Flame,
  Sliders,
} from "lucide-react";
import { MINING_PRESETS, type MiningDepth } from "@/lib/mining-presets";
import {
  getTimeWindowLabel,
  TIME_WINDOWS,
  type TimeWindow,
} from "@/lib/time-window";
import { cn } from "@/lib/utils";
import { iconTile, primaryBtn } from "@/components/landing/primitives";

export type QuickFormSubredditSuggestion = {
  name: string;
  subscribers: number;
  description: string;
  activeUsers?: number;
};

export interface SearchQuickFormProps {
  keyword: string;
  setKeyword: (value: string) => void;
  subreddits: string;
  setSubreddits: (value: string) => void;
  selectedSubredditList: string[];
  addSubreddit: (sub: string) => void;
  removeSubreddit: (sub: string) => void;
  suggestedSubreddits: QuickFormSubredditSuggestion[];
  isSuggesting: boolean;
  onSuggestSubreddits: () => void;
  visibleCommunities: string[];
  subredditMetadata: Record<string, number>;
  customPatterns: string;
  setCustomPatterns: (value: string) => void;
  flairs?: string;
  setFlairs?: (value: string) => void;
  botAccountFilter?: boolean;
  setBotAccountFilter?: (value: boolean) => void;
  includeSavedReplies?: boolean;
  setIncludeSavedReplies?: (value: boolean) => void;
  skipLinkOnlyPosts?: boolean;
  setSkipLinkOnlyPosts?: (value: boolean) => void;
  hasCustomPatternsEntitlement: boolean;
  miningDepth: MiningDepth;
  setMiningDepth: (depth: MiningDepth) => void;
  allowedDepths?: MiningDepth[];
  timeWindow: TimeWindow;
  setTimeWindow: (window: TimeWindow) => void;
  isLoading: boolean;
  draftSavedAt: string | null;
  onSaveDraft: () => void;
  onStartMining: () => void;
}

const DEPTH_TINTS: Record<MiningDepth, string> = {
  basic: "bg-orange-400 text-neutral-900",
  deep: "bg-blue-400 text-blue-900",
  advanced: "bg-green-400 text-green-900",
  ultra: "bg-purple-400 text-purple-900",
};

const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 shadow-xs transition-all placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200 focus:outline-none";

function SectionHead({
  tile,
  title,
  hint,
  children,
}: {
  tile: React.ReactNode;
  title: string;
  hint?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        {tile}
        <label className="text-sm font-medium text-neutral-900">{title}</label>
        {hint && (
          <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-400 uppercase">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function SearchQuickForm({
  keyword,
  setKeyword,
  subreddits,
  setSubreddits,
  selectedSubredditList,
  addSubreddit,
  removeSubreddit,
  suggestedSubreddits,
  isSuggesting,
  onSuggestSubreddits,
  visibleCommunities,
  subredditMetadata,
  customPatterns,
  setCustomPatterns,
  flairs = "",
  setFlairs,
  botAccountFilter = true,
  setBotAccountFilter,
  includeSavedReplies = true,
  setIncludeSavedReplies,
  skipLinkOnlyPosts = true,
  setSkipLinkOnlyPosts,
  hasCustomPatternsEntitlement,
  miningDepth,
  setMiningDepth,
  allowedDepths,
  timeWindow,
  setTimeWindow,
  isLoading,
  draftSavedAt,
  onSaveDraft,
  onStartMining,
}: SearchQuickFormProps) {
  const compact = (value: number) =>
    Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
      <div className="flex items-center gap-3 border-b border-neutral-200 bg-neutral-50 px-5 py-4 sm:px-6">
        <span
          className={cn(
            iconTile,
            "size-8 rounded-lg bg-orange-400 text-neutral-900",
          )}
        >
          <Zap className="size-4" strokeWidth={2.5} />
        </span>
        <div>
          <h2 className="font-display text-lg leading-none font-medium tracking-tight text-neutral-900">
            Quick Scan
          </h2>
          <p className="mt-1.5 text-xs text-neutral-500">
            Direct 1-page search configuration
          </p>
        </div>
      </div>

      {/* 01 Target keyword */}
      <section className="border-b border-neutral-200 p-5 sm:p-6">
        <SectionHead
          tile={
            <span
              className={cn(
                iconTile,
                "size-7 rounded-lg bg-orange-400 text-neutral-900",
              )}
            >
              <Target className="size-3.5" strokeWidth={2.5} />
            </span>
          }
          title="Target Keyword or Problem Niche"
          hint="Required"
        />
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="e.g. cold email deliverability, property management software, Stripe billing churn..."
          className={inputClass}
        />
      </section>

      {/* 02 Communities */}
      <section className="border-b border-neutral-200 p-5 sm:p-6">
        <SectionHead
          tile={
            <span
              className={cn(
                iconTile,
                "size-7 rounded-lg bg-blue-400 text-blue-900",
              )}
            >
              <Users className="size-3.5" strokeWidth={2.5} />
            </span>
          }
          title="Target Communities"
          hint="(Optional)"
        >
          <button
            onClick={onSuggestSubreddits}
            disabled={isSuggesting || !keyword}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-800 shadow-xs transition-colors hover:border-neutral-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSuggesting ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Sparkles className="size-3" />
            )}
            Auto-Discover Subreddits
          </button>
        </SectionHead>

        <div className="relative">
          <input
            type="text"
            value={subreddits}
            onChange={(e) => setSubreddits(e.target.value)}
            placeholder="r/sales, r/entrepreneur, r/SaaS, r/smallbusiness"
            className={cn(inputClass, "pr-4 pl-10")}
          />
          <Target className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />
        </div>

        {selectedSubredditList.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {selectedSubredditList.map((sub) => (
              <span
                key={sub}
                className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs font-medium text-neutral-800"
              >
                r/{sub}
                <button
                  type="button"
                  onClick={() => removeSubreddit(sub)}
                  className="ml-0.5 cursor-pointer text-neutral-400 hover:text-neutral-900"
                  title={`Remove r/${sub}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {suggestedSubreddits.length > 0 && (
          <div className="animate-in fade-in slide-in-from-top-2 mt-4 space-y-2.5 rounded-xl border border-neutral-200 bg-neutral-50 p-4 duration-300">
            <p className="text-xs font-medium text-neutral-500">
              AI Discovered Communities
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {suggestedSubreddits.map((sub) => (
                <button
                  key={sub.name}
                  type="button"
                  onClick={() => addSubreddit(sub.name)}
                  className="group/item flex cursor-pointer flex-col rounded-lg border border-neutral-200 bg-white p-3 text-left shadow-xs transition-colors hover:border-neutral-300"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-neutral-900">
                      r/{sub.name}
                    </span>
                    <span className="font-mono text-[11px] text-neutral-500">
                      {compact(sub.subscribers)} subs
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-neutral-500">
                    {sub.description || "No description provided."}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
            Popular:
          </span>
          {visibleCommunities.map((sub) => {
            const subs = subredditMetadata[sub.toLowerCase()];
            return (
              <button
                key={sub}
                type="button"
                onClick={() => addSubreddit(sub)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-900"
              >
                <span>+ r/{sub}</span>
                {subs && (
                  <span className="font-mono text-[11px] text-neutral-400">
                    ({compact(subs)})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 03 Custom patterns */}
      <section className="border-b border-neutral-200 p-5 sm:p-6">
        <SectionHead
          tile={
            <span
              className={cn(
                iconTile,
                "size-7 rounded-lg bg-purple-400 text-purple-900",
              )}
            >
              <Sparkles className="size-3.5" strokeWidth={2.5} />
            </span>
          }
          title="Custom Intelligence Patterns"
          hint="(Optional)"
        >
          {!hasCustomPatternsEntitlement && (
            <Link
              href="/dashboard/billing"
              className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 transition-colors hover:text-[#c2410c]"
            >
              <Lock className="size-3" />
              Studio LTD Feature
            </Link>
          )}
        </SectionHead>
        <div className="relative">
          <input
            type="text"
            value={customPatterns}
            onChange={(e) => setCustomPatterns(e.target.value)}
            disabled={!hasCustomPatternsEntitlement}
            placeholder={
              hasCustomPatternsEntitlement
                ? "e.g. mentions of HubSpot, pricing complaints, manual CSV exports, API rate limits..."
                : "Unlock custom search patterns with Studio LTD Pass"
            }
            className={cn(
              inputClass,
              "pr-4 pl-10",
              hasCustomPatternsEntitlement
                ? "bg-white"
                : "cursor-not-allowed border-neutral-200 bg-neutral-50 placeholder:text-neutral-400",
            )}
          />
          <Sparkles className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />
        </div>
      </section>

      {/* 04 Mining depth */}
      <section className="border-b border-neutral-200 p-5 sm:p-6">
        <SectionHead
          tile={
            <span
              className={cn(
                iconTile,
                "size-7 rounded-lg bg-green-400 text-green-900",
              )}
            >
              <Sliders className="size-3.5" strokeWidth={2.5} />
            </span>
          }
          title="Mining Depth & Resolution"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {(["basic", "deep", "advanced", "ultra"] as const).map((depth) => {
            const preset = MINING_PRESETS[depth];
            const isAllowed = allowedDepths
              ? allowedDepths.includes(depth)
              : true;
            const isActive = miningDepth === depth;

            return (
              <button
                key={depth}
                type="button"
                onClick={() => setMiningDepth(depth)}
                disabled={!isAllowed}
                className={cn(
                  "group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                  isActive
                    ? "border-neutral-900 bg-neutral-50 shadow-xs"
                    : "border-neutral-200 bg-white hover:border-neutral-300",
                )}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className={cn(
                        iconTile,
                        "size-8 rounded-lg",
                        DEPTH_TINTS[depth],
                      )}
                    >
                      {depth === "basic" ? (
                        <Zap className="size-4" strokeWidth={2.5} />
                      ) : depth === "ultra" ? (
                        <Flame className="size-4" strokeWidth={2.5} />
                      ) : (
                        <Sparkles className="size-4" strokeWidth={2.5} />
                      )}
                    </span>
                    <span className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-neutral-600">
                      {preset.estimatedCredits} CR
                    </span>
                  </div>
                  <p className="text-sm font-medium text-neutral-900">
                    {preset.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-2.5 font-mono text-[11px] text-neutral-500">
                  <span>{preset.subreddits} Subreddits</span>
                  <span>{preset.timeEstimate}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 05 Recency window */}
      <section className="border-b border-neutral-200 p-5 sm:p-6">
        <SectionHead
          tile={
            <span
              className={cn(
                iconTile,
                "size-7 rounded-lg bg-orange-400 text-neutral-900",
              )}
            >
              <Clock className="size-3.5" strokeWidth={2.5} />
            </span>
          }
          title="Recency Window"
        />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {TIME_WINDOWS.map((window) => (
            <button
              key={window}
              type="button"
              aria-pressed={timeWindow === window}
              onClick={() => setTimeWindow(window)}
              className={cn(
                "cursor-pointer rounded-xl border p-3 text-left transition-colors",
                timeWindow === window
                  ? "border-neutral-900 bg-neutral-50 text-neutral-900 shadow-xs"
                  : "border-neutral-200 bg-white hover:border-neutral-300",
              )}
            >
              <p className="text-sm font-medium text-neutral-900">
                {getTimeWindowLabel(window)}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">
                Scan depth filter
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 06 Ingest filters */}
      <section className="border-b border-neutral-200 p-5 sm:p-6">
        <SectionHead
          tile={
            <span
              className={cn(
                iconTile,
                "size-7 rounded-lg bg-neutral-900 text-white",
              )}
            >
              <Sliders className="size-3.5" strokeWidth={2.5} />
            </span>
          }
          title="Ingest Filters"
          hint="(Optional)"
        />
        <div className="space-y-3">
          <div>
            <label
              htmlFor="quick-flairs"
              className="mb-1.5 block text-xs font-medium text-neutral-600"
            >
              Only posts with these flairs (comma separated)
            </label>
            <input
              id="quick-flairs"
              type="text"
              value={flairs}
              onChange={(e) => setFlairs?.(e.target.value)}
              placeholder="e.g. Question, Help Needed"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={botAccountFilter}
                onChange={(e) => setBotAccountFilter?.(e.target.checked)}
                className="size-4 accent-neutral-900"
              />
              Exclude bot accounts
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={skipLinkOnlyPosts}
                onChange={(e) => setSkipLinkOnlyPosts?.(e.target.checked)}
                className="size-4 accent-neutral-900"
              />
              Skip link-only posts
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={includeSavedReplies}
                onChange={(e) => setIncludeSavedReplies?.(e.target.checked)}
                className="size-4 accent-neutral-900"
              />
              Save top replies
            </label>
          </div>
        </div>
      </section>

      {/* Footer action bar */}
      <div className="flex flex-col items-center justify-between gap-4 bg-neutral-50 px-5 py-4 sm:flex-row sm:px-6">
        <div className="flex items-center gap-4 font-mono text-[11px] tracking-[0.06em] text-neutral-500 uppercase">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-neutral-400" />
            Est: {MINING_PRESETS[miningDepth].timeEstimate}
          </span>
          <span className="flex items-center gap-1.5">
            <Database className="size-3.5 text-neutral-400" />
            Cost: {MINING_PRESETS[miningDepth].estimatedCredits} CR
          </span>
        </div>

        <div className="flex w-full items-center justify-end gap-3 sm:w-auto">
          <button
            onClick={onSaveDraft}
            disabled={isLoading}
            className="cursor-pointer text-sm font-medium text-neutral-600 transition-colors hover:text-[#c2410c] disabled:opacity-50"
            type="button"
          >
            {draftSavedAt ? "Update Draft" : "Save Draft"}
          </button>

          <button
            onClick={onStartMining}
            disabled={isLoading}
            className={cn(
              primaryBtn,
              "group flex-1 px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none",
            )}
          >
            {isLoading ? (
              <>
                <span>Analyzing Stream...</span>
                <Loader2 className="size-4 animate-spin" />
              </>
            ) : (
              <>
                <span>Start Mining</span>
                <Rocket className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
