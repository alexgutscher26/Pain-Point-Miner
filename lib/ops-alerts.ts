import { and, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { opsAlertLog, scraperRun, user } from "@/lib/db/schema";
import { logger } from "@/lib/logger";

export const ERROR_RATE_ALERT_TYPE = "error_rate";
export const DEFAULT_ERROR_RATE_WINDOW_MINUTES = 10;
export const DEFAULT_ERROR_RATE_THRESHOLD = 0.05;
export const DEFAULT_ALERT_COOLDOWN_MINUTES = 15;
const WEBHOOK_TIMEOUT_MS = 5000;
const FAILED_RUN_PATTERN = /^(failed|error|timeout)$/i;

export type ErrorRateSnapshot = {
  windowMinutes: number;
  windowStart: string;
  windowEnd: string;
  totalOperations: number;
  failedOperations: number;
  errorRate: number;
  threshold: number;
  breached: boolean;
};

export type ErrorRateAlertResult = ErrorRateSnapshot & {
  notified: boolean;
  channels: string[];
  alertId: string | null;
  skippedReason: "no_operations" | "below_threshold" | "cooldown" | null;
  message: string;
};

export type ErrorRateAlertOptions = {
  now?: Date;
  windowMinutes?: number;
  threshold?: number;
  cooldownMinutes?: number;
  /** Skip the cooldown lookup (used by tests or manual re-checks). */
  skipCooldown?: boolean;
};

function envNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function getErrorRateAlertThreshold(): number {
  const value = envNumber(
    "ERROR_RATE_ALERT_THRESHOLD",
    DEFAULT_ERROR_RATE_THRESHOLD,
  );
  return value > 0 && value <= 1 ? value : DEFAULT_ERROR_RATE_THRESHOLD;
}

export function getErrorRateAlertWindowMinutes(): number {
  const value = envNumber(
    "ERROR_RATE_ALERT_WINDOW_MINUTES",
    DEFAULT_ERROR_RATE_WINDOW_MINUTES,
  );
  return value > 0 ? value : DEFAULT_ERROR_RATE_WINDOW_MINUTES;
}

export function getErrorRateAlertCooldownMinutes(): number {
  return envNumber(
    "ERROR_RATE_ALERT_COOLDOWN_MINUTES",
    DEFAULT_ALERT_COOLDOWN_MINUTES,
  );
}

/**
 * Rolling error rate for mining runs. The error rate is failed runs
 * (status failed/error/timeout) divided by all runs started in the window.
 */
export async function getRollingErrorRate(
  now: Date = new Date(),
  windowMinutes: number = getErrorRateAlertWindowMinutes(),
  threshold: number = getErrorRateAlertThreshold(),
): Promise<ErrorRateSnapshot> {
  const windowStart = new Date(now.getTime() - windowMinutes * 60 * 1000);

  const rows = await db
    .select({
      status: scraperRun.status,
      count: sql<number>`count(*)::int`,
    })
    .from(scraperRun)
    .where(gte(scraperRun.startedAt, windowStart))
    .groupBy(scraperRun.status);

  let totalOperations = 0;
  let failedOperations = 0;
  for (const row of rows) {
    const count = Number(row.count) || 0;
    totalOperations += count;
    if (FAILED_RUN_PATTERN.test(row.status)) {
      failedOperations += count;
    }
  }

  const errorRate =
    totalOperations > 0 ? failedOperations / totalOperations : 0;

  return {
    windowMinutes,
    windowStart: windowStart.toISOString(),
    windowEnd: now.toISOString(),
    totalOperations,
    failedOperations,
    errorRate,
    threshold,
    breached: totalOperations > 0 && errorRate > threshold,
  };
}

async function postAlertWebhook(message: string): Promise<boolean> {
  const webhookUrl = process.env.ERROR_WEBHOOK_URL;
  if (!webhookUrl) return false;

  try {
    const parsed = new URL(webhookUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);
    try {
      const text = `[ThreddIQ ALERT] ${message}`;
      const response = await fetch(parsed.toString(), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, content: text }),
        signal: controller.signal,
      });
      return response.ok;
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    logger.warn(
      {
        event: "ops.alert.webhook_failed",
        error: error instanceof Error ? error.message : String(error),
      },
      "Error rate alert webhook failed",
    );
    return false;
  }
}

