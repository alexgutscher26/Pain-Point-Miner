"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Zap,
  Clock,
  Target,
  Users,
  Sliders,
  Compass,
  Radar,
} from "lucide-react";
import { toast } from "sonner";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { MINING_PRESETS, type MiningDepth } from "@/lib/mining-presets";
import { ScanWizard } from "@/components/dashboard/scan-wizard";
import { SearchQuickForm } from "@/components/dashboard/search-quick-form";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DEFAULT_TIME_WINDOW,
  getTimeWindowLabel,
  type TimeWindow,
} from "@/lib/time-window";

const SEARCH_DRAFT_STORAGE_KEY = "threddiq-search-draft-v1";

type SearchDraft = {
  keyword: string;
  subreddits: string;
  customPatterns: string;
  miningDepth: MiningDepth;
  timeWindow: TimeWindow;
  flairs?: string;
  botAccountFilter?: boolean;
  includeSavedReplies?: boolean;
  skipLinkOnlyPosts?: boolean;
  savedAt: string;
};

type SubredditSuggestion = {
  name: string;
  subscribers: number;
  description: string;
  activeUsers?: number;
};

type BillingEntitlementsResponse = {
  plan: "starter" | "growth" | "pro";
  hasActiveSubscription: boolean;
  trialActive: boolean;
  planPurchaseRequired: boolean;
  trialEndsAt: string | null;
  trialDaysRemaining: number | null;
  entitlements: {
    monthlyScans: number | null;
    maxSubredditsPerSearch: number | null;
    allowedMiningDepths: MiningDepth[];
    canSaveReports: boolean;
    hasTrendDetection: boolean;
    hasSaasOpportunities: boolean;
    hasCustomPatterns: boolean;
  };
  usage: {
    monthlyScansUsed: number;
    monthlyScansLimit: number | null;
    monthlyScansRemaining: number | null;
  };
};
type PlanErrorCode =
  "PLAN_REQUIRED" | "PLAN_LIMIT_REACHED" | "PLAN_UPGRADE_REQUIRED";

