import { getServerSession } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  painPointFeedback,
  scraper,
  scraperRun,
  userPreferences,
} from "@/lib/db/schema";
import { and, desc, eq, gte, inArray, isNull } from "drizzle-orm";
import { Search, BarChart3, AlertCircle, Zap, Radar } from "lucide-react";
import Link from "next/link";
import { z } from "zod";
import { normalizeRunStatus } from "@/lib/run-status";
import {
  getMarketBadge,
  toOpportunityScore,
  DEFAULT_WEIGHTS,
  ScoringWeights,
} from "@/lib/dashboard-metrics";
import { buildLatestTrendInsights } from "@/lib/trend-detection";
import { DashboardSearchHero } from "@/components/dashboard/dashboard-search-hero";
import {
  getMonthlyScanUsage,
  getMonthlyUsageSummary,
  isByokAllowed,
} from "@/lib/plan-gating";
import { resolvePlanContext } from "@/lib/plan-resolver";
import { buildCommunityMapNodes } from "@/lib/community-map";
import { unstable_cache } from "next/cache";
import dynamicLoader from "next/dynamic";
import { EmptyState } from "@/components/dashboard/empty-state";
import { workspaceScope } from "@/lib/api-auth";
import { MetricCard } from "@/components/dashboard/dashboard-metric-card";
import { ReportRow } from "@/components/dashboard/dashboard-report-row";
import { DashboardMarketPulse } from "@/components/dashboard/dashboard-market-pulse";
import { DashboardTopOpportunities } from "@/components/dashboard/dashboard-top-opportunities";
import { DashboardActivityHeatmap } from "@/components/dashboard/dashboard-activity-heatmap";
import { DashboardClusterGrowth } from "@/components/dashboard/dashboard-cluster-growth";
import { DashboardMarketRadar } from "@/components/dashboard/dashboard-market-radar";
import { DashboardQuickActions } from "@/components/dashboard/dashboard-quick-actions";
import { DashboardTimeRangeSelector } from "@/components/dashboard/dashboard-time-range-selector";
import {
  DashboardGrid,
  DashboardCardId,
} from "@/components/dashboard/dashboard-grid";
import {
  getTopOpportunities,
  calculateActivityHeatmap,
  calculateClusterGrowth,
  calculateMarketRadarPoints,
} from "@/lib/dashboard-analytics";
import { painPointCluster } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { iconTile, primaryBtn } from "@/components/landing/primitives";
import { buildSignInRedirectPathFromHeaders } from "@/lib/auth-redirect";

const LazyCommunityMapPanel = dynamicLoader(
  () =>
    import("@/components/dashboard/community-map-panel").then(
      (mod) => mod.CommunityMapPanel,
    ),
  {
    loading: () => (
      <div className="flex h-80 items-center justify-center rounded-xl border border-neutral-200 bg-white text-sm text-neutral-500 shadow-xs">
        Loading community map...
      </div>
    ),
  },
);

const getCachedDashboardData = unstable_cache(
  async (userId: string, workspaceId: string | null, windowDateMs: number) => {
    const conditions = [
      eq(scraper.userId, userId),
      workspaceScope(scraper.workspaceId, workspaceId),
      isNull(scraper.deletedAt),
    ];
    if (windowDateMs > 0) {
      conditions.push(gte(scraper.createdAt, new Date(windowDateMs)));
    }

    const scraperRows = await db.query.scraper.findMany({
      where: and(...conditions),
      orderBy: [desc(scraper.createdAt)],
      with: {
        scraperRuns: {
          orderBy: [desc(scraperRun.startedAt)],
          limit: 1,
        },
        painPoints: true,
      },
    });

    const allPainPointIds = scraperRows.flatMap(
      (r) => r.painPoints?.map((pp) => pp.id) ?? [],
    );
    const feedbackRows =
      allPainPointIds.length > 0
        ? await db
            .select()
            .from(painPointFeedback)
            .where(inArray(painPointFeedback.painPointId, allPainPointIds))
        : [];
    const feedbackByPainPointId = new Map<string, Array<{ vote: number }>>();
    for (const fb of feedbackRows) {
      const arr = feedbackByPainPointId.get(fb.painPointId) ?? [];
      arr.push({ vote: fb.vote });
      feedbackByPainPointId.set(fb.painPointId, arr);
    }

    return scraperRows.map((r) => ({
      id: r.id,
      keywords: r.keywords,
      createdAt: r.createdAt,
      reportSaved: r.reportSaved,
      scraperRuns: r.scraperRuns,
      painPoints: (r.painPoints || []).map((pp) => ({
        ...pp,
        painPointFeedback: feedbackByPainPointId.get(pp.id) ?? [],
      })),
    }));
  },
  ["dashboard-metrics-cache"],
  { revalidate: 10, tags: ["dashboard"] },
);

