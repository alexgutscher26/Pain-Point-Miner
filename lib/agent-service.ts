import { markInternalRequest, type ApiContext } from "@/lib/api-auth";
import {
  AgentBuildSpecError,
  buildAgentSpecFromReport,
  type AgentBuildSpec,
  type AgentReportPayload,
} from "@/lib/agent-build-spec";
import { getCreditSummary, getPlanEntitlements } from "@/lib/plan-gating";
import { resolvePlanContext } from "@/lib/plan-resolver";

// Importing the route handlers lets agents reuse the exact dashboard logic
// (plan checks, credits, report shaping) without a network round trip.
import { GET as getReportsRoute } from "@/app/api/reports/route";
import { GET as getReportDetailRoute } from "@/app/api/reports/[id]/route";
import { POST as startScanRoute } from "@/app/api/search/route";
import { GET as getScanStatusRoute } from "@/app/api/search/status/route";

const INTERNAL_ORIGIN = "http://internal.threddiq.local";

export class AgentServiceError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "AgentServiceError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function buildInternalRequest(
  context: ApiContext,
  path: string,
  init: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  } = {},
) {
  const headers = new Headers(init.headers);
  headers.set("x-correlation-id", context.correlationId);
  headers.set("x-request-id", context.correlationId);
  if (context.workspaceId) {
    headers.set("x-workspace-id", context.workspaceId);
  }
  if (init.body !== undefined) {
    headers.set("content-type", "application/json");
  }

  const request = new Request(new URL(path, INTERNAL_ORIGIN), {
    method: init.method ?? "GET",
    headers,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  return markInternalRequest(request, context);
}

async function readRouteJson<T>(response: Response): Promise<T> {
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorPayload =
      payload && typeof payload === "object"
        ? (payload as {
            code?: unknown;
            message?: unknown;
            details?: unknown;
          })
        : {};
    const code =
      typeof errorPayload.code === "string"
        ? errorPayload.code
        : "AGENT_SERVICE_ERROR";
    const message =
      typeof errorPayload.message === "string"
        ? errorPayload.message
        : "The request could not be completed.";
    throw new AgentServiceError(
      response.status,
      code,
      message,
      errorPayload.details,
    );
  }

  return payload as T;
}

export type AgentReportListOptions = {
  limit?: number;
  savedOnly?: boolean;
  category?: string;
  minScore?: number;
  days?: number | "all";
  status?: "completed" | "running" | "all";
};

export async function listAgentReports(
  context: ApiContext,
  options: AgentReportListOptions = {},
): Promise<{
  reports: unknown[];
  count: number;
  total: number;
  limit: number;
}> {
  const limit = Math.min(Math.max(Math.trunc(options.limit ?? 20), 1), 50);
  const query = new URLSearchParams();
  if (options.savedOnly) query.set("savedOnly", "true");
  if (options.category) query.set("category", options.category);
  if (typeof options.minScore === "number" && options.minScore > 0) {
    query.set("minScore", String(Math.trunc(options.minScore)));
  }
  if (options.days !== undefined) query.set("days", String(options.days));
  if (options.status) query.set("status", options.status);

  const path = `/api/reports${query.size > 0 ? `?${query.toString()}` : ""}`;
  try {
    const response = await getReportsRoute(buildInternalRequest(context, path));
    const data = await readRouteJson<unknown>(response);
    const reports = Array.isArray(data) ? data : [];
    return {
      reports: reports.slice(0, limit),
      count: Math.min(reports.length, limit),
      total: reports.length,
      limit,
    };
  } catch (error) {
    throw normalizeServiceError(error, "reports");
  }
}

export async function getAgentReport(
  context: ApiContext,
  reportId: string,
): Promise<AgentReportPayload> {
  const id = reportId?.trim();
  if (!id) {
    throw new AgentServiceError(
      400,
      "VALIDATION_ERROR",
      "reportId is required.",
    );
  }

  try {
    const response = await getReportDetailRoute(
      buildInternalRequest(context, `/api/reports/${encodeURIComponent(id)}`),
      { params: Promise.resolve({ id }) },
    );
    return await readRouteJson<AgentReportPayload>(response);
  } catch (error) {
    throw normalizeServiceError(error, "report");
  }
}

export type AgentBuildSpecOptions = {
  painPointId?: string;
  painPointIndex?: number;
};

export async function getAgentBuildSpec(
  context: ApiContext,
  reportId: string,
  options: AgentBuildSpecOptions = {},
): Promise<AgentBuildSpec> {
  const report = await getAgentReport(context, reportId);
  try {
    return buildAgentSpecFromReport(report, options);
  } catch (error) {
    if (error instanceof AgentBuildSpecError) {
      throw new AgentServiceError(
        error.code === "PAIN_POINT_NOT_FOUND" ? 404 : 400,
        error.code,
        error.message,
      );
    }
    throw error;
  }
}

export type AgentStartScanInput = {
  keyword: string;
  subreddits?: string[] | string;
  customPatterns?: string[] | string;
  miningDepth?: "basic" | "deep" | "advanced" | "ultra";
  timeWindow?: "24h" | "7d" | "30d" | "90d";
  idempotencyKey?: string;
};

export async function startAgentScan(
  context: ApiContext,
  input: AgentStartScanInput,
): Promise<Record<string, unknown>> {
  const body = {
    keyword: input.keyword,
    subreddits: Array.isArray(input.subreddits)
      ? input.subreddits.join(",")
      : (input.subreddits ?? ""),
    customPatterns: Array.isArray(input.customPatterns)
      ? input.customPatterns
      : (input.customPatterns ?? []),
    miningDepth: input.miningDepth ?? "basic",
    timeWindow: input.timeWindow ?? "30d",
  };

  const extraHeaders: Record<string, string> = {};
  if (input.idempotencyKey) {
    extraHeaders["idempotency-key"] = input.idempotencyKey;
  }

  try {
    const response = await startScanRoute(
      buildInternalRequest(context, "/api/search", {
        method: "POST",
        body,
        headers: extraHeaders,
      }),
    );
    return await readRouteJson<Record<string, unknown>>(response);
  } catch (error) {
    throw normalizeServiceError(error, "scan");
  }
}

export async function getAgentScanStatus(
  context: ApiContext,
  scanId: string,
): Promise<Record<string, unknown>> {
  const id = scanId?.trim();
  if (!id) {
    throw new AgentServiceError(400, "VALIDATION_ERROR", "scanId is required.");
  }

  try {
    const response = await getScanStatusRoute(
      buildInternalRequest(
        context,
        `/api/search/status?id=${encodeURIComponent(id)}`,
      ),
    );
    return await readRouteJson<Record<string, unknown>>(response);
  } catch (error) {
    throw normalizeServiceError(error, "scan status");
  }
}

export async function getAgentAccount(context: ApiContext) {
  const planContext = await resolvePlanContext({
    userId: context.userId,
    email: context.userEmail,
    requestHeaders: new Headers(),
  });
  const entitlements = getPlanEntitlements(planContext.plan);
  const credits = await getCreditSummary(context.userId, planContext.plan);

  return {
    user: {
      id: context.userId,
      email: context.userEmail,
    },
    plan: planContext.plan,
    ltdTier: planContext.ltdTier,
    hasActiveSubscription: planContext.hasActiveSubscription,
    credits,
    entitlements,
  };
}

function normalizeServiceError(error: unknown, label: string) {
  if (error instanceof AgentServiceError) return error;
  console.error(`Agent service ${label} error:`, error);
  return new AgentServiceError(
    500,
    "INTERNAL_SERVER_ERROR",
    "Internal Server Error",
  );
}
