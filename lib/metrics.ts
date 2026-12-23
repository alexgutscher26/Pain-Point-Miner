export type MetricLabels = Record<string, string | number>;
export type MetricType = "counter" | "gauge";

export type PrometheusSample = {
  labels?: MetricLabels;
  value: number;
};

export type PrometheusMetric = {
  name: string;
  type: MetricType;
  help: string;
  samples: PrometheusSample[];
};

type CounterEntry = {
  name: string;
  labels: MetricLabels;
  value: number;
};

export const REDDIT_OUTCOMES = [
  "ok",
  "rate_limited",
  "forbidden",
  "client_error",
  "server_error",
] as const;

export type RedditOutcome = (typeof REDDIT_OUTCOMES)[number];

const counterEntries = new Map<string, CounterEntry>();
const histogramSamples = new Map<string, number[]>();
const MAX_HISTOGRAM_SAMPLES = 2000;

function labelKey(labels: MetricLabels): string {
  return Object.keys(labels)
    .sort()
    .map((key) => `${key}=${String(labels[key])}`)
    .join(",");
}

export function incrementCounter(
  name: string,
  labels: MetricLabels = {},
  amount = 1,
): void {
  if (!Number.isFinite(amount) || amount < 0) return;
  const key = `${name}|${labelKey(labels)}`;
  const existing = counterEntries.get(key);
  if (existing) {
    existing.value += amount;
    return;
  }
  counterEntries.set(key, { name, labels: { ...labels }, value: amount });
}

export function getCounter(name: string, labels: MetricLabels = {}): number {
  return counterEntries.get(`${name}|${labelKey(labels)}`)?.value ?? 0;
}

export function getCountersNamed(name: string): CounterEntry[] {
  return Array.from(counterEntries.values())
    .filter((entry) => entry.name === name)
    .sort((a, b) => labelKey(a.labels).localeCompare(labelKey(b.labels)));
}

export function observeHistogram(name: string, valueMs: number): void {
  if (!Number.isFinite(valueMs) || valueMs < 0) return;
  const samples = histogramSamples.get(name) ?? [];
  samples.push(valueMs);
  if (samples.length > MAX_HISTOGRAM_SAMPLES) {
    samples.splice(0, samples.length - MAX_HISTOGRAM_SAMPLES);
  }
  histogramSamples.set(name, samples);
}

export function percentile(values: number[], q: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = q * (sorted.length - 1);
  const lower = Math.floor(rank);
  const upper = Math.ceil(rank);
  const low = sorted[lower] ?? 0;
  const high = sorted[upper] ?? low;
  return low + (high - low) * (rank - lower);
}

export function getHistogramQuantiles(name: string): {
  p50: number;
  p95: number;
  p99: number;
  count: number;
} {
  const samples = histogramSamples.get(name) ?? [];
  return {
    p50: percentile(samples, 0.5),
    p95: percentile(samples, 0.95),
    p99: percentile(samples, 0.99),
    count: samples.length,
  };
}

export function recordRedditResponse(status: number): void {
  let outcome: RedditOutcome = "ok";
  if (status === 429) outcome = "rate_limited";
  else if (status === 403) outcome = "forbidden";
  else if (status >= 500) outcome = "server_error";
  else if (status >= 400) outcome = "client_error";
  incrementCounter("pain_point_miner_reddit_responses_total", { outcome });
}

export function resetMetrics(): void {
  counterEntries.clear();
  histogramSamples.clear();
}

function escapeLabelValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/"/g, '\\"');
}

export function formatLabels(labels: MetricLabels): string {
  const entries = Object.keys(labels)
    .sort()
    .map((key) => `${key}="${escapeLabelValue(String(labels[key]))}"`);
  return entries.length > 0 ? `{${entries.join(",")}}` : "";
}

function formatValue(value: number): string {
  if (!Number.isFinite(value)) return "NaN";
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toFixed(6)));
}

/** Render metric families in the Prometheus text exposition format. */
export function renderPrometheus(families: PrometheusMetric[]): string {
  const lines: string[] = [];
  for (const family of families) {
    lines.push(`# HELP ${family.name} ${family.help}`);
    lines.push(`# TYPE ${family.name} ${family.type}`);
    for (const sample of family.samples) {
      const labels = sample.labels ? formatLabels(sample.labels) : "";
      lines.push(`${family.name}${labels} ${formatValue(sample.value)}`);
    }
  }
  return `${lines.join("\n")}\n`;
}
