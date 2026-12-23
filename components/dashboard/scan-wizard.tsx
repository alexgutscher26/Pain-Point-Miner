"use client";

import { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Search,
  CheckCircle2,
  Lock,
  Clock,
} from "lucide-react";
import { MINING_PRESETS, type MiningDepth } from "@/lib/mining-presets";
import {
  getTimeWindowLabel,
  TIME_WINDOWS,
  type TimeWindow,
} from "@/lib/time-window";
import { cn } from "@/lib/utils";
import { primaryBtn, secondaryBtn } from "@/components/landing/primitives";

export interface ScanWizardProps {
  keyword: string;
  setKeyword: (kw: string) => void;
  subreddits: string;
  setSubreddits: (subs: string) => void;
  selectedSubredditList: string[];
  onAddSubreddit: (sub: string) => void;
  onRemoveSubreddit: (sub: string) => void;
  miningDepth: MiningDepth;
  setMiningDepth: (depth: MiningDepth) => void;
  timeWindow: TimeWindow;
  setTimeWindow: (tw: TimeWindow) => void;
  customPatterns: string;
  setCustomPatterns: (patterns: string) => void;
  flairs?: string;
  setFlairs?: (flairs: string) => void;
  botAccountFilter?: boolean;
  setBotAccountFilter?: (value: boolean) => void;
  includeSavedReplies?: boolean;
  setIncludeSavedReplies?: (value: boolean) => void;
  skipLinkOnlyPosts?: boolean;
  setSkipLinkOnlyPosts?: (value: boolean) => void;
  isSearching: boolean;
  onStartScan: () => void;
  allowedDepths?: MiningDepth[];
  maxSubredditsLimit?: number;
  onOpenUpgradeModal?: (message?: string) => void;
  estimatedCredits?: number;
  currentPlan?: "starter" | "growth" | "pro";
}

const TOPIC_PRESETS = [
  {
    label: "SaaS Onboarding & Churn",
    keyword: "churn cancel onboarding friction",
    suggestedSubs: ["saas", "startups", "entrepreneur"],
  },
  {
    label: "Freelancer Invoicing & Taxes",
    keyword: "unpaid invoice late payment bookkeeping",
    suggestedSubs: ["freelance", "smallbusiness", "entrepreneur"],
  },
  {
    label: "Developer API & CI/CD Pain",
    keyword: "ci cd build slow flaky tests docker",
    suggestedSubs: ["webdev", "devops", "reactjs", "programming"],
  },
  {
    label: "E-Commerce Returns & Logistics",
    keyword: "returns inventory stockout 3pl fulfillment",
    suggestedSubs: ["ecommerce", "dropship", "smallbusiness"],
  },
  {
    label: "AI Workflow & Voice Agents",
    keyword: "customer intake missed calls answering service",
    suggestedSubs: ["smallbusiness", "sales", "entrepreneur"],
  },
];

const COMMUNITY_BUNDLES = [
  {
    name: "Founder & SaaS Core",
    subs: ["saas", "startups", "entrepreneur", "smallbusiness"],
  },
  {
    name: "Developer & Engineering",
    subs: ["webdev", "reactjs", "node", "devops", "programming"],
  },
  {
    name: "Sales & Growth",
    subs: ["sales", "marketing", "growthhacking", "freelance"],
  },
];

const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm font-medium text-neutral-900 shadow-xs transition-all placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200 focus:outline-none";

