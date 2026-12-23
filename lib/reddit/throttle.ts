import { db } from "../db";
import { redditRateLimitLog } from "../db/schema";
import { logger } from "@/lib/logger";

const ENV_UA = process.env.REDDIT_USER_AGENT;

/** Pool of browser-realistic User-Agents. Updated for March 2026. */
export const UA_POOL = [
  ...(ENV_UA ? [ENV_UA] : []),
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.7; rv:140.0) Gecko/20100101 Firefox/140.0",
].filter(Boolean) as string[];

export function getRandomUA() {
  return UA_POOL[Math.floor(Math.random() * UA_POOL.length)] ?? "Threddiq/1.0";
}

/** The currently active User-Agent string for the current execution instance. */
export let currentUA = getRandomUA();

/** Switches to a different UA from the pool. */
export function rotateUA() {
  const others = UA_POOL.filter((ua) => ua !== currentUA);
  const pool = others.length > 0 ? others : UA_POOL;
  currentUA = pool[Math.floor(Math.random() * pool.length)] ?? getRandomUA();
  return currentUA;
}

/** Extracts subreddit name from a Reddit URL. */
export function getSubredditFromUrl(url: string): string | null {
  const match = url.match(/\/r\/([^/?]+)/);
  return match ? match[1] : null;
}

/** Logs a rate limit or block event to the database. */
export async function logRateLimitEvent(
  url: string,
  statusCode: number,
  headers?: Headers,
  errorText?: string,
) {
  const subreddit = getSubredditFromUrl(url);
  const uaUsed = currentUA;

  let retryAfter: number | undefined;
  if (headers?.has("retry-after")) {
    retryAfter = parseInt(headers.get("retry-after") || "0", 10);
  }

  try {
    await db.insert(redditRateLimitLog).values({
      id: crypto.randomUUID(),
      subreddit,
      userAgent: uaUsed,
      url,
      statusCode,
      retryAfter,
      error: errorText,
    });
  } catch (dbErr) {
    logger.error(
      {
        event: "reddit.rate_limit_log_failed",
        error: dbErr instanceof Error ? dbErr.message : String(dbErr),
      },
      "Failed to log rate limit to DB",
    );
  }

  logger.warn(
    {
      event: "reddit.rate_limit",
      statusCode,
      subreddit,
      retryAfter: retryAfter ?? null,
      url,
    },
    "Reddit rate-limit response logged",
  );
}