const workspaceHeaderSchema = z.string().uuid().nullable();
const dashboardWindowSchema = z
  .enum(["24h", "realtime", "7d", "30d", "90d", "1y", "all"])
  .default("30d");

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const requestHeaders = await headers();
  const resolvedSearchParams = (await searchParams) ?? {};
  const session = await getServerSession(requestHeaders);

  if (!session) {
    redirect(buildSignInRedirectPathFromHeaders(requestHeaders));
  }

  const userFirstName = session.user.name?.split(" ")[0] || "Founder";
  const planContext = await resolvePlanContext({
    userId: session.user.id,
    email: session.user.email,
    requestHeaders,
  });
  const plan = planContext.plan;
  const usageSummary = getMonthlyUsageSummary(
    plan,
    await getMonthlyScanUsage(session.user.id),
  );
  const preferences = await db.query.userPreferences.findFirst({
    where: eq(userPreferences.userId, session.user.id),
    columns: {
      scoringWeights: true,
      dashboardLayout: true,
      customApiKey: true,
    },
  });
  const byokActive =
    isByokAllowed(plan) && Boolean(preferences?.customApiKey?.trim());
  const searchesRemainingLabel = planContext.planPurchaseRequired
    ? "Read Only"
    : byokActive
      ? "Waived"
      : usageSummary.monthlyScansLimit === null
        ? "Unlimited"
        : `${usageSummary.monthlyScansUsed}/${usageSummary.monthlyScansLimit}`;
  const searchesProgress =
    planContext.planPurchaseRequired ||
    byokActive ||
    usageSummary.monthlyScansLimit === null
      ? 0
      : Math.min(
          100,
          Math.round(
            (usageSummary.monthlyScansUsed / usageSummary.monthlyScansLimit) *
              100,
          ),
        );
  const searchesSubtext = planContext.planPurchaseRequired
    ? "Past results stay available. New scans require a paid plan"
    : byokActive
      ? "BYOK active — monthly scan credit limit waived"
      : usageSummary.monthlyScansLimit === null
        ? "No monthly credit cap on Pro"
        : `${usageSummary.monthlyScansRemaining ?? 0} credits remaining this month`;
  const parsedWorkspaceId = workspaceHeaderSchema.safeParse(
    requestHeaders.get("x-workspace-id"),
  );
  const workspaceId = parsedWorkspaceId.success ? parsedWorkspaceId.data : null;
  const parsedWindow = dashboardWindowSchema.safeParse(
    typeof resolvedSearchParams.window === "string"
      ? resolvedSearchParams.window
      : undefined,
  );
  const selectedWindow = parsedWindow.success ? parsedWindow.data : "30d";

  let stableWindowDateMs = 0;
  let selectedWindowLabel = "all time";

  if (selectedWindow === "24h" || selectedWindow === "realtime") {
    const d = new Date();
    d.setHours(d.getHours() - 24);
    stableWindowDateMs = Math.floor(d.getTime() / 30000) * 30000;
    selectedWindowLabel = "the last 24 hours";
  } else if (selectedWindow === "7d") {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    stableWindowDateMs = Math.floor(d.getTime() / 30000) * 30000;
    selectedWindowLabel = "the past 7 days";
  } else if (selectedWindow === "30d") {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    stableWindowDateMs = Math.floor(d.getTime() / 30000) * 30000;
    selectedWindowLabel = "the past 30 days";
  } else if (selectedWindow === "90d") {
    const d = new Date();
    d.setDate(d.getDate() - 90);
    stableWindowDateMs = Math.floor(d.getTime() / 30000) * 30000;
    selectedWindowLabel = "the past 90 days";
  } else if (selectedWindow === "1y") {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    stableWindowDateMs = Math.floor(d.getTime() / 30000) * 30000;
    selectedWindowLabel = "the past year";
  } else {
    // "all"
    stableWindowDateMs = 0;
    selectedWindowLabel = "all time";
  }

  const scoringWeights =
    (preferences?.scoringWeights as ScoringWeights) || DEFAULT_WEIGHTS;

  const userClusters = await db.query.painPointCluster.findMany({
    where: eq(painPointCluster.userId, session.user.id),
    columns: {
      id: true,
      canonicalTitle: true,
      sourceCount: true,
      createdAt: true,
    },
  });

  const layoutData = preferences?.dashboardLayout as
    Record<string, unknown> | undefined;
  const initialCardOrder = Array.isArray(layoutData?.cardOrder)
    ? (layoutData.cardOrder as DashboardCardId[])
    : undefined;

  const reports = (
    await getCachedDashboardData(
      session.user.id,
      workspaceId,
      stableWindowDateMs,
    )
  ).map((report) => ({
    ...report,
    painPoints: report.painPoints.map((point) => {
      const userUpvotes = (point.painPointFeedback ?? []).filter(
        (v: { vote: number }) => v.vote === 1,
      ).length;
      const userDownvotes = (point.painPointFeedback ?? []).filter(
        (v: { vote: number }) => v.vote === -1,
      ).length;
      return {
        ...point,
        userUpvotes,
        userDownvotes,
      };
    }),
  }));

  const painPointsFound = reports.reduce(
    (sum, report) => sum + report.painPoints.length,
    0,
  );
  const allPainPoints = reports.flatMap((report) => report.painPoints);
  const allPainPointsWithReport = reports.flatMap((report) =>
    report.painPoints.map((point) => ({
      ...point,
      reportId: report.id,
      reportKeyword: report.keywords?.[0] || "General Investigation",
    })),
  );

  const topOpportunities = getTopOpportunities(
    allPainPointsWithReport,
    scoringWeights,
    5,
  );

  const allActivities: Array<{
    createdAt: Date | string;
    type?: "painPoint" | "scan";
  }> = [
    ...allPainPointsWithReport.map((p) => ({
      createdAt: p.createdAt,
      type: "painPoint" as const,
    })),
    ...reports.flatMap((r) =>
      (r.scraperRuns || []).map((run) => ({
        createdAt: run.startedAt,
        type: "scan" as const,
      })),
    ),
  ];

  const activityHeatmapData = calculateActivityHeatmap(allActivities, 91);
  const clusterGrowthData = calculateClusterGrowth(
    userClusters,
    allPainPointsWithReport,
    30,
  );

  const marketScore = toOpportunityScore(allPainPoints, scoringWeights);
  const reportsSaved = reports.length;
  const marketBadge = getMarketBadge(marketScore);
  const communityMapNodes = buildCommunityMapNodes(
    reports.flatMap((report) =>
      report.painPoints.map((point) => ({
        id: point.id,
        title: point.title,
        reportId: report.id,
        reportTitle: report.keywords?.[0] || "Unknown Investigation",
        score: point.score,
        urgency: point.urgency,
        sentiment: point.sentiment,
        mentionCount: point.mentionCount,
        commentCount: point.commentCount,
        subreddit: point.subreddit,
        subredditDisplayName: point.subredditDisplayName,
      })),
    ),
  );
  const keywordTrendInsights = buildLatestTrendInsights(
    reports
      .map((report) => {
        const keyword = report.keywords?.[0]?.trim().toLowerCase();
        if (!keyword) return null;
        return {
          key: keyword,
          value: report.painPoints.length,
          createdAt: report.createdAt,
        };
      })
      .filter((row): row is { key: string; value: number; createdAt: Date } =>
        Boolean(row),
      ),
  );
  const trendingInsight = keywordTrendInsights[0] ?? null;
  const trendingTags = keywordTrendInsights
    .slice(0, 3)
    .map((trend) => `#${trend.key.replace(/\s+/g, "-")}`);
  const urgentPainPoint =
    [...allPainPoints].sort(
      (left, right) =>
        (right.urgency ?? 0) - (left.urgency ?? 0) || right.score - left.score,
    )[0] ?? null;
  const urgentPainPointMentions = urgentPainPoint
    ? allPainPoints.filter((point) => point.title === urgentPainPoint.title)
        .length
    : 0;
  const trendingReport = trendingInsight
    ? reports.find(
        (report) =>
          report.keywords?.[0]?.trim().toLowerCase() === trendingInsight.key,
      )
    : null;
  const urgentPainPointReport = urgentPainPoint
    ? reports.find((report) =>
        report.painPoints.some(
          (point) => point.title === urgentPainPoint.title,
        ),
      )
    : null;

  const marketRadarPoints = calculateMarketRadarPoints(
    allPainPointsWithReport,
    scoringWeights,
  );
  const latestReport = reports[0]
    ? { id: reports[0].id, keyword: reports[0].keywords?.[0] }
    : null;
  const topOpportunity = topOpportunities[0]
    ? {
        reportId: topOpportunities[0].reportId,
        title: topOpportunities[0].title,
      }
    : null;

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Page Header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <span
                  className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                >
                  <Radar className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c2410c] opacity-75" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-[#c2410c]" />
                  </span>
                  Market Research Radar Active
                </span>
              </div>

              <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Welcome back, {userFirstName}
              </h1>

              <p className="mt-4 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
                Your semantic insights engine has indexed{" "}
                <strong className="font-medium text-neutral-900">
                  {reportsSaved} investigations
                </strong>{" "}
                across {selectedWindowLabel}.
              </p>
            </div>

            {/* Global Time Range Selector */}
            <div className="flex shrink-0 items-center">
              <DashboardTimeRangeSelector currentWindow={selectedWindow} />
            </div>
          </div>
        </div>
      </header>

      <div className="space-y-8 px-4 py-10 sm:px-10 sm:py-14">
        {planContext.planPurchaseRequired ? (
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  iconTile,
                  "size-8 shrink-0 rounded-lg bg-orange-400 text-neutral-900",
                )}
              >
                <AlertCircle className="size-4" strokeWidth={2.5} />
              </span>
              <div>
                <p className="text-sm font-medium text-neutral-900">
                  Your account is in read-only mode
                </p>
                <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                  Claim a Lifetime Deal to unlock unlimited search depth and AI
                  teardowns.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/billing"
              className={cn(primaryBtn, "shrink-0 px-4 py-2 text-sm")}
            >
              Claim LTD Deal
            </Link>
          </div>
        ) : null}

        {/* Modular Drag-and-Drop Reorderable Dashboard Grid */}
        <DashboardGrid
          initialCardOrder={initialCardOrder}
          metricsSlot={
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="Monthly Credits"
                value={searchesRemainingLabel}
                icon={<Search className="size-4" strokeWidth={2.5} />}
                tint="orange"
                progress={searchesProgress}
                subtext={searchesSubtext}
              />
              <MetricCard
                title="Reports Saved"
                value={reportsSaved.toString()}
                icon={<BarChart3 className="size-4" strokeWidth={2.5} />}
                tint="blue"
                trendSub="Total investigations"
              />
              <MetricCard
                title="Pain Points Found"
                value={painPointsFound.toString()}
                icon={<AlertCircle className="size-4" strokeWidth={2.5} />}
                tint="green"
                trendSub="Across all reports"
              />
              <MetricCard
                title="Market Score"
                value={marketScore.toString()}
                icon={<Zap className="size-4" strokeWidth={2.5} />}
                tint="purple"
                badge={marketBadge}
                isHighlight
              />
            </div>
          }
          quickActionsSlot={
            <DashboardQuickActions
              latestReportId={latestReport?.id}
              latestReportKeyword={latestReport?.keyword}
              topOpportunityReportId={topOpportunity?.reportId}
              topOpportunityTitle={topOpportunity?.title}
            />
          }
          searchHeroSlot={<DashboardSearchHero trendingTags={trendingTags} />}
          topOpportunitiesSlot={
            <DashboardTopOpportunities opportunities={topOpportunities} />
          }
          marketRadarSlot={<DashboardMarketRadar points={marketRadarPoints} />}
          heatmapSlot={<DashboardActivityHeatmap data={activityHeatmapData} />}
          clusterGrowthSlot={
            <DashboardClusterGrowth data={clusterGrowthData} />
          }
          communityMapSlot={
            <LazyCommunityMapPanel
              nodes={communityMapNodes}
              selectedWindowLabel={selectedWindowLabel}
            />
          }
          recentReportsSlot={
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              {/* Recent Reports Table */}
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs xl:col-span-2">
                {reports.length === 0 ? (
                  <EmptyState
                    title="Start Your First Investigation"
                    description="Uncover high-intent pain points and signal profitable SaaS opportunities in minutes by mining Reddit's richest conversations."
                    actionLabel="Launch New Investigation"
                    actionHref="/dashboard/search"
                    icon="dashboard"
                    variant="hero"
                    className="border-none bg-transparent shadow-none"
                  />
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            iconTile,
                            "size-8 rounded-lg bg-blue-400 text-blue-900",
                          )}
                        >
                          <BarChart3 className="size-4" strokeWidth={2.5} />
                        </div>
                        <h4 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
                          Recent Investigations
                        </h4>
                      </div>
                      <Link
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
                        href="/dashboard/reports"
                      >
                        View All Dossiers →
                      </Link>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[560px] table-fixed border-collapse text-left">
                        <thead>
                          <tr className="border-b border-neutral-200 bg-neutral-50">
                            <th className="px-5 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase sm:px-6">
                              Investigation
                            </th>
                            <th className="px-5 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase sm:px-6">
                              Top Friction Point
                            </th>
                            <th className="px-5 py-3 text-center font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase sm:px-6">
                              Score
                            </th>
                            <th className="px-5 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase sm:px-6">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {reports.slice(0, 4).map((report) => {
                            const reportScore = toOpportunityScore(
                              report.painPoints,
                              scoringWeights,
                            );
                            const latestRunStatus = normalizeRunStatus(
                              report.scraperRuns?.[0]?.status,
                            );
                            const statusLabel =
                              latestRunStatus === "completed"
                                ? "Ready"
                                : latestRunStatus === "failed" ||
                                    latestRunStatus === "canceled"
                                  ? "Failed"
                                  : "Live";

                            return (
                              <ReportRow
                                key={report.id}
                                id={report.id}
                                keyword={
                                  report.keywords?.[0] ||
                                  "Unknown Investigation"
                                }
                                date={new Date(
                                  report.createdAt,
                                ).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                                painPoint={
                                  report.painPoints[0]?.title ||
                                  "No pain points extracted yet"
                                }
                                score={reportScore}
                                status={statusLabel}
                                explanation={
                                  report.painPoints[0]?.scoreExplanation
                                }
                              />
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              {/* Insight Panel */}
              <div className="flex h-full flex-col gap-4">
                <DashboardMarketPulse
                  trendingInsight={trendingInsight}
                  trendingReportId={trendingReport?.id}
                  urgentPainPoint={urgentPainPoint}
                  urgentPainPointReportId={urgentPainPointReport?.id}
                  urgentPainPointMentions={urgentPainPointMentions}
                />
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
}