export function ScanWizard({
  keyword,
  setKeyword,
  subreddits,
  setSubreddits,
  selectedSubredditList,
  onAddSubreddit,
  onRemoveSubreddit,
  miningDepth,
  setMiningDepth,
  timeWindow,
  setTimeWindow,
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
  isSearching,
  onStartScan,
  allowedDepths = ["basic", "deep"],
  maxSubredditsLimit = 10,
  onOpenUpgradeModal,
  estimatedCredits = 1,
  currentPlan = "starter",
}: ScanWizardProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  const steps = [
    { step: 1, title: "Topic & Niche", desc: "What are you hunting?" },
    { step: 2, title: "Communities", desc: "Target subreddits" },
    { step: 3, title: "Depth & Horizon", desc: "Extraction intensity" },
    { step: 4, title: "Review & Launch", desc: "Verify configuration" },
  ];

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep((prev) => (prev + 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3 | 4);
    }
  };

  const isStep1Valid = keyword.trim().length >= 2;
  const isStep2Valid = selectedSubredditList.length > 0;

  return (
    <div className="space-y-8 overflow-hidden rounded-xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
      {/* Wizard step bar */}
      <div className="-mx-6 -mt-6 grid grid-cols-4 divide-x divide-neutral-200 border-b border-neutral-200 bg-neutral-50 sm:-mx-8 sm:-mt-8">
        {steps.map((s) => {
          const isActive = currentStep === s.step;
          const isCompleted = currentStep > s.step;

          return (
            <button
              key={s.step}
              type="button"
              onClick={() => {
                if (s.step === 1) setCurrentStep(1);
                if (s.step === 2 && isStep1Valid) setCurrentStep(2);
                if (s.step === 3 && isStep1Valid && isStep2Valid)
                  setCurrentStep(3);
                if (s.step === 4 && isStep1Valid && isStep2Valid)
                  setCurrentStep(4);
              }}
              className={cn(
                "flex cursor-pointer items-center justify-center gap-2.5 p-3 text-left transition-colors sm:justify-start sm:gap-3 sm:p-4",
                isActive ? "bg-white" : "bg-transparent hover:bg-white/60",
              )}
            >
              <div
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-lg border border-black/5 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-orange-400 text-neutral-900"
                    : isCompleted
                      ? "bg-green-400 text-green-900"
                      : "bg-neutral-200 text-neutral-600",
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="size-4" strokeWidth={2.5} />
                ) : (
                  <span>{s.step}</span>
                )}
              </div>
              <div className="hidden min-w-0 sm:block">
                <p
                  className={cn(
                    "truncate text-sm font-medium",
                    isActive || isCompleted
                      ? "text-neutral-900"
                      : "text-neutral-500",
                  )}
                >
                  {s.title}
                </p>
                <p className="truncate text-xs text-neutral-500">{s.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* STEP 1: Topic & Core Problem */}
      {currentStep === 1 && (
        <div className="animate-in fade-in-50 space-y-6 duration-300">
          <div>
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Step 1 of 4: Define Your Mining Target
            </span>
            <h3 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              What friction or software category are you exploring?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500 sm:text-base">
              Enter keywords describing customer headaches, competitor tool
              names, or friction phrases.
            </p>
          </div>

          <div className="space-y-2">
            <label className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Target Keyword or Problem Query
            </label>
            <div className="relative">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. customer support ticketing, invoice chasing, slow onboarding"
                className={cn(inputClass, "pl-11")}
                autoFocus
              />
              <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />
            </div>
            {keyword.trim().length > 0 && keyword.trim().length < 2 && (
              <p className="text-xs text-amber-700">
                Please enter at least 2 characters.
              </p>
            )}
          </div>

          {/* Quick Preset Ideas */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                <Sparkles className="size-3.5 text-neutral-400" />
                <span>Or choose a high-converting niche template:</span>
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {TOPIC_PRESETS.map((preset) => {
                const isSelected = keyword.trim() === preset.keyword;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setKeyword(preset.keyword);
                      setSubreddits(preset.suggestedSubs.join(", "));
                    }}
                    className={cn(
                      "group flex cursor-pointer flex-col items-start rounded-xl border p-3.5 text-left transition-colors",
                      isSelected
                        ? "border-neutral-900 bg-neutral-50 shadow-xs"
                        : "border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50",
                    )}
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-medium text-neutral-900">
                        {preset.label}
                      </span>
                      {isSelected ? (
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-[#e8f5ec] text-[#1c6e30]">
                          <CheckCircle2
                            className="size-3.5"
                            strokeWidth={2.5}
                          />
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 max-w-full truncate text-xs text-neutral-500">
                      Query: &quot;{preset.keyword}&quot;
                    </span>
                    <span className="mt-2 w-full truncate text-xs font-medium text-neutral-500">
                      {isSelected
                        ? `Selected · ${preset.suggestedSubs.map((sub) => `r/${sub}`).join(", ")}`
                        : `${preset.suggestedSubs.length} communities included`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Subreddits & Communities */}
      {currentStep === 2 && (
        <div className="animate-in fade-in-50 space-y-6 duration-300">
          <div>
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Step 2 of 4: Select Discussion Hubs
            </span>
            <h3 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              Where do your target users vent and ask for recommendations?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500 sm:text-base">
              Add subreddits separated by commas or select from popular
              community bundles.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Subreddits ({selectedSubredditList.length} of{" "}
                {maxSubredditsLimit})
              </label>
              <span className="text-xs text-neutral-500">
                {selectedSubredditList.length === 0
                  ? "At least 1 required"
                  : "Valid"}
              </span>
            </div>
            <textarea
              rows={2}
              value={subreddits}
              onChange={(e) => setSubreddits(e.target.value)}
              placeholder="e.g. saas, startups, smallbusiness, webdev"
              className={inputClass}
            />
          </div>

          {/* Active Subreddit Badges */}
          {selectedSubredditList.length > 0 && (
            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Active selection:
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedSubredditList.map((sub) => (
                  <span
                    key={sub}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-800"
                  >
                    <span>r/{sub}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveSubreddit(sub)}
                      className="ml-1 cursor-pointer text-neutral-400 hover:text-neutral-900"
                      title="Remove subreddit"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Community Bundles */}
          <div className="space-y-3 pt-2">
            <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              1-Click Community Bundles:
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {COMMUNITY_BUNDLES.map((bundle) => (
                <button
                  key={bundle.name}
                  type="button"
                  onClick={() => {
                    const merged = Array.from(
                      new Set([...selectedSubredditList, ...bundle.subs]),
                    );
                    setSubreddits(merged.join(", "));
                  }}
                  className="flex cursor-pointer flex-col items-start rounded-xl border border-neutral-200 bg-white p-3.5 text-left shadow-xs transition-colors hover:border-neutral-300"
                >
                  <span className="text-sm font-medium text-neutral-900">
                    {bundle.name}
                  </span>
                  <span className="mt-1 text-xs text-neutral-500">
                    +{bundle.subs.map((s) => `r/${s}`).join(", ")}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Depth & Time Horizon */}
      {currentStep === 3 && (
        <div className="animate-in fade-in-50 space-y-6 duration-300">
          <div>
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Step 3 of 4: Depth & Time Horizon
            </span>
            <h3 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              Choose extraction intensity and historical window
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500 sm:text-base">
              Deeper scans crawl comments and multi-sort indices for maximum
              problem detection.
            </p>
          </div>

          {/* Mining Depth Cards */}
          <div className="space-y-3">
            <label className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Mining Depth Tier
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(Object.keys(MINING_PRESETS) as MiningDepth[]).map((d) => {
                const preset = MINING_PRESETS[d];
                const isSelected = miningDepth === d;
                const isAllowed = allowedDepths.includes(d);

                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      if (!isAllowed) {
                        onOpenUpgradeModal?.(
                          `The ${preset.label} tier requires an upgraded plan. Upgrade to unlock deep comment tree traversal.`,
                        );
                        return;
                      }
                      setMiningDepth(d);
                    }}
                    className={cn(
                      "relative flex cursor-pointer flex-col rounded-xl border p-4 text-left transition-colors",
                      isSelected
                        ? "border-neutral-900 bg-neutral-50 shadow-xs"
                        : isAllowed
                          ? "border-neutral-200 bg-white hover:border-neutral-300"
                          : "cursor-not-allowed border-neutral-200 bg-neutral-50 text-neutral-400 opacity-75",
                    )}
                  >
                    {!isAllowed && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-neutral-600">
                        <Lock className="size-2.5" />
                        <span>Pro</span>
                      </div>
                    )}
                    <span className="text-sm font-medium text-neutral-900">
                      {preset.label}
                    </span>
                    <span className="mt-1 text-xs leading-snug text-neutral-500">
                      {preset.description}
                    </span>
                    <div className="mt-3 flex items-center justify-between border-t border-neutral-200 pt-2 text-[11px] text-neutral-500">
                      <span>{preset.postsPerSub} posts/sub</span>
                      <span className="font-mono font-medium text-[#c2410c]">
                        {preset.estimatedCredits} CR
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Window Buttons */}
          <div className="space-y-3">
            <label className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              <Clock className="size-3.5 text-neutral-400" />
              <span>Historical Time Horizon</span>
            </label>
            <div className="flex flex-wrap gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-2">
              {TIME_WINDOWS.map((tw) => (
                <button
                  key={tw}
                  type="button"
                  aria-pressed={timeWindow === tw}
                  onClick={() => setTimeWindow(tw)}
                  className={cn(
                    "flex cursor-pointer items-center rounded-lg border px-3.5 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                    timeWindow === tw
                      ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                      : "border-transparent text-neutral-600 hover:text-neutral-800",
                  )}
                >
                  {getTimeWindowLabel(tw)}
                </button>
              ))}
            </div>
          </div>

          {/* Ingest Filters */}
          <div className="space-y-3">
            <label
              htmlFor="wizard-flairs"
              className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase"
            >
              <span>Flair Filter &amp; Ingest Options</span>
            </label>
            <input
              id="wizard-flairs"
              type="text"
              value={flairs}
              onChange={(e) => setFlairs?.(e.target.value)}
              placeholder="Only posts with flairs: e.g. Question, Help Needed"
              className={inputClass}
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  checked={botAccountFilter}
                  onChange={(e) => setBotAccountFilter?.(e.target.checked)}
                  className="size-4 accent-neutral-900"
                />
                Exclude bot accounts
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  checked={skipLinkOnlyPosts}
                  onChange={(e) => setSkipLinkOnlyPosts?.(e.target.checked)}
                  className="size-4 accent-neutral-900"
                />
                Skip link-only posts
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700">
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
        </div>
      )}

      {/* STEP 4: Review & Launch */}
      {currentStep === 4 && (
        <div className="animate-in fade-in-50 space-y-6 duration-300">
          <div>
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Step 4 of 4: Review Scan Configuration
            </span>
            <h3 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              Ready to execute your intelligence run
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500 sm:text-base">
              Confirm your scan parameters below. Mining will start immediately
              and stream results in real time.
            </p>
          </div>

          <div className="space-y-4 rounded-xl border border-neutral-200 bg-neutral-50 p-5 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-3">
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                Target Query
              </span>
              <span className="font-medium text-neutral-900">
                &quot;{keyword}&quot;
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-3">
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                Target Communities
              </span>
              <span className="font-medium text-neutral-900">
                {selectedSubredditList.map((s) => `r/${s}`).join(", ")}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-3">
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                Depth Tier
              </span>
              <span className="font-medium text-neutral-900">
                {MINING_PRESETS[miningDepth].label} (
                {MINING_PRESETS[miningDepth].postsPerSub} posts/sub)
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-3">
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                Time Window
              </span>
              <span className="font-medium text-neutral-900">
                {getTimeWindowLabel(timeWindow)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-3">
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                Flair Filter
              </span>
              <span className="font-medium text-neutral-900">
                {flairs.trim() || "Any flair"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-3">
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                Ingest
              </span>
              <span className="text-right font-medium text-neutral-900">
                {[
                  botAccountFilter ? "Bots excluded" : null,
                  skipLinkOnlyPosts ? "Link-only skipped" : null,
                  includeSavedReplies ? "Saved replies on" : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || "All posts kept"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                Estimated Credits
              </span>
              <span className="font-mono text-sm font-medium text-[#c2410c]">
                {estimatedCredits} CR
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Wizard Footer Navigation */}
      <div className="-mx-6 -mb-6 flex items-center justify-between border-t border-neutral-200 bg-neutral-50 px-6 py-4 sm:-mx-8 sm:-mb-8 sm:px-8">
        {currentStep > 1 ? (
          <button type="button" onClick={handleBack} className={secondaryBtn}>
            <ArrowLeft className="size-4" />
            <span>Back</span>
          </button>
        ) : (
          <div />
        )}

        {currentStep < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={
              (currentStep === 1 && !isStep1Valid) ||
              (currentStep === 2 && !isStep2Valid)
            }
            className={cn(
              primaryBtn,
              "px-6 disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            <span>Next Step</span>
            <ArrowRight className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartScan}
            disabled={isSearching || !isStep1Valid || !isStep2Valid}
            className={cn(
              primaryBtn,
              "px-8 py-3 disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            <Sparkles className="size-4" />
            <span>
              {isSearching ? "Launching Run..." : "Launch Mining Run →"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
