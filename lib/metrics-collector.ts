import { and, gte, isNotNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  extractionFailures,
  redditRateLimitLog,
  scraperRun,
} from "@/lib/db/schema";
import { logger } from "@/lib/logger";
import {
  getCounter,
  getCountersNamed,
  getHistogramQuantiles,
  REDDIT_OUTCOMES,
  renderPrometheus,
  type PrometheusMetric,
  type PrometheusSample,
} from "@/lib/metrics";

function isFailedStatus(status: string): boolean {
  return /^(failed|error|timeout)$/i.test(status);
}

function summarizeRuns(rows: Array<{ status: string; count: number }>): {
  total: number;
  failed: number;
} {
  let total = 0;
  let failed = 0;
  for (const row of rows) {
    const count = Number(row.count) || 0;
    total += count;
    if (isFailedStatus(row.status)) failed += count;
  }
  return { total, failed };
}

type ScanCounts = Array<{ status: string; count: number }>;

type DurationStats = {
  count: number;
  p50: number | null;
  p95: number | null;
  p99: number | null;
};

/**
 * Collect operational metrics from Postgres plus the in-process registry and
 * return the Prometheus text payload.
 */
export async function buildPrometheusMetrics(
  now = new Date(),
): Promise<string> {
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);

  let dbUp = 1;
  let allScans: ScanCounts = [];
  let dayScans: ScanCounts = [];
  let recentScans: ScanCounts = [];
  let durationStats: DurationStats = {
    count: 0,
    p50: null,
    p95: null,
    p99: null,
  };
  let extractionFailureStats = { total: 0, last24h: 0 };
  let redditStatusRows: Array<{ statusCode: number; count: number }> = [];

  const countRows = () => sql<number>`count(*)::int`;
  const durationExpression = sql`extract(epoch from (${scraperRun.finishedAt} - ${scraperRun.startedAt})) * 1000`;

  const safeQuery = async <T>(
    metricQuery: string,
    query: PromiseLike<T>,
    fallback: T,
  ): Promise<T> => {
    try {
      return await query;
    } catch (error) {
      dbUp = 0;
      logger.error(
        {
          event: "metrics.db_query_failed",
          metricQuery,
          error: error instanceof Error ? error.message : String(error),
        },
        "Metrics database query failed",
      );
      return fallback;
    }
  };

  const [
    allByStatus,
    dayByStatus,
    tenMinByStatus,
    durationRows,
    failureTotalRows,
    failureDayRows,
    redditRows,
  ] = await Promise.all([
    safeQuery(
      "scans_all",
      db
        .select({ status: scraperRun.status, count: countRows() })
        .from(scraperRun)
        .groupBy(scraperRun.status),
      [] as ScanCounts,
    ),
    safeQuery(
      "scans_24h",
      db
        .select({ status: scraperRun.status, count: countRows() })
        .from(scraperRun)
        .where(gte(scraperRun.startedAt, dayAgo))
        .groupBy(scraperRun.status),
      [] as ScanCounts,
    ),
    safeQuery(
      "scans_10m",
      db
        .select({ status: scraperRun.status, count: countRows() })
        .from(scraperRun)
        .where(gte(scraperRun.startedAt, tenMinutesAgo))
        .groupBy(scraperRun.status),
      [] as ScanCounts,
    ),
    safeQuery(
      "scan_duration",
      db
        .select({
          count: countRows(),
          p50: sql<
            number | null
          >`percentile_cont(0.5) within group (order by ${durationExpression})`,
          p95: sql<
            number | null
          >`percentile_cont(0.95) within group (order by ${durationExpression})`,
          p99: sql<
            number | null
          >`percentile_cont(0.99) within group (order by ${durationExpression})`,
        })
        .from(scraperRun)
        .where(
          and(
            gte(scraperRun.startedAt, dayAgo),
            isNotNull(scraperRun.finishedAt),
          ),
        ),
      [] as Array<{
        count: number;
        p50: number | null;
        p95: number | null;
        p99: number | null;
      }>,
    ),
    safeQuery(
      "extraction_failures_total",
      db.select({ count: countRows() }).from(extractionFailures),
      [] as Array<{ count: number }>,
    ),
    safeQuery(
      "extraction_failures_24h",
      db
        .select({ count: countRows() })
        .from(extractionFailures)
        .where(gte(extractionFailures.createdAt, dayAgo)),
      [] as Array<{ count: number }>,
    ),
    safeQuery(
      "reddit_rate_limits_24h",
      db
        .select({
          statusCode: redditRateLimitLog.statusCode,
          count: countRows(),
        })
        .from(redditRateLimitLog)
        .where(gte(redditRateLimitLog.createdAt, dayAgo))
        .groupBy(redditRateLimitLog.statusCode),
      [] as Array<{ statusCode: number; count: number }>,
    ),
  ]);

  allScans = allByStatus.map((row) => ({
    status: row.status,
    count: Number(row.count) || 0,
  }));
  dayScans = dayByStatus.map((row) => ({
    status: row.status,
    count: Number(row.count) || 0,
  }));
  recentScans = tenMinByStatus.map((row) => ({
    status: row.status,
    count: Number(row.count) || 0,
  }));

  const firstDuration = durationRows[0];
  if (firstDuration && Number(firstDuration.count) > 0) {
    durationStats = {
      count: Number(firstDuration.count) || 0,
      p50: firstDuration.p50 != null ? Number(firstDuration.p50) : null,
      p95: firstDuration.p95 != null ? Number(firstDuration.p95) : null,
      p99: firstDuration.p99 != null ? Number(firstDuration.p99) : null,
    };
  }

  extractionFailureStats = {
    total: Number(failureTotalRows[0]?.count ?? 0) || 0,
    last24h: Number(failureDayRows[0]?.count ?? 0) || 0,
  };

  redditStatusRows = redditRows.map((row) => ({
    statusCode: Number(row.statusCode),
    count: Number(row.count) || 0,
  }));

  const daySummary = summarizeRuns(dayScans);
  const recentSummary = summarizeRuns(recentScans);
  const dayErrorRate =
    daySummary.total > 0 ? daySummary.failed / daySummary.total : 0;
  const recentErrorRate =
    recentSummary.total > 0 ? recentSummary.failed / recentSummary.total : 0;

  const extractionSuccess = getCounter(
    "pain_point_miner_extraction_attempts_total",
    { result: "success" },
  );
  const extractionFailure = getCounter(
    "pain_point_miner_extraction_attempts_total",
    { result: "failure" },
  );
  const extractionTotal = extractionSuccess + extractionFailure;
  const extractionErrorRate =
    extractionTotal > 0 ? extractionFailure / extractionTotal : 0;
  const extractionQuantiles = getHistogramQuantiles(
    "pain_point_miner_extraction_duration_ms",
  );

  const redditSamples: PrometheusSample[] = REDDIT_OUTCOMES.map((outcome) => ({
    labels: { outcome },
    value: getCounter("pain_point_miner_reddit_responses_total", { outcome }),
  }));
  const redditTotal = redditSamples.reduce((acc, s) => acc + s.value, 0);
  const redditErrors = redditSamples
    .filter((s) => s.labels?.outcome !== "ok")
    .reduce((acc, s) => acc + s.value, 0);
  const redditErrorRate = redditTotal > 0 ? redditErrors / redditTotal : 0;

  const reddit429 = redditStatusRows
    .filter((row) => row.statusCode === 429)
    .reduce((acc, row) => acc + row.count, 0);
  const reddit403 = redditStatusRows
    .filter((row) => row.statusCode === 403)
    .reduce((acc, row) => acc + row.count, 0);

  const errorCounterSamples: PrometheusSample[] = getCountersNamed(
    "pain_point_miner_errors_total",
  ).map((entry) => ({ labels: entry.labels, value: entry.value }));

  const scanDurationSamples: PrometheusSample[] = [];
  if (durationStats.count > 0) {
    if (durationStats.p50 != null) {
      scanDurationSamples.push({
        labels: { quantile: "0.5" },
        value: durationStats.p50,
      });
    }
    if (durationStats.p95 != null) {
      scanDurationSamples.push({
        labels: { quantile: "0.95" },
        value: durationStats.p95,
      });
    }
    if (durationStats.p99 != null) {
      scanDurationSamples.push({
        labels: { quantile: "0.99" },
        value: durationStats.p99,
      });
    }
  }

  const extractionDurationSamples: PrometheusSample[] = [];
  if (extractionQuantiles.count > 0) {
    extractionDurationSamples.push(
      { labels: { quantile: "0.5" }, value: extractionQuantiles.p50 },
      { labels: { quantile: "0.95" }, value: extractionQuantiles.p95 },
      { labels: { quantile: "0.99" }, value: extractionQuantiles.p99 },
    );
  }

  const families: PrometheusMetric[] = [
    {
      name: "pain_point_miner_scans_total",
      type: "counter",
      help: "Total mining scans recorded, grouped by status.",
      samples: allScans.map((row) => ({
        labels: { status: row.status },
        value: row.count,
      })),
    },
    {
      name: "pain_point_miner_scans_24h",
      type: "gauge",
      help: "Mining scans started in the last 24 hours, grouped by status.",
      samples: dayScans.map((row) => ({
        labels: { status: row.status },
        value: row.count,
      })),
    },
    {
      name: "pain_point_miner_scan_error_rate",
      type: "gauge",
      help: "Share of started mining scans with a failed status.",
      samples: [
        { labels: { window: "24h" }, value: dayErrorRate },
        { labels: { window: "10m" }, value: recentErrorRate },
      ],
    },
    {
      name: "pain_point_miner_scan_duration_ms",
      type: "gauge",
      help: "Mining scan duration percentiles in milliseconds (finished runs, last 24 hours).",
      samples: scanDurationSamples,
    },
    {
      name: "pain_point_miner_extraction_attempts_total",
      type: "counter",
      help: "AI extraction attempts grouped by result.",
      samples: [
        { labels: { result: "success" }, value: extractionSuccess },
        { labels: { result: "failure" }, value: extractionFailure },
      ],
    },
    {
      name: "pain_point_miner_extraction_error_rate",
      type: "gauge",
      help: "Share of AI extraction attempts that failed in this process.",
      samples: [{ value: extractionErrorRate }],
    },
    {
      name: "pain_point_miner_extraction_duration_ms",
      type: "gauge",
      help: "AI extraction attempt duration percentiles in milliseconds (process lifetime).",
      samples: extractionDurationSamples,
    },
    {
      name: "pain_point_miner_extraction_failures_total",
      type: "counter",
      help: "AI extraction failures stored in the dead-letter table.",
      samples: [{ value: extractionFailureStats.total }],
    },
    {
      name: "pain_point_miner_extraction_failures_24h",
      type: "gauge",
      help: "AI extraction failures dead-lettered in the last 24 hours.",
      samples: [{ value: extractionFailureStats.last24h }],
    },
    {
      name: "pain_point_miner_reddit_responses_total",
      type: "counter",
      help: "Reddit API responses observed in this process, grouped by outcome.",
      samples: redditSamples,
    },
    {
      name: "pain_point_miner_reddit_error_rate",
      type: "gauge",
      help: "Share of observed Reddit API responses that were not successful.",
      samples: [{ value: redditErrorRate }],
    },
    {
      name: "pain_point_miner_reddit_rate_limit_events_24h",
      type: "gauge",
      help: "Reddit rate-limit log rows in the last 24 hours, grouped by HTTP status.",
      samples: [
        { labels: { status: "429" }, value: reddit429 },
        { labels: { status: "403" }, value: reddit403 },
      ],
    },
    {
      name: "pain_point_miner_errors_total",
      type: "counter",
      help: "Captured exceptions grouped by source scope.",
      samples: errorCounterSamples,
    },
    {
      name: "pain_point_miner_db_metrics_up",
      type: "gauge",
      help: "Whether database-backed metrics were collected successfully (1 = up, 0 = down).",
      samples: [{ value: dbUp }],
    },
  ];

  return renderPrometheus(families);
}
