import { z } from "zod";
import { requireAdminContext } from "@/lib/api-auth";
import { apiError, apiJson } from "@/lib/api-error";
import {
  AI_MODEL_LABELS,
  AI_MODELS,
  extractPainPoints,
  type AiModelId,
} from "@/lib/ai";

export const dynamic = "force-dynamic";

const playgroundRequestSchema = z.object({
  title: z.string().trim().min(1).max(500),
  selftext: z.string().max(20000).optional().default(""),
  subreddit: z.string().trim().max(100).optional().default("test"),
  comments: z
    .array(z.object({ body: z.string().max(5000) }))
    .max(20)
    .optional()
    .default([]),
  models: z
    .array(z.string().trim().min(1).max(200))
    .min(1)
    .max(5)
    .optional(),
  promptVersion: z.enum(["v1", "v2"]).optional().default("v2"),
});

const MAX_FREE_TEXT = 20000;

/**
 * POST /api/admin/playground
 * Runs extraction for one raw Reddit post across multiple models for
 * side-by-side comparison. Admin only.
 */
export async function POST(req: Request) {
  const authContext = await requireAdminContext(req);
  if (!authContext.ok) {
    return authContext.response;
  }
  const { correlationId } = authContext.context;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Request body must be valid JSON",
      undefined,
      correlationId,
    );
  }

  const parsed = playgroundRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Invalid playground input",
      parsed.error.flatten(),
      correlationId,
    );
  }

  const input = parsed.data;
  const fallbackModels: string[] = [
    AI_MODELS.FREE,
    AI_MODELS.GEMINI_FLASH,
    AI_MODELS.GPT4O,
  ];
  const requestedModels =
    input.models && input.models.length > 0 ? input.models : fallbackModels;

  const post = {
    title: input.title,
    selftext: input.selftext.slice(0, MAX_FREE_TEXT),
    url: `https://reddit.com/r/${input.subreddit || "test"}/playground`,
    author: "playground",
    subreddit: input.subreddit || "test",
    comments: input.comments ?? [],
  };

  const results = await Promise.all(
    requestedModels.map(async (model) => {
      const label = AI_MODEL_LABELS[model as AiModelId] ?? model;
      try {
        const points = await extractPainPoints(
          post,
          [],
          model,
          "basic",
          undefined,
          undefined,
          {
            promptVersion: input.promptVersion,
            stream: false,
          },
        );
        const scores = points
          .map((point) => point.confidenceScore)
          .filter((score): score is number => typeof score === "number");
        const averageConfidence =
          scores.length > 0
            ? Number(
                (
                  scores.reduce((sum, score) => sum + score, 0) / scores.length
                ).toFixed(2),
              )
            : null;
        return {
          model,
          label,
          ok: true,
          points: points.map((point) => ({
            title: point.title,
            body: point.body,
            painIntensity: point.painIntensity,
            urgency: point.urgency,
            monetizationScore: point.monetizationScore,
            marketMaturity: point.marketMaturity,
            confidenceScore: point.confidenceScore ?? null,
            problemCategory: point.problemCategory ?? null,
            urgencySignals: point.urgencySignals ?? null,
            postSentiment: point.postSentiment ?? null,
            evidenceQuotes: point.evidenceQuotes ?? [],
            counterEvidence: point.counterEvidence ?? [],
            targetUser: point.targetUser ?? null,
            competingProducts: point.competingProducts ?? [],
            willingnessToPay: point.willingnessToPay ?? "unknown",
            featureRequested: point.featureRequested ?? null,
            sentiment: point.sentiment,
            difficulty: point.difficulty,
            originalLanguage: point.originalLanguage ?? "en",
            promptVersion: point.promptVersion ?? input.promptVersion,
          })),
          averageConfidence,
          error: null as string | null,
        };
      } catch (error) {
        return {
          model,
          label,
          ok: false,
          points: [],
          averageConfidence: null,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }),
  );

  return apiJson(
    {
      promptVersion: input.promptVersion,
      results,
    },
    200,
    correlationId,
  );
}
