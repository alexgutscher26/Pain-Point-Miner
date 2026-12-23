import pino from "pino";
import { getRequestContext } from "@/lib/request-context";

const isProduction = process.env.NODE_ENV === "production";
const isTest = process.env.NODE_ENV === "test";
const logLevel =
  process.env.LOG_LEVEL ||
  (isTest ? "silent" : isProduction ? "info" : "debug");

/**
 * Adds the active request/run correlation fields to every log line so logs
 * from one mining run can be traced across modules in Datadog/Logflare.
 */
export function requestContextMixin(): Record<string, unknown> {
  const ctx = getRequestContext();
  if (!ctx) return {};
  return {
    requestId: ctx.requestId,
    ...(ctx.runId ? { runId: ctx.runId } : {}),
    ...(ctx.userId ? { userId: ctx.userId } : {}),
    ...(ctx.scraperId ? { scraperId: ctx.scraperId } : {}),
    ...(ctx.workspaceId ? { workspaceId: ctx.workspaceId } : {}),
  };
}

export const logger = pino({
  level: logLevel,
  formatters: {
    level: (label) => ({ level: label }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  base: {
    service: "pain-point-miner",
    env: process.env.NODE_ENV || "development",
  },
  mixin: requestContextMixin,
});

export function createChildLogger(bindings: Record<string, unknown>) {
  return logger.child(bindings);
}
