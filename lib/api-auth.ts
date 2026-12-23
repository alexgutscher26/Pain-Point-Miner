/* eslint-disable @typescript-eslint/no-explicit-any */
import { and, eq, isNull, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { headers } from "next/headers";
import { z } from "zod";
import { auth, getServerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { apiKey, user, workspace, workspaceMember } from "@/lib/db/schema";
import { apiError, getCorrelationId } from "@/lib/api-error";
import {
  API_KEY_RATE_LIMIT_PER_MINUTE,
  extractBearerToken,
  hashApiKey,
  isApiKeyFormat,
} from "@/lib/api-keys";
import { checkRateLimit } from "@/lib/rate-limit";

const workspaceHeaderSchema = z
  .string()
  .uuid("Invalid workspace id")
  .nullable();

export type ApiContext = {
  correlationId: string;
  userId: string;
  userEmail: string;
  workspaceId: string | null;
  role: string;
  authType: "session" | "api_key";
  apiKeyId?: string;
};

type ApiAuthResult =
  | { ok: true; context: ApiContext }
  | { ok: false; response: ReturnType<typeof apiError> };

const BEARER_CHALLENGE = { "WWW-Authenticate": 'Bearer realm="threddiq"' };

// Process-local bridge for trusted in-process route calls (agent service -> API
// route handlers). External requests can never be added to this map.
const internalRequestContexts = new WeakMap<Request, ApiContext>();

export function markInternalRequest(
  req: Request,
  context: ApiContext,
): Request {
  internalRequestContexts.set(req, context);
  return req;
}

const DELETED_ACCOUNT_MESSAGE =
  "Your account is currently scheduled for deletion and is in a 30-day grace period. Please contact support to restore access.";

export function workspaceScope(
  column: AnyPgColumn,
  workspaceId: string | null,
): SQL {
  return workspaceId ? eq(column, workspaceId) : isNull(column);
}

function unauthorized(correlationId: string, message = "Unauthorized") {
  return apiError(
    401,
    "UNAUTHORIZED",
    message,
    undefined,
    correlationId,
    BEARER_CHALLENGE,
  );
}

function isMutationMethod(method: string) {
  return ["POST", "PATCH", "PUT", "DELETE"].includes(method.toUpperCase());
}

function validateSessionOrigin(req: Request, correlationId: string) {
  // CSRF Protection: Validate Origin for browser-session mutations.
  const origin = req.headers.get("origin");
  if (!isMutationMethod(req.method) || !origin) {
    return null;
  }

  const normalize = (urlStr: string | null | undefined) =>
    urlStr ? urlStr.trim().replace(/\/+$/, "") : "";

  const cleanOrigin = normalize(origin);
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto =
    req.headers.get("x-forwarded-proto") ||
    (host?.includes("localhost") || host?.includes("127.0.0.1")
      ? "http"
      : "https");
  const sameOrigin = host ? normalize(`${proto}://${host}`) : "";

  const allowedOrigins = [
    normalize(process.env.NEXT_PUBLIC_APP_URL),
    normalize(process.env.BETTER_AUTH_URL),
    normalize(
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "",
    ),
    normalize(
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
    ),
    sameOrigin,
  ].filter(Boolean);

  const isLocalhost =
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanOrigin) ||
    cleanOrigin.includes("localhost") ||
    cleanOrigin.includes("127.0.0.1");

  const isVercelDomain = /^https:\/\/[a-zA-Z0-9_.-]+\.vercel\.app$/i.test(
    cleanOrigin,
  );

  const isDevTunnel =
    /^https:\/\/[a-zA-Z0-9_.-]+\.(ngrok-free\.app|ngrok\.io|loca\.lt)$/i.test(
      cleanOrigin,
    );

  const isSafeOrigin =
    allowedOrigins.includes(cleanOrigin) ||
    isLocalhost ||
    isVercelDomain ||
    isDevTunnel;

  if (!isSafeOrigin) {
    return apiError(
      403,
      "FORBIDDEN",
      "CSRF: Invalid request origin",
      undefined,
      correlationId,
    );
  }

  return null;
}

async function canAccessWorkspace(userId: string, workspaceId: string) {
  const member = await db.query.workspaceMember.findFirst({
    where: and(
      eq(workspaceMember.workspaceId, workspaceId),
      eq(workspaceMember.userId, userId),
    ),
  });
  if (member) return true;

  const ownedWorkspace = await db.query.workspace.findFirst({
    where: and(eq(workspace.id, workspaceId), eq(workspace.ownerId, userId)),
  });
  return Boolean(ownedWorkspace);
}

async function resolveWorkspaceContext(
  req: Request,
  userId: string,
  correlationId: string,
): Promise<
  | { ok: true; workspaceId: string | null }
  | { ok: false; response: ReturnType<typeof apiError> }
> {
  const parsedWorkspaceHeader = workspaceHeaderSchema.safeParse(
    req.headers.get("x-workspace-id"),
  );

  if (!parsedWorkspaceHeader.success) {
    return {
      ok: false,
      response: apiError(
        400,
        "VALIDATION_ERROR",
        "Invalid workspace header",
        parsedWorkspaceHeader.error.flatten(),
        correlationId,
      ),
    };
  }

  const workspaceId = parsedWorkspaceHeader.data;
  if (!workspaceId) {
    return { ok: true, workspaceId: null };
  }

  const allowed = await canAccessWorkspace(userId, workspaceId);
  if (!allowed) {
    return {
      ok: false,
      response: apiError(
        403,
        "FORBIDDEN",
        "Workspace access denied",
        undefined,
        correlationId,
      ),
    };
  }

  return { ok: true, workspaceId };
}

/**
 * Authenticate an API-key request (Authorization: Bearer thq_...).
 * API keys skip browser CSRF checks, enforce the key's own rate limit,
 * and update last-used / request-count telemetry.
 */
export async function requireApiKeyContext(
  req: Request,
): Promise<ApiAuthResult> {
  const correlationId = getCorrelationId(req);
  const token = extractBearerToken(req);

  if (!token || !isApiKeyFormat(token)) {
    return {
      ok: false,
      response: unauthorized(correlationId, "Missing or invalid API key"),
    };
  }

  try {
    const record = await db.query.apiKey.findFirst({
      where: and(
        eq(apiKey.keyHash, hashApiKey(token)),
        isNull(apiKey.revokedAt),
      ),
    });

    if (!record) {
      return {
        ok: false,
        response: unauthorized(correlationId, "Missing or invalid API key"),
      };
    }

    const keyOwner = await db.query.user.findFirst({
      where: eq(user.id, record.userId),
      columns: { id: true, email: true, role: true, deletedAt: true },
    });

    if (!keyOwner) {
      return {
        ok: false,
        response: unauthorized(correlationId, "Missing or invalid API key"),
      };
    }

    if (keyOwner.deletedAt) {
      return {
        ok: false,
        response: apiError(
          403,
          "FORBIDDEN",
          DELETED_ACCOUNT_MESSAGE,
          undefined,
          correlationId,
        ),
      };
    }

    const workspaceContext = await resolveWorkspaceContext(
      req,
      keyOwner.id,
      correlationId,
    );
    if (!workspaceContext.ok) return workspaceContext;

    const limit =
      record.rateLimitPerMinute > 0
        ? record.rateLimitPerMinute
        : API_KEY_RATE_LIMIT_PER_MINUTE;
    const { allowed, reset } = checkRateLimit(`api_key:${record.id}`, limit);
    if (!allowed) {
      return {
        ok: false,
        response: apiError(
          429,
          "TOO_MANY_REQUESTS",
          `API key rate limit exceeded (${limit} requests per minute). Please try again in ${reset} seconds.`,
          undefined,
          correlationId,
          { "Retry-After": reset.toString() },
        ),
      };
    }

    const now = new Date();
    await db
      .update(apiKey)
      .set({
        requestCount: sql`${apiKey.requestCount} + 1`,
        lastUsedAt: now,
        updatedAt: now,
      })
      .where(eq(apiKey.id, record.id));

    return {
      ok: true,
      context: {
        correlationId,
        userId: keyOwner.id,
        userEmail: keyOwner.email,
        workspaceId: workspaceContext.workspaceId,
        role: keyOwner.role || "user",
        authType: "api_key",
        apiKeyId: record.id,
      },
    };
  } catch (error) {
    console.error("API key authentication error:", error);
    return {
      ok: false,
      response: apiError(
        500,
        "INTERNAL_SERVER_ERROR",
        "Internal Server Error",
        undefined,
        correlationId,
      ),
    };
  }
}

/**
 * Session authentication for browser routes.
 *
 * Pass `{ allowApiKey: true }` on agent-safe endpoints (scans, reports)
 * to also accept an API key. All other routes stay session-only, so keys
 * cannot reach account, billing, settings, or admin endpoints.
 */
export async function requireApiContext(
  req: Request,
  options: { allowApiKey?: boolean } = {},
): Promise<ApiAuthResult> {
  const internalContext = internalRequestContexts.get(req);
  if (internalContext) {
    internalRequestContexts.delete(req);
    return { ok: true, context: internalContext };
  }

  if (options.allowApiKey && extractBearerToken(req)) {
    return requireApiKeyContext(req);
  }

  const correlationId = getCorrelationId(req);

  const originError = validateSessionOrigin(req, correlationId);
  if (originError) {
    return { ok: false, response: originError };
  }

  const session = await getServerSession(await headers());

  if (
    session?.user &&
    (session.user as { deletedAt?: Date | null }).deletedAt
  ) {
    return {
      ok: false,
      response: apiError(
        403,
        "FORBIDDEN",
        DELETED_ACCOUNT_MESSAGE,
        undefined,
        correlationId,
      ),
    };
  }

  if (!session) {
    return { ok: false, response: unauthorized(correlationId) };
  }

  const workspaceContext = await resolveWorkspaceContext(
    req,
    session.user.id,
    correlationId,
  );
  if (!workspaceContext.ok) return workspaceContext;

  // Rate Limiting Enforcement (1000 per minute)
  const { allowed, reset } = checkRateLimit(session.user.id, 1000);
  if (!allowed) {
    return {
      ok: false,
      response: apiError(
        429,
        "TOO_MANY_REQUESTS",
        "Rate limit exceeded. Please try again in 1 minute.",
        undefined,
        correlationId,
        { "Retry-After": reset.toString() },
      ),
    };
  }

  return {
    ok: true,
    context: {
      correlationId,
      userId: session.user.id,
      userEmail: session.user.email,
      workspaceId: workspaceContext.workspaceId,
      role: (session.user as any).role || "user",
      authType: "session",
    } satisfies ApiContext,
  };
}

export async function requireAdminContext(req: Request) {
  const result = await requireApiContext(req);
  if (!result.ok) return result;

  if (result.context.role !== "admin") {
    return {
      ok: false as const,
      response: apiError(
        403,
        "FORBIDDEN",
        "Admin access required",
        undefined,
        result.context.correlationId,
      ),
    };
  }

  return result;
}