async function resolveAdminEmails(): Promise<string[]> {
  const configured = (process.env.ADMIN_ALERT_EMAIL ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (configured.length > 0) {
    return Array.from(new Set(configured));
  }

  if (!process.env.LOOPS_API_KEY) return [];

  try {
    const admins = await db
      .select({ email: user.email })
      .from(user)
      .where(and(eq(user.role, "admin"), isNull(user.deletedAt)))
      .limit(10);
    return Array.from(
      new Set(admins.map((admin) => admin.email).filter(Boolean)),
    );
  } catch (error) {
    logger.warn(
      {
        event: "ops.alert.admin_lookup_failed",
        error: error instanceof Error ? error.message : String(error),
      },
      "Failed to load admin emails for alert",
    );
    return [];
  }
}

/**
 * Evaluate the rolling error-rate threshold. When breached, alert admins via
 * structured logs, the configured webhook, and Loops email (when configured),
 * then record the alert in `ops_alert_log` so repeated checks respect a cooldown.
 */
export async function runErrorRateAlertCheck(
  options: ErrorRateAlertOptions = {},
): Promise<ErrorRateAlertResult> {
  const now = options.now ?? new Date();
  const windowMinutes =
    options.windowMinutes ?? getErrorRateAlertWindowMinutes();
  const threshold = options.threshold ?? getErrorRateAlertThreshold();
  const cooldownMinutes =
    options.cooldownMinutes ?? getErrorRateAlertCooldownMinutes();

  const snapshot = await getRollingErrorRate(now, windowMinutes, threshold);
  const emptyResult = {
    ...snapshot,
    notified: false,
    channels: [] as string[],
    alertId: null as string | null,
  };

  if (snapshot.totalOperations === 0) {
    return {
      ...emptyResult,
      skippedReason: "no_operations",
      message: `No mining runs in the last ${windowMinutes} minutes.`,
    };
  }

  if (!snapshot.breached) {
    return {
      ...emptyResult,
      skippedReason: "below_threshold",
      message: `Error rate ${(snapshot.errorRate * 100).toFixed(2)}% is within the ${(threshold * 100).toFixed(0)}% threshold.`,
    };
  }

  if (!options.skipCooldown && cooldownMinutes > 0) {
    const cooldownStart = new Date(now.getTime() - cooldownMinutes * 60 * 1000);
    const recent = await db
      .select({ id: opsAlertLog.id })
      .from(opsAlertLog)
      .where(
        and(
          eq(opsAlertLog.alertType, ERROR_RATE_ALERT_TYPE),
          eq(opsAlertLog.notified, true),
          gte(opsAlertLog.createdAt, cooldownStart),
        ),
      )
      .orderBy(desc(opsAlertLog.createdAt))
      .limit(1);

    if (recent.length > 0) {
      return {
        ...emptyResult,
        alertId: recent[0]?.id ?? null,
        skippedReason: "cooldown",
        message: `Error rate alert suppressed: an alert was already sent within the last ${cooldownMinutes} minutes.`,
      };
    }
  }

  const message = `Error rate ${(snapshot.errorRate * 100).toFixed(2)}% exceeded the ${(threshold * 100).toFixed(0)}% threshold in the last ${windowMinutes} minutes (${snapshot.failedOperations}/${snapshot.totalOperations} mining runs failed).`;
  const channels: string[] = [];

  try {
    logger.error(
      {
        event: "ops.alert.error_rate",
        alertType: ERROR_RATE_ALERT_TYPE,
        windowMinutes,
        windowStart: snapshot.windowStart,
        windowEnd: snapshot.windowEnd,
        errorRate: snapshot.errorRate,
        threshold,
        failedOperations: snapshot.failedOperations,
        totalOperations: snapshot.totalOperations,
        message,
      },
      message,
    );
  } catch {
    // Alert delivery must never throw.
  }

  if (await postAlertWebhook(message)) {
    channels.push("webhook");
  }

  if (process.env.LOOPS_API_KEY) {
    const recipients = await resolveAdminEmails();
    if (recipients.length > 0) {
      try {
        const { sendLoopsEvent } = await import("@/lib/loops/service");
        let sent = false;
        for (const email of recipients) {
          try {
            await sendLoopsEvent(email, "ops_error_rate_alert", {
              windowMinutes,
              errorRate: snapshot.errorRate,
              threshold,
              failedOperations: snapshot.failedOperations,
              totalOperations: snapshot.totalOperations,
              message,
            });
            sent = true;
          } catch (error) {
            logger.warn(
              {
                event: "ops.alert.email_failed",
                error: error instanceof Error ? error.message : String(error),
              },
              "Error rate alert email failed",
            );
          }
        }
        if (sent) channels.push("email");
      } catch (error) {
        logger.warn(
          {
            event: "ops.alert.email_failed",
            error: error instanceof Error ? error.message : String(error),
          },
          "Error rate alert email failed",
        );
      }
    }
  }

  const alertId = crypto.randomUUID();
  try {
    await db.insert(opsAlertLog).values({
      id: alertId,
      alertType: ERROR_RATE_ALERT_TYPE,
      severity: "critical",
      windowStart: new Date(snapshot.windowStart),
      windowEnd: new Date(snapshot.windowEnd),
      observedRate: snapshot.errorRate,
      threshold,
      errorCount: snapshot.failedOperations,
      totalCount: snapshot.totalOperations,
      message,
      notified: channels.length > 0,
      channels,
      metadata: {
        windowMinutes,
        cooldownMinutes,
      },
      createdAt: now,
    });
  } catch (error) {
    logger.error(
      {
        event: "ops.alert.persist_failed",
        error: error instanceof Error ? error.message : String(error),
      },
      "Failed to persist ops alert",
    );
    return {
      ...emptyResult,
      notified: channels.length > 0,
      channels,
      alertId: null,
      skippedReason: null,
      message,
    };
  }

  return {
    ...snapshot,
    notified: channels.length > 0,
    channels,
    alertId,
    skippedReason: null,
    message,
  };
}

export async function getRecentOpsAlerts(limit = 5) {
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 50);
  return db
    .select({
      id: opsAlertLog.id,
      alertType: opsAlertLog.alertType,
      severity: opsAlertLog.severity,
      observedRate: opsAlertLog.observedRate,
      threshold: opsAlertLog.threshold,
      errorCount: opsAlertLog.errorCount,
      totalCount: opsAlertLog.totalCount,
      message: opsAlertLog.message,
      notified: opsAlertLog.notified,
      channels: opsAlertLog.channels,
      createdAt: opsAlertLog.createdAt,
    })
    .from(opsAlertLog)
    .orderBy(desc(opsAlertLog.createdAt))
    .limit(safeLimit);
}