const DEFAULT_SUBREDDIT_COUNT = 5;
const DEFAULT_LOCALE = "United States";
const COMMON_SUBREDDITS_BY_LOCALE: Record<string, string[]> = {
  "united states": [
    "saas",
    "entrepreneur",
    "startups",
    "smallbusiness",
    "sales",
    "marketing",
    "freelance",
  ],
  "united kingdom": [
    "ukbusiness",
    "smallbusinessuk",
    "entrepreneur",
    "startups",
    "marketing",
  ],
  canada: [
    "canadabusiness",
    "entrepreneur",
    "startups",
    "smallbusiness",
    "marketing",
  ],
  australia: [
    "ausfinance",
    "entrepreneur",
    "startups",
    "smallbusiness",
    "marketing",
  ],
  india: [
    "startups_india",
    "entrepreneur",
    "smallbusiness",
    "marketing",
    "india",
  ],
};

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [scanMode, setScanMode] = useState<"quick" | "wizard">("quick");
  const [miningDepth, setMiningDepth] = useState<MiningDepth>("basic");
  const [timeWindow, setTimeWindow] = useState<TimeWindow>(DEFAULT_TIME_WINDOW);
  const [keyword, setKeyword] = useState("");
  const [subreddits, setSubreddits] = useState("");
  const [customPatterns, setCustomPatterns] = useState("");
  const [flairs, setFlairs] = useState("");
  const [botAccountFilter, setBotAccountFilter] = useState(true);
  const [includeSavedReplies, setIncludeSavedReplies] = useState(true);
  const [skipLinkOnlyPosts, setSkipLinkOnlyPosts] = useState(true);

  const selectedSubredditList = useMemo(() => {
    return subreddits
      .split(",")
      .map((s) => s.trim().replace(/^r\//i, ""))
      .filter(Boolean);
  }, [subreddits]);

  const removeSubreddit = (sub: string) => {
    const updated = selectedSubredditList.filter(
      (s) => s.toLowerCase() !== sub.toLowerCase(),
    );
    setSubreddits(updated.map((s) => `r/${s}`).join(", "));
  };
  const [suggestedSubreddits, setSuggestedSubreddits] = useState<
    SubredditSuggestion[]
  >([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [defaultSubredditCount, setDefaultSubredditCount] = useState(
    DEFAULT_SUBREDDIT_COUNT,
  );
  const [defaultLocale, setDefaultLocale] = useState(DEFAULT_LOCALE);
  const [billing, setBilling] = useState<BillingEntitlementsResponse | null>(
    null,
  );
  const [subredditMetadata, setSubredditMetadata] = useState<
    Record<string, number>
  >({});
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [planDialogMessage, setPlanDialogMessage] = useState(
    "A paid plan is required to unlock new scans and AI analysis.",
  );
  const requestInFlightRef = useRef(false);
  const planSubredditCap = billing?.entitlements.maxSubredditsPerSearch ?? 10;
  const normalizedVisibleCommunityCount = Math.max(
    1,
    Math.min(defaultSubredditCount, planSubredditCap),
  );
  const localeCommunities =
    COMMON_SUBREDDITS_BY_LOCALE[defaultLocale.trim().toLowerCase()] ??
    COMMON_SUBREDDITS_BY_LOCALE[DEFAULT_LOCALE.toLowerCase()];
  const visibleCommunities = localeCommunities.slice(
    0,
    normalizedVisibleCommunityCount,
  );
  const trialEnded = billing?.planPurchaseRequired ?? false;

  const hasCustomPatternsEntitlement =
    billing?.entitlements.hasCustomPatterns ?? false;

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const rawDraft = localStorage.getItem(SEARCH_DRAFT_STORAGE_KEY);
        if (!rawDraft) return;

        const parsedDraft = JSON.parse(rawDraft) as SearchDraft;
        setKeyword(parsedDraft.keyword ?? "");
        setSubreddits(parsedDraft.subreddits ?? "");
        setCustomPatterns(parsedDraft.customPatterns ?? "");
        setMiningDepth(
          parsedDraft.miningDepth === "advanced"
            ? "advanced"
            : parsedDraft.miningDepth === "deep"
              ? "deep"
              : "basic",
        );
        setTimeWindow(
          parsedDraft.timeWindow === "24h" ||
            parsedDraft.timeWindow === "7d" ||
            parsedDraft.timeWindow === "30d"
            ? parsedDraft.timeWindow
            : DEFAULT_TIME_WINDOW,
        );
        setFlairs(parsedDraft.flairs ?? "");
        setBotAccountFilter(parsedDraft.botAccountFilter !== false);
        setIncludeSavedReplies(parsedDraft.includeSavedReplies !== false);
        setSkipLinkOnlyPosts(parsedDraft.skipLinkOnlyPosts !== false);
        setDraftSavedAt(parsedDraft.savedAt ?? null);
      } catch {
        localStorage.removeItem(SEARCH_DRAFT_STORAGE_KEY);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const keywordFromQuery = searchParams.get("keyword")?.trim() ?? "";
    if (!keywordFromQuery) return;
    queueMicrotask(() => {
      setKeyword((current) =>
        current.trim().length > 0 ? current : keywordFromQuery,
      );
    });
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;

    async function loadDefaults() {
      try {
        const response = await fetch("/api/settings");
        if (!response.ok) return;
        const data = (await response.json()) as {
          defaultSubredditCount?: number;
          defaultLocale?: string;
        };
        if (cancelled) return;

        if (typeof data.defaultSubredditCount === "number") {
          setDefaultSubredditCount(
            Math.max(1, Math.min(25, Math.round(data.defaultSubredditCount))),
          );
        }
        if (
          typeof data.defaultLocale === "string" &&
          data.defaultLocale.trim().length > 0
        ) {
          setDefaultLocale(data.defaultLocale.trim());
        }
      } catch {
        // Keep UI usable with fallback defaults if settings cannot be loaded.
      }
    }

    void loadDefaults();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadBillingEntitlements() {
      try {
        const response = await fetch("/api/billing/entitlements");
        if (!response.ok) return;
        const data = (await response.json()) as BillingEntitlementsResponse;
        if (!cancelled) {
          setBilling(data);
          setMiningDepth((current) =>
            data.entitlements.allowedMiningDepths.includes(current)
              ? current
              : (data.entitlements.allowedMiningDepths[0] ?? "basic"),
          );
        }
      } catch {
        // Keep page usable even if plan data cannot be loaded.
      }
    }
    void loadBillingEntitlements();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleCommunitiesKey = visibleCommunities.join(",");

  useEffect(() => {
    let cancelled = false;
    async function loadMetadata() {
      if (!visibleCommunitiesKey) return;
      try {
        const res = await fetch(
          `/api/subreddits/metadata?names=${visibleCommunitiesKey}`,
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.subreddits) {
          const map: Record<string, number> = {};
          for (const sub of data.subreddits) {
            map[sub.name.toLowerCase()] = sub.subscriberCount;
          }
          setSubredditMetadata(map);
        }
      } catch {}
    }
    void loadMetadata();
    return () => {
      cancelled = true;
    };
  }, [visibleCommunitiesKey]);

  const handleSuggestSubreddits = async () => {
    if (trialEnded) {
      setPlanDialogMessage(
        "A paid plan is required to continue. Please upgrade your account.",
      );
      setPlanDialogOpen(true);
      return;
    }

    if (!keyword || keyword.length < 3) return;

    setIsSuggesting(true);
    try {
      const response = await fetch("/api/search/suggest-subreddits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword,
          locale: defaultLocale,
          count: Math.max(1, Math.min(defaultSubredditCount, 15)),
        }),
      });
      const data = await response.json();
      setSuggestedSubreddits(data.subreddits);
    } catch (error) {
      console.error("Error suggesting subreddits:", error);
    } finally {
      setIsSuggesting(false);
    }
  };

  const addSubreddit = (sub: string) => {
    const current = subreddits
      .split(",")
      .map((s) => s.trim().replace("r/", ""))
      .filter(Boolean);
    if (!current.includes(sub)) {
      setSubreddits([...current, sub].map((s) => `r/${s}`).join(", "));
    }
  };

  const handleStartMining = async () => {
    if (requestInFlightRef.current || isLoading) {
      return;
    }

    if (!keyword) {
      toast.error("Please enter a keyword to start mining.");
      return;
    }

    const allowedDepths = billing?.entitlements.allowedMiningDepths ?? [
      "basic",
    ];
    if (!allowedDepths.includes(miningDepth)) {
      toast.error("This mining depth is not available on your current plan.");
      return;
    }

    const subredditCount = subreddits
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean).length;
    const maxSubreddits = billing?.entitlements.maxSubredditsPerSearch;
    if (
      maxSubreddits !== null &&
      maxSubreddits !== undefined &&
      subredditCount > maxSubreddits
    ) {
      toast.error(
        `Your current plan supports up to ${maxSubreddits} subreddits per search.`,
      );
      return;
    }

    requestInFlightRef.current = true;
    setIsLoading(true);
    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword,
          subreddits,
          customPatterns: customPatterns
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean),
          miningDepth,
          timeWindow,
          flairs: flairs
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean),
          botAccountFilter,
          includeSavedReplies,
          skipLinkOnlyPosts,
        }),
      });

      if (!response.ok) {
        const errorPayload = (await response.json().catch(() => null)) as {
          code?: string;
          message?: string;
        } | null;
        const code = errorPayload?.code as PlanErrorCode | undefined;
        if (
          code === "PLAN_REQUIRED" ||
          code === "PLAN_LIMIT_REACHED" ||
          code === "PLAN_UPGRADE_REQUIRED"
        ) {
          setPlanDialogMessage(
            errorPayload?.message ??
              "A paid plan is required to continue. Please upgrade your account.",
          );
          setPlanDialogOpen(true);
          return;
        }
        throw new Error(errorPayload?.message ?? "Failed to start mining");
      }

      const data = await response.json();
      if (data?.duplicate) {
        toast.info(
          "Investigation already running. Redirecting to existing analysis...",
        );
      } else {
        toast.success("Mining started successfully!");
      }
      router.push(`/dashboard/analysis?id=${data.scraperId}`);
    } catch (error) {
      console.error("Mining error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "There was an error starting the investigation.",
        {
          action: {
            label: "Retry",
            onClick: () => void handleStartMining(),
          },
        },
      );
    } finally {
      setIsLoading(false);
      requestInFlightRef.current = false;
    }
  };

  const handleSaveDraft = () => {
    const draft: SearchDraft = {
      keyword: keyword.trim(),
      subreddits: subreddits.trim(),
      customPatterns: customPatterns.trim(),
      miningDepth,
      timeWindow,
      flairs: flairs.trim(),
      botAccountFilter,
      includeSavedReplies,
      skipLinkOnlyPosts,
      savedAt: new Date().toISOString(),
    };

    localStorage.setItem(SEARCH_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    setDraftSavedAt(draft.savedAt);
    toast.success("Draft saved.");
  };

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Dialog open={planDialogOpen} onOpenChange={setPlanDialogOpen}>
        <DialogContent className="max-w-md border border-neutral-200 bg-white p-6 text-neutral-900 shadow-xl">
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="font-display text-lg font-medium tracking-tight text-neutral-900">
              Lifetime Access Required
            </DialogTitle>
            <DialogDescription className="text-sm text-neutral-500">
              {planDialogMessage}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <button
              type="button"
              onClick={() => setPlanDialogOpen(false)}
              className={cn(secondaryBtn, "px-3.5 py-1.5 text-xs")}
            >
              Close
            </button>
            <Link
              href="/dashboard/billing"
              className={cn(primaryBtn, "px-3.5 py-1.5 text-xs")}
            >
              View LTD Deals
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Page header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />
        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <span
                  className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                >
                  <Radar className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Investigation Parameters
                </span>
              </div>
              <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Configure Market Radar
              </h1>
              <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
                Define the problem space, competitors, or niche to mine across
                Reddit communities.
              </p>
            </div>

            <div className="flex flex-col gap-2 lg:items-end">
              <div
                role="tablist"
                aria-label="Scan mode"
                className="flex flex-wrap items-center gap-2 self-start lg:self-end"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={scanMode === "quick"}
                  onClick={() => setScanMode("quick")}
                  className={cn(
                    "group flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                    scanMode === "quick"
                      ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                      : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                  )}
                >
                  <span
                    className={cn(
                      iconTile,
                      "bg-orange-400 text-neutral-900 transition-transform group-hover:scale-110",
                    )}
                  >
                    <Zap className="size-2.5" strokeWidth={2.5} />
                  </span>
                  <span>Quick Scan</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scanMode === "wizard"}
                  onClick={() => setScanMode("wizard")}
                  className={cn(
                    "group flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                    scanMode === "wizard"
                      ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                      : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                  )}
                >
                  <span
                    className={cn(
                      iconTile,
                      "bg-purple-400 text-purple-900 transition-transform group-hover:scale-110",
                    )}
                  >
                    <Compass className="size-2.5" strokeWidth={2.5} />
                  </span>
                  <span>Guided Wizard</span>
                </button>
              </div>
              <span className="text-xs text-neutral-500">
                {scanMode === "wizard"
                  ? "Step-by-step guided mining setup"
                  : "Direct 1-page search configuration"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="border-t border-[#e5e5e5] px-4 py-10 sm:px-10 sm:py-14">
        <div className="grid grid-cols-1 gap-10 xl:grid-cols-[300px_minmax(0,1fr)] xl:gap-12">
          {/* Left rail: live scan summary + guidelines */}
          <aside className="space-y-5 xl:sticky xl:top-20 xl:self-start">
            <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Scan summary
              </span>
              <div className="mt-4 divide-y divide-neutral-200">
                {[
                  {
                    icon: Target,
                    tint: "bg-orange-400 text-neutral-900",
                    label: "Target keyword",
                    value: keyword.trim() || "Not set yet",
                  },
                  {
                    icon: Users,
                    tint: "bg-blue-400 text-blue-900",
                    label: "Communities",
                    value:
                      selectedSubredditList.length > 0
                        ? `${selectedSubredditList.length} selected`
                        : "Auto-discover",
                  },
                  {
                    icon: Sliders,
                    tint: "bg-green-400 text-green-900",
                    label: "Mining depth",
                    value: MINING_PRESETS[miningDepth].name,
                  },
                  {
                    icon: Clock,
                    tint: "bg-purple-400 text-purple-900",
                    label: "Time horizon",
                    value: getTimeWindowLabel(timeWindow),
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span
                        className={cn(iconTile, "size-8 rounded-lg", item.tint)}
                      >
                        <Icon className="size-4" strokeWidth={2.5} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                          {item.label}
                        </p>
                        <p className="mt-1 truncate text-sm font-medium text-neutral-900">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2">
                <span
                  className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                >
                  <Zap className="size-2.5" strokeWidth={2.5} />
                </span>
                <h2 className="text-xs font-medium text-neutral-600">
                  Mining guidelines
                </h2>
              </div>

              <div className="mt-4 space-y-4">
                <div className="flex gap-3">
                  <span
                    className={cn(
                      iconTile,
                      "size-8 rounded-lg bg-green-400 text-green-900",
                    )}
                  >
                    <Target className="size-4" strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-neutral-900">
                      Use High-Intent Queries
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                      Instead of broad keywords like &quot;CRM&quot;, query
                      &quot;HubSpot migration friction&quot; or &quot;Pipedrive
                      billing limits&quot;.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span
                    className={cn(
                      iconTile,
                      "size-8 rounded-lg bg-blue-400 text-blue-900",
                    )}
                  >
                    <Users className="size-4" strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-neutral-900">
                      Target Real Buyer Frustration
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                      Our semantic parser searches for &quot;I switched
                      from...&quot;, &quot;anyone else tired of...&quot;, and
                      explicit budget mentions.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span
                    className={cn(
                      iconTile,
                      "size-8 rounded-lg bg-purple-400 text-purple-900",
                    )}
                  >
                    <Sliders className="size-4" strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-neutral-900">
                      Narrow by Vertical
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                      Subreddits like{" "}
                      <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[11px] text-neutral-700">
                        r/sales
                      </code>{" "}
                      or{" "}
                      <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[11px] text-neutral-700">
                        r/sysadmin
                      </code>{" "}
                      yield 3x higher willingness-to-pay signals.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </aside>

          {/* Main working panel */}
          <div className="min-w-0 space-y-5">
            {trialEnded && scanMode !== "wizard" ? (
              <div className="flex flex-col justify-between gap-4 rounded-xl bg-neutral-900 p-5 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.12em] text-orange-300 uppercase">
                    Action required
                  </p>
                  <p className="mt-1.5 text-sm font-medium">
                    Unlock unlimited investigations with a Lifetime Deal.
                  </p>
                </div>
                <Link
                  href="/dashboard/billing"
                  className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white bg-white px-4 py-2 text-sm font-medium text-neutral-900 shadow-xs transition-colors hover:bg-neutral-100"
                >
                  View LTD
                </Link>
              </div>
            ) : null}

            {scanMode === "wizard" ? (
              <ScanWizard
                keyword={keyword}
                setKeyword={setKeyword}
                subreddits={subreddits}
                setSubreddits={setSubreddits}
                selectedSubredditList={selectedSubredditList}
                onAddSubreddit={addSubreddit}
                onRemoveSubreddit={removeSubreddit}
                miningDepth={miningDepth}
                setMiningDepth={setMiningDepth}
                timeWindow={timeWindow}
                setTimeWindow={setTimeWindow}
                customPatterns={customPatterns}
                setCustomPatterns={setCustomPatterns}
                flairs={flairs}
                setFlairs={setFlairs}
                botAccountFilter={botAccountFilter}
                setBotAccountFilter={setBotAccountFilter}
                includeSavedReplies={includeSavedReplies}
                setIncludeSavedReplies={setIncludeSavedReplies}
                skipLinkOnlyPosts={skipLinkOnlyPosts}
                setSkipLinkOnlyPosts={setSkipLinkOnlyPosts}
                isSearching={isLoading}
                onStartScan={handleStartMining}
                allowedDepths={billing?.entitlements.allowedMiningDepths}
                maxSubredditsLimit={
                  billing?.entitlements.maxSubredditsPerSearch ?? 10
                }
                onOpenUpgradeModal={(msg) => {
                  if (msg) setPlanDialogMessage(msg);
                  setPlanDialogOpen(true);
                }}
                estimatedCredits={MINING_PRESETS[miningDepth].estimatedCredits}
                currentPlan={billing?.plan}
              />
            ) : (
              <SearchQuickForm
                keyword={keyword}
                setKeyword={setKeyword}
                subreddits={subreddits}
                setSubreddits={setSubreddits}
                selectedSubredditList={selectedSubredditList}
                addSubreddit={addSubreddit}
                removeSubreddit={removeSubreddit}
                suggestedSubreddits={suggestedSubreddits}
                isSuggesting={isSuggesting}
                onSuggestSubreddits={handleSuggestSubreddits}
                visibleCommunities={visibleCommunities}
                subredditMetadata={subredditMetadata}
                customPatterns={customPatterns}
                setCustomPatterns={setCustomPatterns}
                flairs={flairs}
                setFlairs={setFlairs}
                botAccountFilter={botAccountFilter}
                setBotAccountFilter={setBotAccountFilter}
                includeSavedReplies={includeSavedReplies}
                setIncludeSavedReplies={setIncludeSavedReplies}
                skipLinkOnlyPosts={skipLinkOnlyPosts}
                setSkipLinkOnlyPosts={setSkipLinkOnlyPosts}
                hasCustomPatternsEntitlement={hasCustomPatternsEntitlement}
                miningDepth={miningDepth}
                setMiningDepth={setMiningDepth}
                allowedDepths={billing?.entitlements.allowedMiningDepths}
                timeWindow={timeWindow}
                setTimeWindow={setTimeWindow}
                isLoading={isLoading}
                draftSavedAt={draftSavedAt}
                onSaveDraft={handleSaveDraft}
                onStartMining={handleStartMining}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
