import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { dbResults } = vi.hoisted(() => ({ dbResults: [] as unknown[][] }));

vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn(() => {
      const value = dbResults.shift() ?? [];
      const chain: Record<string, unknown> = {};
      chain.from = () => chain;
      chain.where = () => chain;
      chain.groupBy = () => chain;
      chain.then = (
        resolve: (result: unknown) => unknown,
        reject: (reason: unknown) => unknown,
      ) => Promise.resolve(value).then(resolve, reject);
      return chain;
    }),
  },
}));

import { buildPrometheusMetrics } from "@/lib/metrics-collector";
import {
  getHistogramQuantiles,
  incrementCounter,
  observeHistogram,
  percentile,
  recordRedditResponse,
  renderPrometheus,
  resetMetrics,
} from "@/lib/metrics";

describe("metrics registry and formatting", () => {
  beforeEach(() => {
    dbResults.length = 0;
    resetMetrics();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("computes percentiles from latency samples", () => {
    expect(percentile([10, 20, 30, 40, 50], 0.5)).toBe(30);
    expect(percentile([10, 20, 30, 40, 50], 0.95)).toBeCloseTo(48);
    expect(percentile([], 0.5)).toBe(0);

    observeHistogram("demo_hist", 100);
    observeHistogram("demo_hist", 200);
    observeHistogram("demo_hist", 300);
    const quantiles = getHistogramQuantiles("demo_hist");
    expect(quantiles.count).toBe(3);
    expect(quantiles.p50).toBe(200);
    expect(quantiles.p99).toBeCloseTo(298);
  });

  it("renders Prometheus text exposition families", () => {
    incrementCounter("demo_counter", { label: "a" }, 2);
    const text = renderPrometheus([
      {
        name: "demo_counter",
        type: "counter",
        help: "A demo counter.",
        samples: [{ labels: { label: "a" }, value: 2 }],
      },
      {
        name: "demo_gauge",
        type: "gauge",
        help: "A demo gauge.",
        samples: [{ value: 0.5 }],
      },
    ]);

    expect(text).toContain("# HELP demo_counter A demo counter.");
    expect(text).toContain("# TYPE demo_counter counter");
    expect(text).toContain('demo_counter{label="a"} 2');
    expect(text).toContain("# TYPE demo_gauge gauge");
    expect(text).toContain("demo_gauge 0.5");
  });

  it("collects scan counts, error rates, and latency quantiles", async () => {
    incrementCounter(
      "pain_point_miner_extraction_attempts_total",
      { result: "success" },
      9,
    );
    incrementCounter(
      "pain_point_miner_extraction_attempts_total",
      { result: "failure" },
      1,
    );
    recordRedditResponse(200);
    recordRedditResponse(429);
    observeHistogram("pain_point_miner_extraction_duration_ms", 250);

    dbResults.push(
      [
        { status: "completed", count: 10 },
        { status: "failed", count: 2 },
      ],
      [
        { status: "completed", count: 4 },
        { status: "failed", count: 1 },
      ],
      [{ status: "failed", count: 1 }],
      [{ count: 5, p50: 1200, p95: 4800, p99: 9000 }],
      [{ count: 3 }],
      [{ count: 1 }],
      [
        { statusCode: 429, count: 7 },
        { statusCode: 403, count: 2 },
      ],
    );

    const text = await buildPrometheusMetrics(new Date("2026-12-23T12:00:00Z"));

    expect(text).toContain(
      'pain_point_miner_scans_total{status="completed"} 10',
    );
    expect(text).toContain('pain_point_miner_scans_total{status="failed"} 2');
    expect(text).toContain(
      'pain_point_miner_scan_error_rate{window="24h"} 0.2',
    );
    expect(text).toContain('pain_point_miner_scan_error_rate{window="10m"} 1');
    expect(text).toContain(
      'pain_point_miner_scan_duration_ms{quantile="0.5"} 1200',
    );
    expect(text).toContain(
      'pain_point_miner_scan_duration_ms{quantile="0.99"} 9000',
    );
    expect(text).toContain("pain_point_miner_extraction_error_rate 0.1");
    expect(text).toContain(
      'pain_point_miner_extraction_duration_ms{quantile="0.5"} 250',
    );
    expect(text).toContain("pain_point_miner_extraction_failures_total 3");
    expect(text).toContain("pain_point_miner_extraction_failures_24h 1");
    expect(text).toContain(
      'pain_point_miner_reddit_responses_total{outcome="rate_limited"} 1',
    );
    expect(text).toContain("pain_point_miner_reddit_error_rate 0.5");
    expect(text).toContain(
      'pain_point_miner_reddit_rate_limit_events_24h{status="429"} 7',
    );
    expect(text).toContain(
      'pain_point_miner_reddit_rate_limit_events_24h{status="403"} 2',
    );
    expect(text).toContain("pain_point_miner_db_metrics_up 1");
  });

  it("serves Prometheus text and enforces METRICS_TOKEN when set", async () => {
    const { GET } = await import("@/app/api/metrics/route");

    const openRes = await GET(new Request("http://localhost/api/metrics"));
    expect(openRes.status).toBe(200);
    expect(openRes.headers.get("content-type")).toContain(
      "text/plain; version=0.0.4",
    );
    expect(await openRes.text()).toContain(
      "# TYPE pain_point_miner_scans_total counter",
    );

    vi.stubEnv("METRICS_TOKEN", "metrics-secret");
    const denied = await GET(new Request("http://localhost/api/metrics"));
    expect(denied.status).toBe(401);

    const allowed = await GET(
      new Request("http://localhost/api/metrics", {
        headers: { authorization: "Bearer metrics-secret" },
      }),
    );
    expect(allowed.status).toBe(200);
  });
});
