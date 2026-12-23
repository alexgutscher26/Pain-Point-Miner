import { afterEach, describe, expect, it, vi } from "vitest";

const { fetchRedditResponseMock } = vi.hoisted(() => ({
  fetchRedditResponseMock: vi.fn(),
}));

vi.mock("@/lib/reddit/oauth", () => ({
  fetchRedditResponse: fetchRedditResponseMock,
}));

import {
  dedupeAndMergeCrossposts,
  filterPostsForIngest,
  isBotPost,
  isLinkOnlyPost,
  matchesFlairFilter,
  parseFlairList,
} from "@/lib/reddit/post-filters";
import {
  checkSubredditHealth,
  checkSubredditsHealth,
} from "@/lib/reddit/health";
import { extractTopVotedReplies } from "@/lib/reddit/saved-replies";
import { calculatePostQualityScore } from "@/lib/mining/discovery";
import { scoreRedditPostRelevance } from "@/lib/reddit/ranking";
import type { RedditPost } from "@/lib/reddit/types";

function makePost(overrides: Partial<RedditPost> = {}): RedditPost {
  return {
    id: "p1",
    title: "How do I stop manually exporting CSV files?",
    selftext: "Every week I copy data out of our tool and it breaks.",
    author: "alice",
    score: 25,
    subreddit: "saas",
    url: "https://reddit.com/r/saas/comments/p1",
    num_comments: 8,
    created_utc: 1_700_000_000,
    is_self: true,
    ...overrides,
  };
}

afterEach(() => {
  vi.clearAllMocks();
  delete process.env.BOT_ACCOUNT_ALLOWLIST;
  delete process.env.SAVED_REPLIES_MIN_SCORE;
  delete process.env.SAVED_REPLIES_PER_POST;
});

describe("flair filtering", () => {
  it("parses comma lists and de-duplicates case-insensitively", () => {
    expect(parseFlairList("Question, Help Needed, question ")).toEqual([
      "Question",
      "Help Needed",
    ]);
  });

  it("only keeps posts with matching flairs", () => {
    const posts = [
      makePost({ id: "a", flair: "Question" }),
      makePost({ id: "b", flair: "Help Needed" }),
      makePost({ id: "c", flair: "Showcase" }),
      makePost({ id: "d" }),
    ];
    expect(matchesFlairFilter(posts[0], ["question"])).toBe(true);
    expect(matchesFlairFilter(posts[3], ["Question"])).toBe(false);
    const result = filterPostsForIngest(posts, {
      flairs: ["Question", "Help Needed"],
    });
    expect(result.posts.map((p) => p.id)).toEqual(["a", "b"]);
    expect(result.skippedByFlair).toBe(2);
  });
});

describe("link-only domain filter", () => {
  it("detects link posts with no body text", () => {
    expect(isLinkOnlyPost(makePost({ is_self: false, selftext: "" }))).toBe(
      true,
    );
    expect(isLinkOnlyPost(makePost({ is_self: false, selftext: "   " }))).toBe(
      true,
    );
    expect(
      isLinkOnlyPost(makePost({ is_self: false, selftext: "Some context" })),
    ).toBe(false);
    expect(isLinkOnlyPost(makePost({ is_self: true, selftext: "" }))).toBe(
      false,
    );
  });

  it("skips link-only posts unless disabled", () => {
    const posts = [
      makePost({ id: "self", is_self: true, selftext: "" }),
      makePost({ id: "link", is_self: false, selftext: "" }),
    ];
    const filtered = filterPostsForIngest(posts);
    expect(filtered.posts.map((p) => p.id)).toEqual(["self"]);
    expect(filtered.skippedLinkOnly).toBe(1);

    const keptAll = filterPostsForIngest(posts, { skipEmptyLinkPosts: false });
    expect(keptAll.posts).toHaveLength(2);
  });
});

