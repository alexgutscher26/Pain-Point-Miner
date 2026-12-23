import { db } from "@/lib/db";
import { extractionFailures } from "@/lib/db/schema";
import { logger } from "@/lib/logger";
import { getActiveRequestId } from "@/lib/request-context";
import { incrementCounter, observeHistogram } from "@/lib/metrics";

export const DEFAULT_MAX_EXTRACTION_RETRIES = 3;
export const DEFAULT_RETRY_BASE_DELAY_MS = 500;
const MAX_ERROR_LENGTH = 2000;
const MAX_POST_TEXT_LENGTH = 4000;
const MAX_COMMENT_LENGTH = 1000;
const MAX_COMMENTS = 10;

export type ExtractionFailureContext = {
  userId: string;
  scraperId: string;
  workspaceId?: string | null;
  runId?: string | null;
  requestId?: string | null;
  postId?: string | null;
  subreddit?: string | null;
  postTitle?: string | null;
  postUrl?: string | null;
  payload?: Record<string, unknown> | null;
};

export type ExtractionRetryOptions = {
  /** Retries after the first attempt (default 3, so up to 4 attempts). */
  maxRetries?: number;
  /** Base backoff delay; retry N waits base * 2^(N-1). */
  baseDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
};

export type ExtractionRetryResult<T> =
  | { ok: true; result: T; attempts: number }
  | {
      ok: false;
      attempts: number;
      errorMessage: string;
      failureIds: string[];
    };

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.floor(parsed);
}

function errorMessageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Unknown error";
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Build a bounded copy of a post and its comments for dead-letter replay.
 */
export function buildExtractionFailurePayload(
  post: {
    id?: string;
    title?: string;
    selftext?: string;
    url?: string;
    author?: string;
    subreddit?: string;
  },
  comments: Array<{ body?: string }> = [],
): Record<string, unknown> {
  return {
    post: {
      id: post.id ?? null,
      title: post.title ?? "",
      selftext: (post.selftext ?? "").slice(0, MAX_POST_TEXT_LENGTH),
      url: post.url ?? "",
      author: post.author ?? "",
      subreddit: post.subreddit ?? "",
    },
    comments: comments.slice(0, MAX_COMMENTS).map((comment) => ({
      body: (comment.body ?? "").slice(0, MAX_COMMENT_LENGTH),
    })),
  };
}

/**
 * Persist one failed extraction to `extraction_failures`. Never throws.
 */
export async function recordExtractionFailure(
  input: ExtractionFailureContext & {
    errorMessage: string;
    attemptCount: number;
  },
): Promise<string | null> {
  const id = crypto.randomUUID();
  try {
    await db.insert(extractionFailures).values({
      id,
      userId: input.userId,
      scraperId: input.scraperId,
      workspaceId: input.workspaceId ?? null,
      runId: input.runId ?? null,
      requestId: input.requestId ?? getActiveRequestId() ?? null,
      postId: input.postId ?? null,
      subreddit: input.subreddit ?? null,
      postTitle: input.postTitle ?? null,
      postUrl: input.postUrl ?? null,
      payload: input.payload ?? null,
      errorMessage: input.errorMessage.slice(0, MAX_ERROR_LENGTH),
      attemptCount: input.attemptCount,
      status: "pending",
      updatedAt: new Date(),
    });
    return id;
  } catch (error) {
    logger.error(
      {
        event: "extraction.dead_letter_failed",
        error: errorMessageOf(error),
        postId: input.postId ?? null,
        runId: input.runId ?? null,
      },
      "Failed to record extraction failure",
    );
    return null;
  }
}

/**
 * Run an AI extraction attempt with exponential-backoff retries. After the
 * final retry fails, every failed post is moved to `extraction_failures` and
 * the caller gets `{ ok: false }` so the mining run can continue.
 */
export async function runExtractionWithDeadLetter<T>(
  attempt: (attemptNumber: number) => Promise<T>,
  contexts: ExtractionFailureContext[],
  options: ExtractionRetryOptions = {},
): Promise<ExtractionRetryResult<T>> {
  const maxRetries = Math.max(
    0,
    options.maxRetries ??
      envInt("EXTRACTION_MAX_RETRIES", DEFAULT_MAX_EXTRACTION_RETRIES),
  );
  const baseDelay = Math.max(
    0,
    options.baseDelayMs ??
      envInt("EXTRACTION_RETRY_BASE_DELAY_MS", DEFAULT_RETRY_BASE_DELAY_MS),
  );
  const sleep = options.sleep ?? defaultSleep;
  const totalAttempts = maxRetries + 1;
  const primary = contexts[0];
  const requestId = primary?.requestId ?? getActiveRequestId() ?? null;
  let lastError: unknown;

  for (let attemptNumber = 1; attemptNumber <= totalAttempts; attemptNumber++) {
    const startedAt = Date.now();
    try {
      if (attemptNumber > 1) {
        logger.warn(
          {
            event: "extraction.retry",
            attempt: attemptNumber,
            totalAttempts,
            runId: primary?.runId ?? null,
            postId: primary?.postId ?? null,
            error: errorMessageOf(lastError),
          },
          "Retrying failed AI extraction",
        );
      }
      const result = await attempt(attemptNumber);
      observeHistogram(
        "pain_point_miner_extraction_duration_ms",
        Date.now() - startedAt,
      );
      incrementCounter("pain_point_miner_extraction_attempts_total", {
        result: "success",
      });
      if (attemptNumber > 1) {
        logger.info(
          {
            event: "extraction.retry_succeeded",
            attempts: attemptNumber,
            runId: primary?.runId ?? null,
            postId: primary?.postId ?? null,
          },
          "AI extraction succeeded after retry",
        );
      }
      return { ok: true, result, attempts: attemptNumber };
    } catch (error) {
      lastError = error;
      observeHistogram(
        "pain_point_miner_extraction_duration_ms",
        Date.now() - startedAt,
      );
      incrementCounter("pain_point_miner_extraction_attempts_total", {
        result: "failure",
      });
      logger.warn(
        {
          event: "extraction.attempt_failed",
          attempt: attemptNumber,
          totalAttempts,
          runId: primary?.runId ?? null,
          postId: primary?.postId ?? null,
          subreddit: primary?.subreddit ?? null,
          error: errorMessageOf(error),
        },
        "AI extraction attempt failed",
      );
      if (attemptNumber < totalAttempts) {
        const delayMs = baseDelay * 2 ** (attemptNumber - 1);
        if (delayMs > 0) {
          await sleep(delayMs);
        }
      }
    }
  }

  const errorMessage = errorMessageOf(lastError).slice(0, MAX_ERROR_LENGTH);
  const failureIds: string[] = [];
  for (const context of contexts) {
    const failureId = await recordExtractionFailure({
      ...context,
      requestId,
      errorMessage,
      attemptCount: totalAttempts,
    });
    if (failureId) failureIds.push(failureId);
  }

  logger.error(
    {
      event: "extraction.dead_lettered",
      attempts: totalAttempts,
      failureCount: failureIds.length,
      runId: primary?.runId ?? null,
      postId: primary?.postId ?? null,
      error: errorMessage,
    },
    "AI extraction moved to dead-letter queue",
  );

  return {
    ok: false,
    attempts: totalAttempts,
    errorMessage,
    failureIds,
  };
}
