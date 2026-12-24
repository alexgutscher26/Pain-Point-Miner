import { db } from "@/lib/db";
import { painPoint, painPointComment } from "@/lib/db/schema";
import {
  extractPainPoints,
  extractPainPointsBatch,
  CURRENT_EXTRACTION_SCHEMA_VERSION,
  EXTRACTION_PROMPT_REVISION,
  type PainPointData,
} from "@/lib/ai";
import {
  getCachedExtraction,
  setCachedExtraction,
} from "@/lib/extraction-cache";
import { applyExtractionQualityGate } from "@/lib/extraction-quality";
import { clusterPainPoint } from "@/lib/clustering";
import { claimRedditPostForAiProcessing } from "@/lib/reddit-idempotency";
import type { RedditPost } from "@/lib/reddit";
import type { MiningDepth } from "@/lib/mining-presets";
import { cleanCommentBody } from "./discovery";
import { logger } from "@/lib/logger";
import {
  buildExtractionFailurePayload,
  runExtractionWithDeadLetter,
} from "@/lib/extraction-dlq";

export type ProcessSinglePostInput = {
  post: RedditPost;
  comments: any[];
  scraperId: string;
  userId: string;
  workspaceId: string | null;
  anonymize: boolean;
  customPatterns: string[];
  /** Mining depth determines which AI model tier is used for extraction. */
  miningDepth: MiningDepth;
  customApiKey?: string | null;
  runId?: string | null;
  requestId?: string | null;
};

export type ProcessPostBatchInput = {
  items: Array<{
    post: RedditPost;
    comments: any[];
  }>;
  scraperId: string;
  userId: string;
  workspaceId: string | null;
  anonymize: boolean;
  customPatterns: string[];
  miningDepth: MiningDepth;
  customApiKey?: string | null;
  runId?: string | null;
  requestId?: string | null;
};

/**
 * Processes a batch of Reddit posts in a single AI call: claims idempotency,
 * extracts pain points, saves to DB in bulk, and fires off clustering.
 */