describe("bot account filter", () => {
  it("flags known bots, bot-like authors, and bot flairs", () => {
    expect(isBotPost(makePost({ author: "AutoModerator" }))).toBe(true);
    expect(isBotPost(makePost({ author: "pricing_bot" }))).toBe(true);
    expect(isBotPost(makePost({ author: "realuser", flair: "Bot" }))).toBe(
      true,
    );
    expect(isBotPost(makePost({ author: "realuser", flair: "Question" }))).toBe(
      false,
    );
    expect(isBotPost(makePost({ author: "talbot" }))).toBe(false);
    expect(isBotPost(makePost({ author: "robot" }))).toBe(false);
    expect(isBotPost(makePost({ author: "abbot" }))).toBe(false);
    expect(isBotPost(makePost({ author: "realuser", flair: "Meta" }))).toBe(
      false,
    );
    expect(
      isBotPost(makePost({ author: "realuser", flair: "Announcement" })),
    ).toBe(false);
  });

  it("supports an env allowlist of extra bot accounts", () => {
    process.env.BOT_ACCOUNT_ALLOWLIST = "spam_helper, u/Noise_Account";
    expect(isBotPost(makePost({ author: "spam_helper" }))).toBe(true);
    expect(isBotPost(makePost({ author: "Noise_Account" }))).toBe(true);
  });

  it("can be disabled and reports skipped bots", () => {
    const posts = [
      makePost({ id: "human", author: "alice" }),
      makePost({ id: "bot", author: "AutoModerator" }),
    ];
    expect(filterPostsForIngest(posts).posts.map((p) => p.id)).toEqual([
      "human",
    ]);
    expect(filterPostsForIngest(posts).skippedBots).toBe(1);
    expect(
      filterPostsForIngest(posts, { botAccountFilter: false }).posts,
    ).toHaveLength(2);
  });
});

describe("cross-post dedupe and merge", () => {
  it("merges the same URL across subreddits into one post", () => {
    const postA = makePost({
      id: "a1",
      subreddit: "saas",
      url: "https://example.com/blog/tool?utm=1",
      score: 10,
      num_comments: 4,
      awards: 1,
      selftext: "short",
    });
    const postB = makePost({
      id: "b2",
      subreddit: "startups",
      url: "https://www.example.com/blog/tool?utm=1",
      score: 80,
      num_comments: 20,
      awards: 5,
      selftext: "much longer body text for extraction",
    });

    const merged = dedupeAndMergeCrossposts([postA, postB]);
    expect(merged).toHaveLength(1);
    expect(merged[0].score).toBe(80);
    expect(merged[0].num_comments).toBe(20);
    expect(merged[0].awards).toBe(5);
    expect(merged[0].selftext).toBe("much longer body text for extraction");
    expect(merged[0].crosspostSubreddits).toEqual(["saas", "startups"]);
    expect(merged[0].isCrosspost).toBe(true);
  });

  it("merges explicit cross-posts by parent id", () => {
    const original = makePost({
      id: "orig",
      subreddit: "saas",
      url: "https://reddit.com/r/saas/comments/orig",
    });
    const crosspost = makePost({
      id: "copy",
      subreddit: "entrepreneur",
      crosspostParentId: "orig",
      url: "https://reddit.com/r/entrepreneur/comments/copy",
    });
    const merged = dedupeAndMergeCrossposts([original, crosspost]);
    expect(merged).toHaveLength(1);
    expect(merged[0].crosspostParentId).toBe("orig");
    expect(merged[0].crosspostSubreddits).toEqual(["saas", "entrepreneur"]);
  });

  it("keeps distinct posts separate", () => {
    const merged = dedupeAndMergeCrossposts([
      makePost({ id: "x", url: "https://a.example/1", title: "First" }),
      makePost({ id: "y", url: "https://a.example/2", title: "Second" }),
      makePost({
        id: "z",
        url: "https://a.example/1",
        title: "A different discussion about the same link",
        author: "bob",
      }),
    ]);
    expect(merged).toHaveLength(3);
  });
});

describe("awards signal", () => {
  it("raises relevance and quality scores for awarded posts", () => {
    const plain = makePost({ awards: 0 });
    const awarded = makePost({ awards: 12 });
    expect(scoreRedditPostRelevance(awarded, "csv export")).toBeGreaterThan(
      scoreRedditPostRelevance(plain, "csv export"),
    );
    expect(calculatePostQualityScore(awarded)).toBeGreaterThan(
      calculatePostQualityScore(plain),
    );
  });
});

