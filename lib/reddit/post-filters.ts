import type { RedditPost } from "./types";

/**
 * Known bot accounts that are always filtered out when the bot filter is on.
 * The env var `BOT_ACCOUNT_ALLOWLIST` adds more known bot usernames.
 */
export const KNOWN_BOT_ACCOUNTS = new Set([
  "automoderator",
  "auto_moderator",
  "remindmebot",
  "savevideobot",
  "gifv-bot",
  "b0trank",
  "sneakpeekbot",
  "repostsleuthbot",
  "westworld_bot",
  "tweettranscriberbot",
  "metricbot",
  "totesmessenger",
  "sub_doesnt_exist_bot",
  "haikusbot",
  "converter-bot",
  "linkifybot",
  "wikitextbot",
  "yellowstoner_bot",
]);

const BOT_AUTHOR_PATTERN =
  /(?:^|[-_])bot(?:[-_]?\d+)?$|^bot\d+$|^automod(?:erator)?$/i;
const BOT_AUTHOR_PREFIX_PATTERN = /^(?:bot|automod)[-_]/i;
const BOT_FLAIR_PATTERN =
  /^(?:bot|automod|automated|automoderator|moderator|mod\s*post|modpost|sitewide|system)$/i;

export type BotFilterOptions = {
  /** When false, bot posts are kept. Defaults to enabled. */
  botAccountFilter?: boolean;
  /** Extra bot usernames to exclude, merged with `BOT_ACCOUNT_ALLOWLIST`. */
  botAccountAllowlist?: string[];
};

export type PostIngestFilterOptions = BotFilterOptions & {
  /** Only keep posts whose flair matches one of these values. */
  flairs?: string[];
  /** Skip link posts that have no body text. Defaults to enabled. */
  skipEmptyLinkPosts?: boolean;
};

export type PostIngestFilterResult = {
  posts: RedditPost[];
  skippedBots: number;
  skippedByFlair: number;
  skippedLinkOnly: number;
};

function uniqueStrings(values: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const clean = value?.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }
  return result;
}

export function parseFlairList(input: unknown): string[] {
  if (Array.isArray(input)) {
    return uniqueStrings(
      input.map((value) => (typeof value === "string" ? value : String(value))),
    );
  }
  if (typeof input !== "string") return [];
  return uniqueStrings(input.split(","));
}

