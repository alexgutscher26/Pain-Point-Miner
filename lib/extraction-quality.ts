import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { scraperRun } from "@/lib/db/schema";
import { logger } from "@/lib/logger";

export const EXTRACTION_QUALITY_CONFIDENCE_THRESHOLD = 0.6;
const DEFAULT_CONFIDENCE = 0.7;

export interface ExtractionQualityReport {
  extractionCount: number;
  averageConfidence: number;
  threshold: number;
  flaggedForReview: boolean;
}

type ConfidenceBearing = { confidenceScore?: number };

/**
 * Compute the average confidence of a batch of extracted pain points.
 * A batch is flagged when it has at least one extraction and the average
 * confidence is below the threshold (default 0.6).
 */
export function evaluateExtractionQuality(
  points: ConfidenceBearing[],
  threshold: number = EXTRACTION_QUALITY_CONFIDENCE_THRESHOLD,
): ExtractionQualityReport {
  const scores = (points ?? []).map((point) =>
    typeof point.confidenceScore === "number" &&
    Number.isFinite(point.confidenceScore)
      ? point.confidenceScore
      : DEFAULT_CONFIDENCE,
  );
  const extractionCount = scores.length;
  const averageConfidence =
    extractionCount > 0
      ? Number(
          (scores.reduce((sum, score) => sum + score, 0) / extractionCount).toFixed(2),
        )
      : 0;
  const flaggedForReview =
    extractionCount > 0 && averageConfidence < threshold;

  return { extractionCount, averageConfidence, threshold, flaggedForReview };
}

/**
 * Run the extraction quality gate on a batch. When the batch average
 * confidence is below the threshold, mark the mining run for manual review.
 * Never throws.
 */
export async function applyExtractionQualityGate(params: {
  points: ConfidenceBearing[];
  runId?: string | null;
  scraperId?: string | null;
  userId?: string | null;
}): Promise<ExtractionQualityReport> {
  const report = evaluateExtractionQuality(params.points);

  if (!report.flaggedForReview) return report;

  logger.warn(
    {
      event: "extraction.quality_gate_flagged",
      runId: params.runId ?? null,
      scraperId: params.scraperId ?? null,
      userId: params.userId ?? null,
      averageConfidence: report.averageConfidence,
      extractionCount: report.extractionCount,
      threshold: report.threshold,
    },
    "Extraction batch average confidence below threshold; flagged for manual review",
  );

  if (params.runId) {
    try {
      await db
        .update(scraperRun)
        .set({
          needsManualReview: true,
          averageConfidence: report.averageConfidence,
        })
        .where(eq(scraperRun.id, params.runId));
    } catch (error) {
      logger.error(
        {
          event: "extraction.quality_gate_update_failed",
          runId: params.runId,
          error: error instanceof Error ? error.message : String(error),
        },
        "Failed to flag run for manual review",
      );
    }
  }

  return report;
}
