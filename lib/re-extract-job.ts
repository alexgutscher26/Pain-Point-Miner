import { db } from "@/lib/db";
import { painPoint } from "@/lib/db/schema";
import { and, eq, lt, sql } from "drizzle-orm";
import {
  AI_MODELS,
  CURRENT_EXTRACTION_SCHEMA_VERSION,
  extractPainPointsBatch,
  type AiModelId,
} from "@/lib/ai";
import { cleanCommentBody } from "@/lib/mining/discovery";

export interface ReExtractOptions {
  userId?: string;
  workspaceId?: string | null;
  batchSize?: number;
  targetVersion?: number;
  customApiKey?: string | null;
}

export interface ReExtractResult {
  scanned: number;
  updated: number;
  remaining: number;
}

/**
 * Re-runs AI extraction on cached posts/pain points whose extraction schema is outdated
 * (schemaVersion < CURRENT_EXTRACTION_SCHEMA_VERSION).
 */
export async function reExtractOutdatedOpportunities({
  userId,
  workspaceId,
  batchSize = 10,
  targetVersion = CURRENT_EXTRACTION_SCHEMA_VERSION,
  customApiKey,
}: ReExtractOptions = {}): Promise<ReExtractResult> {
  const conditions = [lt(painPoint.schemaVersion, targetVersion)];
  if (userId) {
    conditions.push(eq(painPoint.userId, userId));
  }
  if (workspaceId) {
    conditions.push(eq(painPoint.workspaceId, workspaceId));
  }

  // 1. Fetch outdated pain points
  const outdatedPoints = await db.query.painPoint.findMany({
    where: and(...conditions),
    limit: batchSize,
    with: {
      painPointComments: true,
    },
  });

  if (outdatedPoints.length === 0) {
    return { scanned: 0, updated: 0, remaining: 0 };
  }

  // 2. Count total remaining outdated records
  const totalOutdatedCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(painPoint)
    .where(and(...conditions));
  const remaining = Math.max(
    0,
    Number(totalOutdatedCount[0]?.count ?? 0) - outdatedPoints.length,
  );

  // 3. Format into posts for batch extraction
  const batchPosts = outdatedPoints.map((point) => ({
    title: point.title,
    selftext: point.body,
    url: point.postUrl || "",
    author: point.author || "unknown",
    subreddit: point.subreddit || "saas",
    comments: (point.painPointComments || []).map((c) => ({
      body: cleanCommentBody(c.body),
    })),
  }));

  try {
    const extractedResults = await extractPainPointsBatch(
      batchPosts,
      [],
      undefined,
      "deep",
      userId ? { userId } : undefined,
      customApiKey,
    );

    let updatedCount = 0;

    for (let i = 0; i < outdatedPoints.length; i++) {
      const originalPoint = outdatedPoints[i];
      const matchingExtracted = extractedResults.find(
        (ext) =>
          ext.url === originalPoint.postUrl ||
          (ext.title &&
            ext.title.toLowerCase() === originalPoint.title.toLowerCase()),
      );

      const tags = [...(originalPoint.tags || [])];

      if (matchingExtracted) {
        if (matchingExtracted.targetUser) {
          tags.push(`persona:${matchingExtracted.targetUser}`);
        }
        if (
          matchingExtracted.willingnessToPay &&
          matchingExtracted.willingnessToPay !== "unknown"
        ) {
          tags.push(`wtp:${matchingExtracted.willingnessToPay}`);
        }
        if (
          matchingExtracted.competingProducts &&
          matchingExtracted.competingProducts.length > 0
        ) {
          for (const comp of matchingExtracted.competingProducts) {
            tags.push(`competitor:${comp}`);
          }
        }
        if (matchingExtracted.problemCategory) {
          tags.push(`category:${matchingExtracted.problemCategory}`);
        }

        const explanationParts: string[] = [];
        if (matchingExtracted.confidenceScore !== undefined) {
          explanationParts.push(
            `Confidence: ${(matchingExtracted.confidenceScore * 100).toFixed(0)}%`,
          );
        }
        if (matchingExtracted.targetUser) {
          explanationParts.push(`Persona: ${matchingExtracted.targetUser}`);
        }
        if (
          matchingExtracted.willingnessToPay &&
          matchingExtracted.willingnessToPay !== "unknown"
        ) {
          explanationParts.push(`WTP: ${matchingExtracted.willingnessToPay}`);
        }
        if (matchingExtracted.featureRequested) {
          explanationParts.push(
            `Feature: ${matchingExtracted.featureRequested}`,
          );
        }

        await db
          .update(painPoint)
          .set({
            title: matchingExtracted.title || originalPoint.title,
            body: matchingExtracted.body || originalPoint.body,
            score: matchingExtracted.painIntensity || originalPoint.score,
            urgency: matchingExtracted.urgency || originalPoint.urgency,
            monetizationScore:
              matchingExtracted.monetizationScore ||
              originalPoint.monetizationScore,
            marketMaturity:
              matchingExtracted.marketMaturity || originalPoint.marketMaturity,
            budget: matchingExtracted.budget || originalPoint.budget,
            tags: Array.from(new Set(tags)),
            scoreExplanation:
              explanationParts.length > 0
                ? explanationParts.join(" | ")
                : originalPoint.scoreExplanation,
            schemaVersion: targetVersion,
            promptVersion: matchingExtracted.promptVersion || "v1",
            confidenceScore:
              matchingExtracted.confidenceScore ?? originalPoint.confidenceScore ?? null,
            problemCategory:
              matchingExtracted.problemCategory ?? originalPoint.problemCategory ?? null,
            urgencySignals:
              matchingExtracted.urgencySignals ?? originalPoint.urgencySignals ?? null,
            postSentiment:
              matchingExtracted.postSentiment ?? originalPoint.postSentiment ?? null,
            evidenceQuotes:
              matchingExtracted.evidenceQuotes &&
              matchingExtracted.evidenceQuotes.length > 0
                ? matchingExtracted.evidenceQuotes
                : (originalPoint.evidenceQuotes ?? []),
            counterEvidence:
              matchingExtracted.counterEvidence ??
              originalPoint.counterEvidence ??
              [],
            rawResponse: matchingExtracted.rawResponse
              ? matchingExtracted.rawResponse.slice(0, 10000)
              : null,
            originalLanguage: matchingExtracted.originalLanguage || "en",
            updatedAt: new Date(),
          })
          .where(eq(painPoint.id, originalPoint.id));

        updatedCount++;
      } else {
        // Mark as updated to targetVersion so it's not reprocessed repeatedly
        await db
          .update(painPoint)
          .set({
            schemaVersion: targetVersion,
            updatedAt: new Date(),
          })
          .where(eq(painPoint.id, originalPoint.id));
      }
    }

    return {
      scanned: outdatedPoints.length,
      updated: updatedCount,
      remaining,
    };
  } catch (error) {
    console.error(
      "[reExtractOutdatedOpportunities] Error during re-extraction:",
      error,
    );
    // Mark the batch as updated with current schema version to prevent infinite error loops
    await Promise.all(
      outdatedPoints.map((p) =>
        db
          .update(painPoint)
          .set({ schemaVersion: targetVersion, updatedAt: new Date() })
          .where(eq(painPoint.id, p.id)),
      ),
    );
    return {
      scanned: outdatedPoints.length,
      updated: 0,
      remaining,
    };
  }
}

