import { and, desc, gte, isNotNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { redditRateLimitLog } from "@/lib/db/schema";

const HOUR_MS = 60 * 60 * 1000;

export type RedditThrottleBucket = {
  /** ISO hour bucket, e.g. 2026-12-23T10:00:00Z. */
  hourStart: string;
  /** Short UTC label for chart axes, e.g. 10:00. */
  label: string;
  total: number;
  rateLimited: number;
  forbidden: number;
};

export type RedditThrottleSubreddit = {
  subreddit: string;
  total: number;
  rateLimited: number;
  forbidden: number;
};

export type RedditThrottleRecentEvent = {
  id: string;
  subreddit: string | null;
  statusCode: number;
  retryAfter: number | null;
  url: string;
  error: string | null;
  createdAt: string;
};

export type RedditThrottleStats = {
  windowHours: number;
  buckets: RedditThrottleBucket[];
  totals: {
    total: number;
    rateLimited: number;
    forbidden: number;
  };
  topSubreddits: RedditThrottleSubreddit[];
  recent: RedditThrottleRecentEvent[];
};

function toIsoString(value: Date | string): string {
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

/**
 * Hourly Reddit 429/403 throttle stats for the admin dashboard. Only
 * responses that were written to `reddit_rate_limit_log` are counted.
 */
export async function getRedditThrottleStats(
  hours = 24,
  now: Date = new Date(),
): Promise<RedditThrottleStats> {
  const bucketCount = Math.max(1, Math.min(168, Math.floor(hours)));
  const currentHourMs = Math.floor(now.getTime() / HOUR_MS) * HOUR_MS;
  const startMs = currentHourMs - (bucketCount - 1) * HOUR_MS;
  const since = new Date(startMs);

  const buckets: RedditThrottleBucket[] = [];
  const bucketByHour = new Map<string, RedditThrottleBucket>();
  for (let index = 0; index < bucketCount; index++) {
    const hourMs = startMs + index * HOUR_MS;
    const hourStart = `${new Date(hourMs).toISOString().slice(0, 19)}Z`;
    const bucket: RedditThrottleBucket = {
      hourStart,
      label: `${hourStart.slice(11, 16)} UTC`,
      total: 0,
      rateLimited: 0,
      forbidden: 0,
    };
    buckets.push(bucket);
    bucketByHour.set(hourStart, bucket);
  }

  const hourExpr = sql<string>`to_char(date_trunc('hour', ${redditRateLimitLog.createdAt}), 'YYYY-MM-DD"T"HH24:00:00"Z"')`;

  const [hourRows, subredditRows, recentRows] = await Promise.all([
    db
      .select({
        hour: hourExpr,
        statusCode: redditRateLimitLog.statusCode,
        count: sql<number>`count(*)::int`,
      })
      .from(redditRateLimitLog)
      .where(gte(redditRateLimitLog.createdAt, since))
      .groupBy(hourExpr, redditRateLimitLog.statusCode),
    db
      .select({
        subreddit: redditRateLimitLog.subreddit,
        total: sql<number>`count(*)::int`,
        rateLimited: sql<number>`count(*) filter (where ${redditRateLimitLog.statusCode} = 429)::int`,
        forbidden: sql<number>`count(*) filter (where ${redditRateLimitLog.statusCode} = 403)::int`,
      })
      .from(redditRateLimitLog)
      .where(
        and(
          gte(redditRateLimitLog.createdAt, since),
          isNotNull(redditRateLimitLog.subreddit),
        ),
      )
      .groupBy(redditRateLimitLog.subreddit)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
    db
      .select({
        id: redditRateLimitLog.id,
        subreddit: redditRateLimitLog.subreddit,
        statusCode: redditRateLimitLog.statusCode,
        retryAfter: redditRateLimitLog.retryAfter,
        url: redditRateLimitLog.url,
        error: redditRateLimitLog.error,
        createdAt: redditRateLimitLog.createdAt,
      })
      .from(redditRateLimitLog)
      .where(gte(redditRateLimitLog.createdAt, since))
      .orderBy(desc(redditRateLimitLog.createdAt))
      .limit(8),
  ]);

  for (const row of hourRows) {
    const bucket = bucketByHour.get(String(row.hour));
    if (!bucket) continue;
    const count = Number(row.count) || 0;
    bucket.total += count;
    if (Number(row.statusCode) === 429) bucket.rateLimited += count;
    if (Number(row.statusCode) === 403) bucket.forbidden += count;
  }

  const totals = buckets.reduce(
    (acc, bucket) => ({
      total: acc.total + bucket.total,
      rateLimited: acc.rateLimited + bucket.rateLimited,
      forbidden: acc.forbidden + bucket.forbidden,
    }),
    { total: 0, rateLimited: 0, forbidden: 0 },
  );

  return {
    windowHours: bucketCount,
    buckets,
    totals,
    topSubreddits: subredditRows
      .filter((row): row is typeof row & { subreddit: string } =>
        Boolean(row.subreddit),
      )
      .map((row) => ({
        subreddit: row.subreddit,
        total: Number(row.total) || 0,
        rateLimited: Number(row.rateLimited) || 0,
        forbidden: Number(row.forbidden) || 0,
      })),
    recent: recentRows.map((row) => ({
      id: row.id,
      subreddit: row.subreddit,
      statusCode: row.statusCode,
      retryAfter: row.retryAfter,
      url: row.url,
      error: row.error,
      createdAt: toIsoString(row.createdAt),
    })),
  };
}
