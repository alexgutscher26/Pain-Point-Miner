import { fetchRedditResponse } from "./oauth";
import { logger } from "@/lib/logger";

export const DEFAULT_MIN_POSTS_PER_DAY = 5;
const DAY_SECONDS = 24 * 60 * 60;

export type SubredditHealth = {
  subreddit: string;
  checked: boolean;
  postsLast24h: number;
  postsPerDay: number;
  minPostsPerDay: number;
  lowActivity: boolean;
  error?: string;
};

export type SubredditHealthOptions = {
  minPostsPerDay?: number;
  now?: Date;
};

function cleanSubredditName(subreddit: string): string {
  return subreddit.replace(/^r\//i, "").trim();
}

export function getMinPostsPerDay(): number {
  const raw = process.env.SUBREDDIT_MIN_POSTS_PER_DAY;
  if (raw === undefined || raw === "") return DEFAULT_MIN_POSTS_PER_DAY;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0
    ? parsed
    : DEFAULT_MIN_POSTS_PER_DAY;
}

/**
 * Estimates recent subreddit activity from the newest 100 submissions and
 * warns when the community has fewer than `minPostsPerDay` posts per day.
 * Network failures are treated as unknown health instead of blocking a scan.
 */
export async function checkSubredditHealth(
  subreddit: string,
  options: SubredditHealthOptions = {},
): Promise<SubredditHealth> {
  const clean = cleanSubredditName(subreddit);
  const minPostsPerDay = options.minPostsPerDay ?? getMinPostsPerDay();
  const now = options.now ?? new Date();

  const unknown = (error?: string): SubredditHealth => ({
    subreddit: clean,
    checked: false,
    postsLast24h: 0,
    postsPerDay: 0,
    minPostsPerDay,
    lowActivity: false,
    ...(error ? { error } : {}),
  });

  if (
    !clean ||
    clean.toLowerCase() === "all" ||
    clean.includes("+") ||
    !/^[A-Za-z0-9_]{2,24}$/.test(clean)
  ) {
    return unknown();
  }

  try {
    const url = `https://www.reddit.com/r/${clean}/new.json?limit=100`;
    const response = await fetchRedditResponse(url);
    if (!response.ok) {
      return unknown(`HTTP ${response.status}`);
    }
    const data = (await response.json()) as {
      data?: { children?: Array<{ data?: { created_utc?: number } }> };
    };
    const children = data?.data?.children ?? [];
    if (children.length === 0) {
      return {
        subreddit: clean,
        checked: true,
        postsLast24h: 0,
        postsPerDay: 0,
        minPostsPerDay,
        lowActivity: minPostsPerDay > 0,
      };
    }

    const cutoff = Math.floor(now.getTime() / 1000) - DAY_SECONDS;
    const postsLast24h = children.filter((child) => {
      const created = child?.data?.created_utc;
      return typeof created === "number" && created >= cutoff;
    }).length;

    // The listing caps at 100 posts, so this is a lower-bound estimate.
    const postsPerDay = postsLast24h;

    return {
      subreddit: clean,
      checked: true,
      postsLast24h,
      postsPerDay,
      minPostsPerDay,
      lowActivity: postsPerDay < minPostsPerDay,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.warn(
      {
        event: "reddit.health_check_failed",
        subreddit: clean,
        error: message,
      },
      "Subreddit health check failed",
    );
    return unknown(message);
  }
}

export async function checkSubredditsHealth(
  subreddits: string[],
  options: SubredditHealthOptions = {},
): Promise<SubredditHealth[]> {
  const unique = Array.from(
    new Set(subreddits.map(cleanSubredditName).filter(Boolean)),
  );
  return Promise.all(
    unique.map((subreddit) => checkSubredditHealth(subreddit, options)),
  );
}
