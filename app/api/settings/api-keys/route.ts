import { randomUUID } from "node:crypto";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiContext } from "@/lib/api-auth";
import {
  API_KEY_RATE_LIMIT_PER_MINUTE,
  MAX_ACTIVE_API_KEYS,
  MAX_API_KEY_NAME_LENGTH,
  generateApiKey,
  toPublicApiKey,
} from "@/lib/api-keys";
import { db } from "@/lib/db";
import { apiKey } from "@/lib/db/schema";

const createApiKeySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(
      MAX_API_KEY_NAME_LENGTH,
      `Name must be ${MAX_API_KEY_NAME_LENGTH} characters or less`,
    ),
});

export async function GET(req: Request) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) return authContext.response;

  const { correlationId, userId } = authContext.context;

  try {
    const rows = await db.query.apiKey.findMany({
      where: and(eq(apiKey.userId, userId), isNull(apiKey.revokedAt)),
      orderBy: [desc(apiKey.createdAt)],
      columns: {
        id: true,
        name: true,
        keyPrefix: true,
        rateLimitPerMinute: true,
        requestCount: true,
        lastUsedAt: true,
        createdAt: true,
      },
    });

    return apiJson(
      {
        keys: rows.map(toPublicApiKey),
        maxActiveKeys: MAX_ACTIVE_API_KEYS,
        defaultRateLimitPerMinute: API_KEY_RATE_LIMIT_PER_MINUTE,
      },
      200,
      correlationId,
      { "Cache-Control": "no-store" },
    );
  } catch (error) {
    console.error("List API Keys Error:", error);
    return apiError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Internal Server Error",
      undefined,
      correlationId,
    );
  }
}

export async function POST(req: Request) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) return authContext.response;

  const { correlationId, userId } = authContext.context;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError(
      400,
      "INVALID_JSON",
      "Invalid JSON payload",
      undefined,
      correlationId,
    );
  }

  const parsed = createApiKeySchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Invalid API key details",
      parsed.error.flatten(),
      correlationId,
    );
  }

  try {
    const created = await db.transaction(async (tx) => {
      // Serialize key creation per user so concurrent requests cannot exceed
      // the active-key cap.
      await tx.execute(
        sql`select id from "user" where id = ${userId} for update`,
      );
      const activeKeys = await tx
        .select({ id: apiKey.id })
        .from(apiKey)
        .where(and(eq(apiKey.userId, userId), isNull(apiKey.revokedAt)));

      if (activeKeys.length >= MAX_ACTIVE_API_KEYS) {
        return null;
      }

      const generated = generateApiKey();
      const now = new Date();
      const [row] = await tx
        .insert(apiKey)
        .values({
          id: randomUUID(),
          name: parsed.data.name,
          keyPrefix: generated.keyPrefix,
          keyHash: generated.keyHash,
          userId,
          requestCount: 0,
          rateLimitPerMinute: API_KEY_RATE_LIMIT_PER_MINUTE,
          createdAt: now,
          updatedAt: now,
        })
        .returning({
          id: apiKey.id,
          name: apiKey.name,
          keyPrefix: apiKey.keyPrefix,
          rateLimitPerMinute: apiKey.rateLimitPerMinute,
          requestCount: apiKey.requestCount,
          lastUsedAt: apiKey.lastUsedAt,
          createdAt: apiKey.createdAt,
        });

      return { row, secret: generated.plaintext };
    });

    if (!created) {
      return apiError(
        409,
        "API_KEY_LIMIT_REACHED",
        `You can have up to ${MAX_ACTIVE_API_KEYS} active API keys. Revoke an old key before creating a new one.`,
        undefined,
        correlationId,
      );
    }

    return apiJson(
      {
        key: toPublicApiKey(created.row),
        secret: created.secret,
        warning: "Copy this key now. It will not be shown again.",
      },
      201,
      correlationId,
      { "Cache-Control": "no-store" },
    );
  } catch (error) {
    console.error("Create API Key Error:", error);
    return apiError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Internal Server Error",
      undefined,
      correlationId,
    );
  }
}