describe("saved replies", () => {
  it("selects top-voted human replies and filters low-score, deleted, and bots", () => {
    const replies = extractTopVotedReplies("p1", "saas", [
      {
        id: "c1",
        body: "We switched to a script that syncs invoices nightly.",
        author: "alice",
        score: 42,
        permalink: "https://r/1",
        created_utc: 100,
        depth: 0,
      },
      {
        id: "c2",
        body: "Have you tried turning it off and on?",
        author: "bob",
        score: 3,
        permalink: "https://r/2",
        created_utc: 200,
        depth: 1,
        parent_id: "t1_c1",
      },
      {
        id: "c3",
        body: "[deleted]",
        author: "carol",
        score: 99,
        permalink: "https://r/3",
        created_utc: 300,
      },
      {
        id: "c4",
        body: "This is a bot generated reply about pricing.",
        author: "helper_bot",
        score: 99,
        permalink: "https://r/4",
        created_utc: 400,
      },
      {
        id: "c5",
        body: "short",
        author: "dave",
        score: 10,
        permalink: "https://r/5",
        created_utc: 500,
      },
      {
        id: "c6",
        body: "We use a shared inbox with templates and saved replies.",
        author: "erin",
        score: 12,
        permalink: "https://r/6",
        created_utc: 50,
      },
      {
        id: "c1",
        body: "Duplicate comment id should be ignored entirely.",
        author: "alice",
        score: 50,
        permalink: "https://r/7",
        created_utc: 600,
      },
    ]);
    expect(replies.map((r) => r.commentId)).toEqual(["c1", "c6", "c2"]);
    expect(replies[0].parentId).toBeNull();
    expect(replies[2].parentId).toBe("t1_c1");
    expect(replies[2].depth).toBe(1);
  });

  it("honors explicit min score and per-post limit", () => {
    const replies = extractTopVotedReplies(
      "p1",
      "saas",
      [
        {
          id: "c1",
          body: "A sufficiently long comment body for testing.",
          author: "alice",
          score: 5,
          created_utc: 1,
        },
        {
          id: "c2",
          body: "Another sufficiently long comment body here.",
          author: "bob",
          score: 8,
          created_utc: 2,
        },
      ],
      { minScore: 6, perPostLimit: 1 },
    );
    expect(replies).toHaveLength(1);
    expect(replies[0].commentId).toBe("c2");
  });
});

describe("subreddit health checker", () => {
  it("warns when fewer than 5 posts were created in the last 24h", async () => {
    const now = new Date("2026-01-10T12:00:00Z");
    const nowSec = Math.floor(now.getTime() / 1000);
    fetchRedditResponseMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          children: [
            { data: { created_utc: nowSec - 3600 } },
            { data: { created_utc: nowSec - 7200 } },
            { data: { created_utc: nowSec - 200000 } },
          ],
        },
      }),
    });
    const health = await checkSubredditHealth("saas", { now });
    expect(health.checked).toBe(true);
    expect(health.postsPerDay).toBe(2);
    expect(health.minPostsPerDay).toBe(5);
    expect(health.lowActivity).toBe(true);
  });

  it("does not warn when activity meets the threshold", async () => {
    const now = new Date("2026-01-10T12:00:00Z");
    const nowSec = Math.floor(now.getTime() / 1000);
    fetchRedditResponseMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          children: Array.from({ length: 5 }, () => ({
            data: { created_utc: nowSec - 60 },
          })),
        },
      }),
    });
    const health = await checkSubredditHealth("saas", { now });
    expect(health.lowActivity).toBe(false);
    expect(health.postsPerDay).toBe(5);
  });

  it("deduplicates subreddit names and does not block on errors", async () => {
    fetchRedditResponseMock.mockRejectedValueOnce(new Error("timeout"));
    const results = await checkSubredditsHealth(["r/saas", "saas"]);
    expect(results).toHaveLength(1);
    expect(results[0].checked).toBe(false);
    expect(results[0].lowActivity).toBe(false);
  });
});
