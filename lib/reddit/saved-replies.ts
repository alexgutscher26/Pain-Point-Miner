import type { RedditComment } from "./types";
import {
  getKnownBotAccounts,
  isBotAuthor,
  type BotFilterOptions,
} from "./post-filters";

export const DEFAULT_SAVED_REPLY_MIN_SCORE = 2;
export const DEFAULT_SAVED_REPLIES_PER_POST = 5;
const MAX_SAVED_REPLY_BODY_LENGTH = 4000;

export type SavedReplyCandidate = {
  postId: string;
  subreddit: string;
  commentId: string;
  parentId: string | null;
  body: string;
  author: string;
  score: number;
  permalink: string;
  depth: number;
  createdUtc: number;
};

export type SavedReplySelectionOptions = BotFilterOptions & {
  minScore?: number;
  perPostLimit?: number;
};

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.floor(parsed);
}

export function getSavedReplyMinScore(): number {
  return Math.max(
    0,
    envInt("SAVED_REPLIES_MIN_SCORE", DEFAULT_SAVED_REPLY_MIN_SCORE),
  );
}

export function getSavedRepliesPerPost(): number {
  return Math.max(
    1,
    Math.min(
      25,
      envInt("SAVED_REPLIES_PER_POST", DEFAULT_SAVED_REPLIES_PER_POST),
    ),
  );
}

export function isSavedRepliesEnabled(): boolean {
  return process.env.SAVED_REPLIES_ENABLED !== "false";
}

function cleanReplyBody(body: string | null | undefined): string {
  return (body ?? "").replace(/\s+/g, " ").trim();
}

function isLowValueBody(body: string): boolean {
  const normalized = body.toLowerCase();
  return (
    normalized === "[deleted]" ||
    normalized === "[removed]" ||
    normalized.length < 12
  );
}

/**
 * Collects the top-voted comment threads for a post as first-class saved
 * reply entities. Filters deleted/removed bodies and bot comments.
 */
export function extractTopVotedReplies(
  postId: string,
  subreddit: string,
  comments: Array<Partial<RedditComment>>,
  options: SavedReplySelectionOptions = {},
): SavedReplyCandidate[] {
  const minScore =
    options.minScore !== undefined
      ? Math.max(0, Math.floor(options.minScore))
      : getSavedReplyMinScore();
  const perPostLimit =
    options.perPostLimit !== undefined
      ? Math.max(1, Math.min(25, Math.floor(options.perPostLimit)))
      : getSavedRepliesPerPost();
  const botFilterEnabled = options.botAccountFilter !== false;
  const knownBots = getKnownBotAccounts(options.botAccountAllowlist);

  const seenCommentIds = new Set<string>();
  const candidates: SavedReplyCandidate[] = [];

  for (const comment of comments) {
    const commentId = (comment.id ?? "").trim();
    const body = cleanReplyBody(comment.body);
    if (!commentId || !body || isLowValueBody(body)) continue;
    if (seenCommentIds.has(commentId)) continue;
    if (botFilterEnabled && isBotAuthor(comment.author, { knownBots })) {
      continue;
    }
    const score = Number(comment.score ?? 0) || 0;
    if (score < minScore) continue;

    seenCommentIds.add(commentId);
    candidates.push({
      postId,
      subreddit,
      commentId,
      parentId: comment.parent_id ?? null,
      body: body.slice(0, MAX_SAVED_REPLY_BODY_LENGTH),
      author: comment.author?.trim() || "unknown",
      score,
      permalink: comment.permalink || "",
      depth: Math.max(0, Number(comment.depth ?? 0) || 0),
      createdUtc:
        Number(comment.created_utc ?? 0) || Math.floor(Date.now() / 1000),
    });
  }

  return candidates
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.depth !== b.depth) return a.depth - b.depth;
      return b.createdUtc - a.createdUtc;
    })
    .slice(0, perPostLimit);
}

/** Convenience wrapper to decide whether saved-reply collection is on. */
export function shouldCollectSavedReplies(flag?: boolean | null): boolean {
  if (flag === false) return false;
  return isSavedRepliesEnabled();
}