export function parseBotAccountAllowlist(
  input?: string[] | string | null,
): string[] {
  const fromInput = Array.isArray(input)
    ? input
    : typeof input === "string"
      ? input.split(",")
      : [];
  const fromEnv = (process.env.BOT_ACCOUNT_ALLOWLIST ?? "").split(",");
  return uniqueStrings([...fromInput, ...fromEnv]).map((name) =>
    name.replace(/^\/?u\//i, "").toLowerCase(),
  );
}

export function getKnownBotAccounts(extra?: string[]): Set<string> {
  return new Set([...KNOWN_BOT_ACCOUNTS, ...parseBotAccountAllowlist(extra)]);
}

export function isBotAuthor(
  author: string | null | undefined,
  options: Pick<BotFilterOptions, "botAccountAllowlist"> & {
    knownBots?: Set<string>;
  } = {},
): boolean {
  const clean = (author ?? "")
    .trim()
    .replace(/^\/?u\//i, "")
    .toLowerCase();
  if (!clean) return false;
  const known =
    options.knownBots ?? getKnownBotAccounts(options.botAccountAllowlist);
  if (known.has(clean)) return true;
  if (BOT_AUTHOR_PATTERN.test(clean)) return true;
  if (BOT_AUTHOR_PREFIX_PATTERN.test(clean)) return true;
  return false;
}

export function isBotFlair(flair: string | null | undefined): boolean {
  const clean = (flair ?? "").trim();
  if (!clean) return false;
  return BOT_FLAIR_PATTERN.test(clean);
}

export function isBotPost(
  post: Pick<RedditPost, "author" | "flair">,
  options: Pick<BotFilterOptions, "botAccountAllowlist"> & {
    knownBots?: Set<string>;
  } = {},
): boolean {
  return isBotAuthor(post.author, options) || isBotFlair(post.flair);
}

export function matchesFlairFilter(
  post: Pick<RedditPost, "flair">,
  flairs?: string[] | null,
): boolean {
  const wanted = uniqueStrings(flairs ?? []).map((flair) =>
    flair.toLowerCase(),
  );
  if (wanted.length === 0) return true;
  const flair = (post.flair ?? "").trim().toLowerCase();
  if (!flair) return false;
  return wanted.includes(flair);
}

/** A link post (is_self === false) with no body text has low extraction value. */
export function isLinkOnlyPost(post: Pick<RedditPost, "is_self" | "selftext">) {
  return post.is_self === false && (post.selftext ?? "").trim().length === 0;
}

export function filterPostsForIngest(
  posts: RedditPost[],
  options: PostIngestFilterOptions = {},
): PostIngestFilterResult {
  const flairs = parseFlairList(options.flairs ?? []);
  const botFilterEnabled = options.botAccountFilter !== false;
  const skipEmptyLinkPosts = options.skipEmptyLinkPosts !== false;
  const knownBots = getKnownBotAccounts(options.botAccountAllowlist);

  let skippedBots = 0;
  let skippedByFlair = 0;
  let skippedLinkOnly = 0;
  const kept: RedditPost[] = [];

  for (const post of posts) {
    if (botFilterEnabled && isBotPost(post, { knownBots })) {
      skippedBots += 1;
      continue;
    }
    if (flairs.length > 0 && !matchesFlairFilter(post, flairs)) {
      skippedByFlair += 1;
      continue;
    }
    if (skipEmptyLinkPosts && isLinkOnlyPost(post)) {
      skippedLinkOnly += 1;
      continue;
    }
    kept.push(post);
  }

  return { posts: kept, skippedBots, skippedByFlair, skippedLinkOnly };
}

function normalizeUrlKey(url: string | undefined): string {
  const raw = (url ?? "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    const path = parsed.pathname.replace(/\/+$/, "").toLowerCase();
    return `${host}${path}${parsed.search}`;
  } catch {
    return raw.toLowerCase();
  }
}

/**
 * Returns a stable identity for cross-post grouping. Uses the cross-post
 * parent when present, then the link URL, then author + normalized title.
 */
export function getCrosspostGroupKey(
  post: Pick<
    RedditPost,
    "id" | "crosspostParentId" | "is_self" | "url" | "title" | "author"
  >,
): string | null {
  if (post.crosspostParentId) {
    return `crosspost:${post.crosspostParentId.replace(/^t3_/, "")}`;
  }
  const author = (post.author ?? "").trim().toLowerCase();
  const title = (post.title ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  if (post.url) {
    const urlKey = normalizeUrlKey(post.url);
    // Require the same title too, so unrelated posts linking one URL stay separate.
    if (urlKey && title) return `url:${urlKey}|title:${title}`;
  }
  if (title && author && author !== "unknown" && author !== "[deleted]") {
    return `author-title:${author}:${title}`;
  }
  return null;
}

function mergeCrosspost(
  existing: RedditPost,
  incoming: RedditPost,
): RedditPost {
  const subreddits = uniqueStrings([
    existing.subreddit,
    ...(existing.crosspostSubreddits ?? []),
    incoming.subreddit,
    ...(incoming.crosspostSubreddits ?? []),
  ]);
  const merged: RedditPost = {
    ...existing,
    crosspostParentId: existing.crosspostParentId ?? incoming.crosspostParentId,
    crosspostSubreddits:
      subreddits.length > 1 ? subreddits : existing.crosspostSubreddits,
    isCrosspost: Boolean(
      existing.isCrosspost ||
      incoming.isCrosspost ||
      existing.crosspostParentId ||
      incoming.crosspostParentId ||
      subreddits.length > 1,
    ),
    score: Math.max(existing.score ?? 0, incoming.score ?? 0),
    num_comments: Math.max(
      existing.num_comments ?? 0,
      incoming.num_comments ?? 0,
    ),
    awards: Math.max(existing.awards ?? 0, incoming.awards ?? 0),
    flair: existing.flair || incoming.flair,
    selftext:
      (incoming.selftext ?? "").length > (existing.selftext ?? "").length
        ? incoming.selftext
        : existing.selftext,
  };
  return merged;
}

/**
 * De-duplicates posts and merges cross-posts that appear in multiple
 * subreddits into one canonical post. Subreddit IDs are collected on the
 * merged post so downstream analytics keep the source communities.
 */
export function dedupeAndMergeCrossposts(posts: RedditPost[]): RedditPost[] {
  const result: RedditPost[] = [];
  const keyToIndex = new Map<string, number>();

  const registerKeys = (post: RedditPost, index: number) => {
    keyToIndex.set(`id:${post.id}`, index);
    keyToIndex.set(`crosspost:${post.id.replace(/^t3_/, "")}`, index);
    const groupKey = getCrosspostGroupKey(post);
    if (groupKey) keyToIndex.set(groupKey, index);
    if (post.crosspostParentId) {
      keyToIndex.set(
        `crosspost:${post.crosspostParentId.replace(/^t3_/, "")}`,
        index,
      );
    }
  };

  for (const post of posts) {
    const copy: RedditPost = {
      ...post,
      ...(post.crosspostSubreddits
        ? { crosspostSubreddits: [...post.crosspostSubreddits] }
        : {}),
    };
    const groupKey = getCrosspostGroupKey(copy);
    const candidates = [
      `id:${copy.id}`,
      `crosspost:${copy.id.replace(/^t3_/, "")}`,
      copy.crosspostParentId
        ? `crosspost:${copy.crosspostParentId.replace(/^t3_/, "")}`
        : null,
      groupKey,
    ].filter((value): value is string => Boolean(value));

    let existingIndex: number | undefined;
    for (const candidate of candidates) {
      const found = keyToIndex.get(candidate);
      if (found !== undefined) {
        existingIndex = found;
        break;
      }
    }

    if (existingIndex !== undefined) {
      result[existingIndex] = mergeCrosspost(result[existingIndex], copy);
      registerKeys(result[existingIndex], existingIndex);
      registerKeys(copy, existingIndex);
      continue;
    }

    const index = result.length;
    result.push(copy);
    registerKeys(copy, index);
  }

  return result;
}
