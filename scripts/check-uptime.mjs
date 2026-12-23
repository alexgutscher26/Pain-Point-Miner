#!/usr/bin/env node
/**
 * External uptime check for ThreddIQ.
 *
 * Usage:
 *   node scripts/check-uptime.mjs
 *   node scripts/check-uptime.mjs --url https://threddiq.com/api/health
 *   UPTIME_CHECK_URL=https://threddiq.com/api/health node scripts/check-uptime.mjs
 *
 * Exits 0 when /api/health returns HTTP 200 with status "healthy" and
 * checks.database.status === "healthy". Exits 1 on any other result.
 */

function resolveUrl() {
  const args = process.argv.slice(2);
  const flagIndex = args.findIndex((arg) => arg === "--url" || arg === "-u");
  if (flagIndex !== -1 && args[flagIndex + 1]) {
    return args[flagIndex + 1];
  }
  const flag = args.find((arg) => arg.startsWith("--url="));
  if (flag) return flag.slice("--url=".length);
  return process.env.UPTIME_CHECK_URL || "http://localhost:3000/api/health";
}

const TIMEOUT_MS = Number(process.env.UPTIME_CHECK_TIMEOUT_MS || "10000");
const target = resolveUrl();

function fail(message) {
  console.error(`[uptime] FAIL ${target} - ${message}`);
  process.exit(1);
}

async function main() {
  if (!/^https?:\/\//i.test(target)) {
    fail("URL must start with http:// or https://");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(target, {
      method: "GET",
      headers: {
        accept: "application/json",
        "user-agent": "ThreddIQ-UptimeCheck/1.0",
      },
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timeout);
    fail(
      error instanceof Error && error.name === "AbortError"
        ? `request timed out after ${TIMEOUT_MS}ms`
        : error instanceof Error
          ? error.message
          : "request failed",
    );
  }
  clearTimeout(timeout);

  let body;
  try {
    body = await response.json();
  } catch {
    fail(`expected JSON body, got HTTP ${response.status}`);
  }

  const databaseStatus = body?.checks?.database?.status;
  const latency = body?.checks?.database?.latencyMs;

  if (response.status !== 200) {
    fail(
      `HTTP ${response.status} (status=${body?.status ?? "unknown"}, database=${databaseStatus ?? "unknown"})`,
    );
  }
  if (body?.status !== "healthy") {
    fail(`status is "${body?.status ?? "missing"}", expected "healthy"`);
  }
  if (databaseStatus !== "healthy") {
    fail(`database is "${databaseStatus ?? "missing"}", expected "healthy"`);
  }

  const latencyLabel =
    typeof latency === "number" ? ` db=${latency}ms` : " db=ok";
  console.log(
    `[uptime] OK ${target} - HTTP ${response.status} healthy${latencyLabel}`,
  );
}

await main();
