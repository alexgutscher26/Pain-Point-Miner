import type { RedditPost } from "@/lib/reddit";
import { getTimeWindowAgeSeconds, type TimeWindow } from "@/lib/time-window";
import {
  dedupeAndMergeCrossposts,
  filterPostsForIngest,
  type PostIngestFilterOptions,
} from "@/lib/reddit/post-filters";

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Unknown error";
}

export function dedupePosts(posts: RedditPost[]): RedditPost[] {
  return dedupeAndMergeCrossposts(posts);
}

export function cleanCommentBody(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/^["'`]+|["'`]+$/g, "")
    .trim();
}

export function calculatePostQualityScore(post: RedditPost): number {
  let score = 0.7;
  const body = (post.selftext || "").toLowerCase();

  // Low engagement penalty
  if (post.score < 5 && post.num_comments < 10) score -= 0.2;

  // High engagement boost
  if (post.score > 100 || post.num_comments > 50) score += 0.2;

  // Awards indicate strong community validation.
  const awards = post.awards ?? 0;
  if (awards >= 5) score += 0.15;
  else if (awards > 0) score += 0.08;

  // Link post penalty if the body is very sparse
  if (post.is_self === false && body.length < 50) score -= 0.3;

  return Math.max(0, Math.min(1.0, Number(score.toFixed(2))));
}

export type TimeQualityFilterOptions = PostIngestFilterOptions & {
  /** Skip link posts that have no body text. Defaults to true. */
  skipLinkOnlyPosts?: boolean;
};

export function filterPostsByTimeAndQuality(
  posts: RedditPost[],
  timeWindow: TimeWindow,
  options: TimeQualityFilterOptions = {},
): { filteredPosts: RedditPost[]; postsSkipped: number } {
  const nowSeconds = Math.floor(Date.now() / 1_000);
  const oldestAllowedUtc = nowSeconds - getTimeWindowAgeSeconds(timeWindow);
  const timeFiltered = posts.filter(
    (post) => post.created_utc >= oldestAllowedUtc,
  );

  const ingestFiltered = filterPostsForIngest(timeFiltered, {
    flairs: options.flairs,
    botAccountFilter: options.botAccountFilter,
    botAccountAllowlist: options.botAccountAllowlist,
    skipEmptyLinkPosts: options.skipLinkOnlyPosts !== false,
  });

  const preFiltered = ingestFiltered.posts.filter((post) => {
    // Skip removed/deleted content
    const body = (post.selftext || "").toLowerCase();
    if (body === "[removed]" || body === "[deleted]") return false;
    return true;
  });

  const postsSkipped = timeFiltered.length - preFiltered.length;
  return { filteredPosts: preFiltered, postsSkipped };
}
