import { requireApiContext } from "@/lib/api-auth";
import { apiError, apiJson } from "@/lib/api-error";
import {
  LOW_CONFIDENCE_THRESHOLD,
  reExtractLowConfidencePainPoints,
  reExtractOutdatedOpportunities,
} from "@/lib/re-extract-job";
import { db } from "@/lib/db";
import { painPoint } from "@/lib/db/schema";
import { and, eq, lt, sql } from "drizzle-orm";
import { CURRENT_EXTRACTION_SCHEMA_VERSION } from "@/lib/ai";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/re-extract
 * Returns the count of opportunities needing schema upgrade.
 */
export async function GET(req: Request) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) {
    return authContext.response;
  }
  const { correlationId, userId, workspaceId } = authContext.context;

  try {
    const conditions = [
      lt(painPoint.schemaVersion, CURRENT_EXTRACTION_SCHEMA_VERSION),
      eq(painPoint.userId, userId),
    ];
    if (workspaceId) {
      conditions.push(eq(painPoint.workspaceId, workspaceId));
    }

    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(painPoint)
      .where(and(...conditions));

    const outdatedCount = Number(countResult[0]?.count ?? 0);

    const lowConfConditions = [
      lt(painPoint.confidenceScore, LOW_CONFIDENCE_THRESHOLD),
      eq(painPoint.userId, userId),
    ];
    if (workspaceId) {
      lowConfConditions.push(eq(painPoint.workspaceId, workspaceId));
    }
    const lowConfResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(painPoint)
      .where(and(...lowConfConditions));
    const lowConfidenceCount = Number(lowConfResult[0]?.count ?? 0);

    return apiJson(
      {
        currentSchemaVersion: CURRENT_EXTRACTION_SCHEMA_VERSION,
        outdatedCount,
        requiresUpgrade: outdatedCount > 0,
        lowConfidenceThreshold: LOW_CONFIDENCE_THRESHOLD,
        lowConfidenceCount,
        requiresLowConfidenceReExtraction: lowConfidenceCount > 0,
      },
      200,
      correlationId,
    );
  } catch (error) {
    console.error("[GET /api/admin/re-extract] error:", error);
    return apiError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Failed to check outdated opportunities count",
      undefined,
      correlationId,
    );
  }
}

/**
 * POST /api/admin/re-extract
 * Triggers batch re-extraction on outdated cached opportunities.
 */
export async function POST(req: Request) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) {
    return authContext.response;
  }
  const { correlationId, userId, workspaceId } = authContext.context;

  try {
    let batchSize = 10;
    let target: "outdated" | "low_confidence" = "outdated";
    try {
      const body = await req.json().catch(() => ({}));
      if (typeof body.batchSize === "number" && body.batchSize > 0) {
        batchSize = Math.min(50, body.batchSize);
      }
      if (body.target === "low_confidence") {
        target = "low_confidence";
      }
    } catch {
      // default batchSize
    }

    if (target === "low_confidence") {
      const lowConfResult = await reExtractLowConfidencePainPoints({
        userId,
        workspaceId,
        batchSize,
      });
      return apiJson(
        {
          success: true,
          target,
          ...lowConfResult,
        },
        200,
        correlationId,
      );
    }

    const result = await reExtractOutdatedOpportunities({
      userId,
      workspaceId,
      batchSize,
    });

    return apiJson(
      {
        success: true,
        target,
        ...result,
      },
      200,
      correlationId,
    );
  } catch (error) {
    console.error("[POST /api/admin/re-extract] error:", error);
    return apiError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Failed to re-extract outdated opportunities",
      undefined,
      correlationId,
    );
  }
}