export async function processPostBatch({
  items,
  scraperId,
  userId,
  workspaceId,
  anonymize,
  customPatterns,
  miningDepth,
  customApiKey,
  runId,
  requestId,
}: ProcessPostBatchInput): Promise<number> {
  if (!items || items.length === 0) return 0;

  // 1. Claim all posts in batch for idempotency
  const claimResults = await Promise.all(
    items.map(async (item) => ({
      item,
      claimed: await claimRedditPostForAiProcessing(item.post.id, userId),
    })),
  );

  const eligibleItems = claimResults
    .filter((r) => r.claimed)
    .map((r) => r.item);

  if (eligibleItems.length === 0) return 0;

  // If only 1 post, call processSinglePost
  if (eligibleItems.length === 1) {
    return processSinglePost({
      post: eligibleItems[0].post,
      comments: eligibleItems[0].comments,
      scraperId,
      userId,
      workspaceId,
      anonymize,
      customPatterns,
      miningDepth,
      customApiKey,
      runId,
      requestId,
    });
  }

  // 2. Check extraction cache keyed by (postId, promptVersion)
  const cachePromptVersion = `v1+${EXTRACTION_PROMPT_REVISION}`;
  const cachedResults = await Promise.all(
    eligibleItems.map(async (item) => ({
      item,
      cached: await getCachedExtraction(item.post.id, cachePromptVersion),
    })),
  );
  const cachedPoints: PainPointData[] = cachedResults.flatMap(
    (entry) => entry.cached ?? [],
  );
  const itemsToExtract = cachedResults
    .filter((entry) => !entry.cached)
    .map((entry) => entry.item);

  // 3. Format uncached items into a batch payload for AI
  let freshPoints: PainPointData[] = [];
  if (itemsToExtract.length > 0) {
    const batchPayload = itemsToExtract.map((item) => ({
      title: item.post.title,
      selftext: item.post.selftext,
      url: item.post.url,
      author: item.post.author,
      subreddit: item.post.subreddit,
      comments: item.comments.map((comment) => ({ body: comment.body })),
    }));

    const extraction = await runExtractionWithDeadLetter(
      () =>
        extractPainPointsBatch(
          batchPayload,
          customPatterns,
          undefined,
          miningDepth,
          { userId, scraperId },
          customApiKey,
          { throwOnFailure: true },
        ),
      itemsToExtract.map((item) => ({
        userId,
        scraperId,
        workspaceId,
        runId,
        requestId,
        postId: item.post.id,
        subreddit: item.post.subreddit,
        postTitle: item.post.title,
        postUrl: item.post.url,
        payload: buildExtractionFailurePayload(item.post, item.comments),
      })),
    );

    if (extraction.ok && extraction.result) {
      freshPoints = extraction.result;
      await Promise.all(
        itemsToExtract.map(async (item) => {
          const matched = freshPoints.filter(
            (candidate) =>
              candidate.url === item.post.url ||
              (candidate.subreddit &&
                candidate.subreddit.toLowerCase() ===
                  item.post.subreddit.toLowerCase()),
          );
          if (matched.length > 0) {
            await setCachedExtraction(
              item.post.id,
              cachePromptVersion,
              matched,
            );
          }
        }),
      );
    }
  }

  const points = [...cachedPoints, ...freshPoints];
  if (points.length === 0) return 0;

  await applyExtractionQualityGate({ points, runId, scraperId, userId });

  const painPointsToInsert = [];
  const commentsToInsert = [];
  const clusterJobs = [];

  for (const point of points) {
    const matchingItem =
      eligibleItems.find(
        (item) =>
          item.post.url === point.url ||
          item.post.subreddit.toLowerCase() === point.subreddit.toLowerCase(),
      ) || eligibleItems[0];

    const painPointId = crypto.randomUUID();
    const tags: string[] = [];
    if (point.targetUser) {
      tags.push(`persona:${point.targetUser}`);
    }
    if (point.willingnessToPay && point.willingnessToPay !== "unknown") {
      tags.push(`wtp:${point.willingnessToPay}`);
    }
    if (point.competingProducts && point.competingProducts.length > 0) {
      for (const comp of point.competingProducts) {
        tags.push(`competitor:${comp}`);
      }
    }
    if (point.problemCategory) {
      tags.push(`category:${point.problemCategory}`);
    }

    const mergedTriedSolutions = Array.from(
      new Set([
        ...(point.triedSolutions || []),
        ...(point.competingProducts || []),
      ]),
    );

    const explanationParts: string[] = [];
    if (point.confidenceScore !== undefined) {
      explanationParts.push(
        `Confidence: ${(point.confidenceScore * 100).toFixed(0)}%`,
      );
    }
    if (point.targetUser) {
      explanationParts.push(`Persona: ${point.targetUser}`);
    }
    if (point.willingnessToPay && point.willingnessToPay !== "unknown") {
      explanationParts.push(`WTP: ${point.willingnessToPay}`);
    }
    if (point.featureRequested) {
      explanationParts.push(`Feature: ${point.featureRequested}`);
    }
    const verifiedQuoteCount = (point.evidenceQuotes ?? []).filter(
      (quote) => quote.verified,
    ).length;
    if (verifiedQuoteCount > 0) {
      explanationParts.push(`Quotes: ${verifiedQuoteCount} verified`);
    }
    if ((point.counterEvidence ?? []).some((quote) => quote.verified)) {
      explanationParts.push("Counter-evidence: flagged");
    }

    painPointsToInsert.push({
      id: painPointId,
      title: point.title,
      body: point.body,
      score: point.painIntensity,
      urgency: point.urgency,
      monetizationScore: point.monetizationScore,
      marketMaturity: point.marketMaturity,
      budget: point.budget,
      switchingCosts: point.switchingCosts,
      triedSolutions: mergedTriedSolutions,
      userId,
      scraperId,
      subreddit: point.subreddit || matchingItem.post.subreddit,
      postUrl: point.url || matchingItem.post.url,
      flair: matchingItem.post.flair ?? null,
      redditPostId: matchingItem.post.id,
      sourceType:
        matchingItem.post.crosspostParentId ||
        (matchingItem.post.crosspostSubreddits?.length ?? 0) > 1
          ? ("cross_post" as const)
          : ("post" as const),
      author: anonymize
        ? "[Anonymized]"
        : point.author || matchingItem.post.author,
      sentiment: point.sentiment,
      difficulty: point.difficulty,
      commentCount: matchingItem.comments.length,
      mentionCount: 1,
      tags,
      scoreExplanation:
        explanationParts.length > 0 ? explanationParts.join(" | ") : undefined,
      schemaVersion: CURRENT_EXTRACTION_SCHEMA_VERSION,
      promptVersion: point.promptVersion || "v1",
      confidenceScore: point.confidenceScore ?? null,
      problemCategory: point.problemCategory ?? null,
      urgencySignals: point.urgencySignals ?? null,
      postSentiment: point.postSentiment ?? null,
      evidenceQuotes: point.evidenceQuotes ?? [],
      counterEvidence: point.counterEvidence ?? [],
      rawResponse: point.rawResponse ? point.rawResponse.slice(0, 10000) : null,
      originalLanguage: point.originalLanguage || "en",
      workspaceId,
      updatedAt: new Date(),
    });

    const commentRows = matchingItem.comments
      .filter((comment) => {
        const body = cleanCommentBody(comment.body ?? "");
        if (!body) return false;
        const normalized = body.toLowerCase();
        return normalized !== "[deleted]" && normalized !== "[removed]";
      })
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, 12)
      .map((comment) => ({
        id: crypto.randomUUID(),
        body: cleanCommentBody(comment.body),
        author: anonymize ? "[Anonymized]" : comment.author || "unknown",
        score: comment.score ?? 0,
        commentUrl: comment.permalink || null,
        painScore: point.painIntensity ?? 0,
        painPointId,
      }));

    if (commentRows.length > 0) {
      commentsToInsert.push(...commentRows);
    }

    clusterJobs.push(painPointId);
  }

  if (painPointsToInsert.length > 0) {
    await db.insert(painPoint).values(painPointsToInsert);
  }

  if (commentsToInsert.length > 0) {
    await db.insert(painPointComment).values(commentsToInsert);
  }

  for (const painPointId of clusterJobs) {
    void clusterPainPoint(painPointId, userId, workspaceId, customApiKey).catch(
      (err) =>
        logger.error(
          {
            event: "clustering.failed",
            painPointId,
            error: err instanceof Error ? err.message : String(err),
          },
          "Embedding/clustering failed",
        ),
    );
  }

  return points.length;
}