// ---------------------------------------------------------------------------
// Low-confidence re-extraction job
// ---------------------------------------------------------------------------

export const LOW_CONFIDENCE_REE_TRANSLATE_TAG = "reextracted_low_confidence";
export const LOW_CONFIDENCE_THRESHOLD = 0.5;

/** High-quality model used for second-pass extraction. */
export const HIGH_QUALITY_REEXTRACTION_MODEL: AiModelId =
  (process.env.REEXTRACTION_MODEL as AiModelId | undefined) ||
  AI_MODELS.CLAUDE_SONNET;

export interface LowConfidenceReExtractOptions {
  userId?: string;
  workspaceId?: string | null;
  batchSize?: number;
  confidenceThreshold?: number;
  customApiKey?: string | null;
  modelOverride?: string;
}

export interface LowConfidenceReExtractResult {
  scanned: number;
  updated: number;
  remaining: number;
  model: string;
  confidenceThreshold: number;
  flaggedForManualReview: number;
}

/**
 * Re-runs AI extraction against a higher-quality model for any pain point whose
 * stored confidence score is below the threshold (default 0.5).
 * Rows are tagged so a still-low score is not re-processed in a loop.
 */
export async function reExtractLowConfidencePainPoints({
  userId,
  workspaceId,
  batchSize = 10,
  confidenceThreshold = LOW_CONFIDENCE_THRESHOLD,
  customApiKey,
  modelOverride,
}: LowConfidenceReExtractOptions = {}): Promise<LowConfidenceReExtractResult> {
  const model = modelOverride || HIGH_QUALITY_REEXTRACTION_MODEL;
  const conditions = [
    lt(painPoint.confidenceScore, confidenceThreshold),
    sql`NOT (COALESCE(${painPoint.tags}, '{}'::text[]) @> ARRAY[${LOW_CONFIDENCE_REE_TRANSLATE_TAG}]::text[])`,
  ];
  if (userId) {
    conditions.push(eq(painPoint.userId, userId));
  }
  if (workspaceId) {
    conditions.push(eq(painPoint.workspaceId, workspaceId));
  }
  const where = and(...conditions);

  const lowConfidencePoints = await db.query.painPoint.findMany({
    where,
    limit: batchSize,
    with: {
      painPointComments: true,
    },
  });

  if (lowConfidencePoints.length === 0) {
    return {
      scanned: 0,
      updated: 0,
      remaining: 0,
      model,
      confidenceThreshold,
      flaggedForManualReview: 0,
    };
  }

  const totalCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(painPoint)
    .where(where);
  const remaining = Math.max(
    0,
    Number(totalCount[0]?.count ?? 0) - lowConfidencePoints.length,
  );

  const batchPosts = lowConfidencePoints.map((point) => ({
    title: point.title,
    selftext: point.body,
    url: point.postUrl || "",
    author: point.author || "unknown",
    subreddit: point.subreddit || "saas",
    comments: (point.painPointComments || []).map((c) => ({
      body: cleanCommentBody(c.body),
    })),
  }));

  let updatedCount = 0;
  let flaggedForManualReview = 0;

  try {
    const extractedResults = await extractPainPointsBatch(
      batchPosts,
      [],
      model,
      "advanced",
      userId ? { userId } : undefined,
      customApiKey,
      { promptVersion: "v2" },
    );

    for (let i = 0; i < lowConfidencePoints.length; i++) {
      const originalPoint = lowConfidencePoints[i];
      const matchingExtracted = extractedResults.find(
        (ext) =>
          ext.url === originalPoint.postUrl ||
          (ext.title &&
            ext.title.toLowerCase() === originalPoint.title.toLowerCase()),
      );

      const tags = new Set<string>(originalPoint.tags || []);
      tags.add(LOW_CONFIDENCE_REE_TRANSLATE_TAG);

      if (matchingExtracted) {
        if (matchingExtracted.targetUser) {
          tags.add(`persona:${matchingExtracted.targetUser}`);
        }
        if (
          matchingExtracted.willingnessToPay &&
          matchingExtracted.willingnessToPay !== "unknown"
        ) {
          tags.add(`wtp:${matchingExtracted.willingnessToPay}`);
        }
        if (matchingExtracted.problemCategory) {
          tags.add(`category:${matchingExtracted.problemCategory}`);
        }
        for (const comp of matchingExtracted.competingProducts || []) {
          tags.add(`competitor:${comp}`);
        }

        const explanationParts: string[] = [];
        if (matchingExtracted.confidenceScore !== undefined) {
          explanationParts.push(
            `Confidence: ${(matchingExtracted.confidenceScore * 100).toFixed(0)}%`,
          );
        }
        if (matchingExtracted.targetUser) {
          explanationParts.push(`Persona: ${matchingExtracted.targetUser}`);
        }
        if (
          matchingExtracted.willingnessToPay &&
          matchingExtracted.willingnessToPay !== "unknown"
        ) {
          explanationParts.push(`WTP: ${matchingExtracted.willingnessToPay}`);
        }
        if (matchingExtracted.featureRequested) {
          explanationParts.push(`Feature: ${matchingExtracted.featureRequested}`);
        }
        explanationParts.push(`Re-extracted with ${model}`);

        const nextConfidence =
          matchingExtracted.confidenceScore ?? originalPoint.confidenceScore ?? null;

        await db
          .update(painPoint)
          .set({
            title: matchingExtracted.title || originalPoint.title,
            body: matchingExtracted.body || originalPoint.body,
            score: matchingExtracted.painIntensity || originalPoint.score,
            urgency: matchingExtracted.urgency || originalPoint.urgency,
            monetizationScore:
              matchingExtracted.monetizationScore ||
              originalPoint.monetizationScore,
            marketMaturity:
              matchingExtracted.marketMaturity || originalPoint.marketMaturity,
            budget: matchingExtracted.budget || originalPoint.budget,
            tags: Array.from(tags),
            scoreExplanation: explanationParts.join(" | "),
            schemaVersion: CURRENT_EXTRACTION_SCHEMA_VERSION,
            promptVersion: matchingExtracted.promptVersion || "v2",
            confidenceScore: nextConfidence,
            problemCategory:
              matchingExtracted.problemCategory ?? originalPoint.problemCategory ?? null,
            urgencySignals:
              matchingExtracted.urgencySignals ?? originalPoint.urgencySignals ?? null,
            postSentiment:
              matchingExtracted.postSentiment ?? originalPoint.postSentiment ?? null,
            evidenceQuotes:
              matchingExtracted.evidenceQuotes &&
              matchingExtracted.evidenceQuotes.length > 0
                ? matchingExtracted.evidenceQuotes
                : (originalPoint.evidenceQuotes ?? []),
            counterEvidence:
              matchingExtracted.counterEvidence ??
              originalPoint.counterEvidence ??
              [],
            rawResponse: matchingExtracted.rawResponse
              ? matchingExtracted.rawResponse.slice(0, 10000)
              : null,
            originalLanguage: matchingExtracted.originalLanguage || "en",
            updatedAt: new Date(),
          })
          .where(eq(painPoint.id, originalPoint.id));

        updatedCount++;
        if (nextConfidence !== null && nextConfidence < confidenceThreshold) {
          flaggedForManualReview++;
        }
      } else {
        // Still-low score: tag so it is not selected again.
        flaggedForManualReview++;
        await db
          .update(painPoint)
          .set({
            tags: Array.from(tags),
            updatedAt: new Date(),
          })
          .where(eq(painPoint.id, originalPoint.id));
      }
    }
  } catch (error) {
    console.error(
      "[reExtractLowConfidencePainPoints] Error during re-extraction:",
      error,
    );
  }

  return {
    scanned: lowConfidencePoints.length,
    updated: updatedCount,
    remaining,
    model,
    confidenceThreshold,
    flaggedForManualReview,
  };
}
