import { getServerSession } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { painPoint, painPointFeedback } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import {
  Activity,
  BarChart3,
  Bell,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";
import { getRedditThrottleStats } from "@/lib/reddit-throttle";
import { RedditThrottleChart } from "@/components/admin/reddit-throttle-chart";
import { getRecentOpsAlerts, getRollingErrorRate } from "@/lib/ops-alerts";
import { AI_MODEL_LABELS, AI_MODELS, type AiModelId } from "@/lib/ai";
import { PromptPlayground } from "@/components/admin/prompt-playground";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getServerSession(await headers());

  if (!session || (session.user as { role?: string }).role !== "admin") {
    redirect("/dashboard");
  }

  // Aggregate feedback stats and operational health in parallel
  const [stats, throttleStats, rollingErrorRate, recentAlerts] =
    await Promise.all([
      db
        .select({
          painPointId: painPointFeedback.painPointId,
          title: painPoint.title,
          upvotes: sql<number>`count(case when ${painPointFeedback.vote} = 1 then 1 end)::int`,
          downvotes: sql<number>`count(case when ${painPointFeedback.vote} = -1 then 1 end)::int`,
          total: sql<number>`count(*)::int`,
          accuracy: sql<number>`(count(case when ${painPointFeedback.vote} = 1 then 1 end) * 100.0 / count(*))::float`,
        })
        .from(painPointFeedback)
        .innerJoin(painPoint, eq(painPointFeedback.painPointId, painPoint.id))
        .groupBy(painPointFeedback.painPointId, painPoint.id)
        .orderBy(desc(sql`count(*)`))
        .limit(50),
      getRedditThrottleStats(24),
      getRollingErrorRate(),
      getRecentOpsAlerts(5),
    ]);

  const flagged = stats.filter((s) => s.accuracy < 30 && s.total >= 3);
  const overallAccuracy =
    stats.length > 0
      ? stats.reduce((acc, s) => acc + s.accuracy, 0) / stats.length
      : 100;

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Page Header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <ShieldCheck className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              System Oversight &amp; Feedback Accuracy
            </span>
          </div>

          <h1 className="font-display mt-3 max-w-3xl text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
            Admin Control
          </h1>
          <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
            Review crowd feedback accuracy and flag low-confidence pain points
            for closer inspection.
          </p>
        </div>
      </header>

      <div className="px-4 py-10 sm:px-10 sm:py-14">
        <PromptPlayground
          models={Object.values(AI_MODELS).map((id) => ({
            id,
            label: AI_MODEL_LABELS[id as AiModelId] ?? id,
          }))}
        />

        {/* Accuracy overview */}
        <section
          aria-label="Accuracy overview"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Global accuracy
              </span>
              <span
                className={cn(
                  iconTile,
                  "size-8 rounded-lg bg-green-400 text-green-900",
                )}
              >
                <ShieldCheck className="size-4" strokeWidth={2.5} />
              </span>
            </div>
            <p className="mt-4 font-mono text-[32px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
              {overallAccuracy.toFixed(1)}%
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              Average upvote ratio across rated pain points
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Flagged items
              </span>
              <span
                className={cn(
                  iconTile,
                  "size-8 rounded-lg bg-orange-400 text-neutral-900",
                )}
              >
                <AlertTriangle className="size-4" strokeWidth={2.5} />
              </span>
            </div>
            <p className="mt-4 font-mono text-[32px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
              {flagged.length}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              Accuracy below 30% with 3 or more votes
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Pain points tracked
              </span>
              <span
                className={cn(
                  iconTile,
                  "size-8 rounded-lg bg-blue-400 text-blue-900",
                )}
              >
                <BarChart3 className="size-4" strokeWidth={2.5} />
              </span>
            </div>
            <p className="mt-4 font-mono text-[32px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
              {stats.length}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              Items with crowd feedback on record
            </p>
          </div>
        </section>

        {/* Operational health: rolling error rate and Reddit throttling */}
        <section
          aria-label="Operational health"
          className="mt-12 border-t border-neutral-200 pt-8 sm:pt-10"
        >
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <Activity className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Operational health
            </span>
          </div>
          <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
            Traffic &amp; Error Rates
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-500">
            Rolling mining error rate and logged Reddit throttle responses.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Rolling error rate
                </span>
                <span
                  className={cn(
                    iconTile,
                    "size-8 rounded-lg bg-orange-400 text-neutral-900",
                  )}
                >
                  <Activity className="size-4" strokeWidth={2.5} />
                </span>
              </div>
              <p className="mt-4 font-mono text-[32px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
                {(rollingErrorRate.errorRate * 100).toFixed(2)}%
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-md px-2 py-1 font-mono text-[11px] font-medium",
                    rollingErrorRate.breached
                      ? "bg-orange-50 text-[#b33c00]"
                      : "bg-[#e8f5ec] text-[#1c6e30]",
                  )}
                >
                  {rollingErrorRate.breached
                    ? "Above threshold"
                    : "Within threshold"}
                </span>
                <span className="font-mono text-[11px] text-neutral-500">
                  limit {(rollingErrorRate.threshold * 100).toFixed(0)}%
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                Failed mining runs in the last {rollingErrorRate.windowMinutes}{" "}
                minutes ({rollingErrorRate.failedOperations} /
                {rollingErrorRate.totalOperations} runs)
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Reddit 429 responses
                </span>
                <span
                  className={cn(
                    iconTile,
                    "size-8 rounded-lg bg-orange-400 text-neutral-900",
                  )}
                >
                  <AlertTriangle className="size-4" strokeWidth={2.5} />
                </span>
              </div>
              <p className="mt-4 font-mono text-[32px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
                {throttleStats.totals.rateLimited}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                Rate-limited Reddit calls logged in the last{" "}
                {throttleStats.windowHours} hours
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Reddit 403 blocks
                </span>
                <span
                  className={cn(
                    iconTile,
                    "size-8 rounded-lg bg-blue-400 text-blue-900",
                  )}
                >
                  <ShieldCheck className="size-4" strokeWidth={2.5} />
                </span>
              </div>
              <p className="mt-4 font-mono text-[32px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
                {throttleStats.totals.forbidden}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                Blocked Reddit calls logged in the last{" "}
                {throttleStats.windowHours} hours
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <RedditThrottleChart stats={throttleStats} />
            </div>

            <div className="min-w-0 space-y-6">
              <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                <h3 className="font-display text-lg leading-snug font-medium text-neutral-900">
                  Top throttled subreddits
                </h3>
                {throttleStats.topSubreddits.length === 0 ? (
                  <p className="mt-3 text-sm text-neutral-500">
                    No rate-limit responses logged in this window.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-neutral-200 border-t border-neutral-200">
                    {throttleStats.topSubreddits.map((sub) => (
                      <div
                        key={sub.subreddit}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <span className="truncate text-sm font-medium text-neutral-800">
                          r/{sub.subreddit}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-neutral-500">
                          {sub.rateLimited} × 429 · {sub.forbidden} × 403
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      iconTile,
                      "size-8 rounded-lg bg-orange-400 text-neutral-900",
                    )}
                  >
                    <Bell className="size-4" strokeWidth={2.5} />
                  </span>
                  <h3 className="font-display text-lg leading-snug font-medium text-neutral-900">
                    Recent ops alerts
                  </h3>
                </div>
                {recentAlerts.length === 0 ? (
                  <p className="mt-3 text-sm text-neutral-500">
                    No error-rate alerts have fired yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-neutral-200 border-t border-neutral-200">
                    {recentAlerts.map((alert) => (
                      <div key={alert.id} className="space-y-1.5 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-[11px] text-neutral-500">
                            {new Date(alert.createdAt)
                              .toISOString()
                              .slice(0, 16)
                              .replace("T", " ")}{" "}
                            UTC
                          </span>
                          <span className="rounded-md bg-orange-50 px-2 py-1 font-mono text-[11px] font-medium text-[#b33c00]">
                            {(alert.observedRate * 100).toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-neutral-600">
                          {alert.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="mt-10 grid grid-cols-1 items-start gap-10 border-t border-neutral-200 pt-8 sm:pt-10 xl:grid-cols-3 xl:gap-12">
          {/* Left Column: Flagged Items */}
          <section className="min-w-0 xl:col-span-2">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
                <AlertTriangle className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Crowd confidence
              </span>
            </div>
            <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              Requires Review
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-500">
              Pain points with low crowd confidence.
            </p>

            {flagged.length === 0 ? (
              <div className="mt-6 rounded-xl border border-neutral-200 bg-white px-6 py-12 text-center shadow-xs">
                <p className="text-sm text-neutral-500">
                  No pain points currently flagged for review
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {flagged.map((item) => (
                  <div
                    key={item.painPointId}
                    className="flex items-start justify-between gap-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm leading-snug font-medium text-neutral-900">
                        {item.title}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-neutral-500">
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="size-3 text-[#1c6b30]" />
                          {item.upvotes}
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsDown className="size-3 text-[#c2410c]" />
                          {item.downvotes}
                        </span>
                        <span>{item.total} votes</span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-xl leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
                        {item.accuracy.toFixed(0)}%
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                        Accuracy
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Right Column: General Stats */}
          <section className="min-w-0 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                <BarChart3 className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Latest votes
              </span>
            </div>
            <h2 className="font-display mt-3 text-xl leading-snug font-medium text-neutral-900">
              Recent Feedback
            </h2>

            <div className="mt-4 divide-y divide-neutral-200 border-t border-neutral-200">
              {stats.slice(0, 10).map((s) => (
                <div key={s.painPointId} className="space-y-2 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="max-w-[150px] truncate text-sm font-medium text-neutral-800">
                      {s.title}
                    </p>
                    <span
                      className={cn(
                        "rounded-md px-2 py-1 font-mono text-[11px] font-medium",
                        s.accuracy > 70
                          ? "bg-[#e8f5ec] text-[#1c6e30]"
                          : "bg-orange-50 text-[#b33c00]",
                      )}
                    >
                      {s.accuracy.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-neutral-200 ring-inset">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        s.accuracy > 70 ? "bg-[#1c6b30]" : "bg-[#c2410c]",
                      )}
                      style={{ width: `${s.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