/**
 * Processes a single Reddit post: extracts pain points, saves to DB, and fires off clustering.
 * Returns the number of pain points found.
 */
export async function processSinglePost({
  post,
  comments,
  scraperId,
  userId,
  workspaceId,
  anonymize,
  customPatterns,
  miningDepth,
  customApiKey,
  runId,
  requestId,
}: ProcessSinglePostInput): Promise<number> {
  const shouldProcessWithAi = await claimRedditPostForAiProcessing(
    post.id,
    userId,
  );
  if (!shouldProcessWithAi) {
    return 0;
  }

  const cachePromptVersion = `v1+${EXTRACTION_PROMPT_REVISION}`;
  let points = await getCachedExtraction(post.id, cachePromptVersion);
  if (!points || points.length === 0) {
    const extraction = await runExtractionWithDeadLetter(
      () =>
        extractPainPoints(
          {
            title: post.title,
            selftext: post.selftext,
            url: post.url,
            author: post.author,
            subreddit: post.subreddit,
            comments: comments.map((comment) => ({ body: comment.body })),
          },
          customPatterns,
          undefined, // modelOverride — let depth routing decide
          miningDepth,
          { userId, scraperId },
          customApiKey,
          { throwOnFailure: true },
        ),
      [
        {
          userId,
          scraperId,
          workspaceId,
          runId,
          requestId,
          postId: post.id,
          subreddit: post.subreddit,
          postTitle: post.title,
          postUrl: post.url,
          payload: buildExtractionFailurePayload(post, comments),
        },
      ],
    );

    if (!extraction.ok) return 0;
    points = extraction.result;
    if (!points || points.length === 0) return 0;
    await setCachedExtraction(post.id, cachePromptVersion, points);
  }

  await applyExtractionQualityGate({ points, runId, scraperId, userId });

  const painPointsToInsert = [];
  const commentsToInsert = [];
  const clusterJobs = [];

  for (const point of points) {
    const painPointId = crypto.randomUUID();
    const tags: string[] = [];
    if (point.targetUser) {
      tags.push(`persona:${point.targetUser}`);
    }
    if (point.willingnessToPay && point.willingnessToPay !== "unknown") {
      tags.push(`wtp:${point.willingnessToPay}`);
    }
    if (point.competingProducts && point.competingProducts.length > 0) {
      for (const comp of point.competingProducts) {
        tags.push(`competitor:${comp}`);
      }
    }
    if (point.problemCategory) {
      tags.push(`category:${point.problemCategory}`);
    }

    const mergedTriedSolutions = Array.from(
      new Set([
        ...(point.triedSolutions || []),
        ...(point.competingProducts || []),
      ]),
    );

    const explanationParts: string[] = [];
    if (point.confidenceScore !== undefined) {
      explanationParts.push(
        `Confidence: ${(point.confidenceScore * 100).toFixed(0)}%`,
      );
    }
    if (point.targetUser) {
      explanationParts.push(`Persona: ${point.targetUser}`);
    }
    if (point.willingnessToPay && point.willingnessToPay !== "unknown") {
      explanationParts.push(`WTP: ${point.willingnessToPay}`);
    }
    if (point.featureRequested) {
      explanationParts.push(`Feature: ${point.featureRequested}`);
    }
    const verifiedQuoteCount = (point.evidenceQuotes ?? []).filter(
      (quote) => quote.verified,
    ).length;
    if (verifiedQuoteCount > 0) {
      explanationParts.push(`Quotes: ${verifiedQuoteCount} verified`);
    }
    if ((point.counterEvidence ?? []).some((quote) => quote.verified)) {
      explanationParts.push("Counter-evidence: flagged");
    }

    painPointsToInsert.push({
      id: painPointId,
      title: point.title,
      body: point.body,
      score: point.painIntensity,
      urgency: point.urgency,
      monetizationScore: point.monetizationScore,
      marketMaturity: point.marketMaturity,
      budget: point.budget,
      switchingCosts: point.switchingCosts,
      triedSolutions: mergedTriedSolutions,
      userId,
      scraperId,
      subreddit: post.subreddit,
      postUrl: post.url,
      flair: post.flair ?? null,
      redditPostId: post.id,
      sourceType:
        post.crosspostParentId || (post.crosspostSubreddits?.length ?? 0) > 1
          ? ("cross_post" as const)
          : ("post" as const),
      author: anonymize ? "[Anonymized]" : post.author,
      sentiment: point.sentiment,
      difficulty: point.difficulty,
      commentCount: comments.length,
      mentionCount: 1,
      tags,
      scoreExplanation:
        explanationParts.length > 0 ? explanationParts.join(" | ") : undefined,
      schemaVersion: CURRENT_EXTRACTION_SCHEMA_VERSION,
      promptVersion: point.promptVersion || "v1",
      confidenceScore: point.confidenceScore ?? null,
      problemCategory: point.problemCategory ?? null,
      urgencySignals: point.urgencySignals ?? null,
      postSentiment: point.postSentiment ?? null,
      evidenceQuotes: point.evidenceQuotes ?? [],
      counterEvidence: point.counterEvidence ?? [],
      rawResponse: point.rawResponse ? point.rawResponse.slice(0, 10000) : null,
      originalLanguage: point.originalLanguage || "en",
      workspaceId,
      updatedAt: new Date(),
    });

    const commentRows = comments
      .filter((comment) => {
        const body = cleanCommentBody(comment.body ?? "");
        if (!body) return false;
        const normalized = body.toLowerCase();
        return normalized !== "[deleted]" && normalized !== "[removed]";
      })
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, 12)
      .map((comment) => ({
        id: crypto.randomUUID(),
        body: cleanCommentBody(comment.body),
        author: anonymize ? "[Anonymized]" : comment.author || "unknown",
        score: comment.score ?? 0,
        commentUrl: comment.permalink || null,
        painScore: point.painIntensity ?? 0,
        painPointId,
      }));

    if (commentRows.length > 0) {
      commentsToInsert.push(...commentRows);
    }

    clusterJobs.push(painPointId);
  }

  if (painPointsToInsert.length > 0) {
    await db.insert(painPoint).values(painPointsToInsert);
  }

  if (commentsToInsert.length > 0) {
    await db.insert(painPointComment).values(commentsToInsert);
  }

  for (const painPointId of clusterJobs) {
    void clusterPainPoint(painPointId, userId, workspaceId, customApiKey).catch(
      (err) =>
        logger.error(
          {
            event: "clustering.failed",
            painPointId,
            error: err instanceof Error ? err.message : String(err),
          },
          "Embedding/clustering failed",
        ),
    );
  }

  return points.length;
}
