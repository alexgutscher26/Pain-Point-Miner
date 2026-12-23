/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

// Mock dependencies
vi.mock("@/lib/db", () => ({
  db: {
    query: {
      user: {
        findFirst: vi.fn(),
      },
      userPreferences: {
        findFirst: vi.fn().mockResolvedValue(null),
      },
    },
    insert: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock("@/lib/ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai")>();
  return {
    ...actual,
    extractPainPoints: vi.fn(),
    extractPainPointsBatch: vi.fn(),
  };
});

vi.mock("@/lib/reddit", () => ({
  filterPostsByProblemPatterns: vi.fn(),
  fetchComments: vi.fn(),
  fetchSubredditPostsMultiSort: vi.fn(),
  rankRedditPosts: vi.fn(),
  resolveProblemPatterns: vi.fn(),
  checkSubredditsHealth: vi.fn().mockResolvedValue([]),
  getMinPostsPerDay: vi.fn().mockReturnValue(5),
  validateSubredditsBulk: vi
    .fn()
    .mockImplementation((subs: string[]) =>
      Promise.resolve({ valid: subs, invalid: [] }),
    ),
}));

vi.mock("@/lib/clustering", () => ({
  clusterPainPoint: vi.fn(),
}));

vi.mock("@/lib/reddit-idempotency", () => ({
  claimRedditPostForAiProcessing: vi.fn(),
}));

vi.mock("@/lib/outbound-webhooks", () => ({
  deliverUserOutboundWebhook: vi
    .fn()
    .mockResolvedValue({ ok: true, status: 200, skipped: false }),
}));

import { db } from "@/lib/db";
import { executeMiningRun } from "@/lib/mining-runner";
import * as reddit from "@/lib/reddit";
import * as ai from "@/lib/ai";

describe("executeMiningRun", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Setup base successful mocks for chainable DB methods
    const onConflictDoUpdateMock = vi.fn().mockResolvedValue({});
    (db.insert as any).mockReturnValue({
      values: vi.fn().mockReturnValue({
        onConflictDoUpdate: onConflictDoUpdateMock,
      }),
    });

    const updateSetMock = vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue({}),
    });
    (db.update as any).mockReturnValue({
      set: updateSetMock,
    });
  });

  describe("Error Handling", () => {
    it("handles db.query.user.findFirst error gracefully and triggers fallback execution error logic", async () => {
      const error = new Error("Database connection failed");
      (db.query.user.findFirst as any).mockRejectedValueOnce(error);

      await expect(
        executeMiningRun({
          scraperId: "test-scraper",
          keyword: "test",
          subreddits: ["test"],
          customPatterns: [],
          miningDepth: "basic",
          timeWindow: "7d",
          userId: "test-user",
          workspaceId: "test-workspace",
        }),
      ).rejects.toThrow("Database connection failed");

      // Verify the catch block logic
      expect(db.insert).toHaveBeenCalled(); // Should attempt to insert scraperRun with 'failed' state
      expect(db.update).toHaveBeenCalled();

      const insertChain = (db.insert as any).mock.results[0]?.value;
      const insertValuesCalls = (insertChain?.values?.mock?.calls ?? []).map(
        (call: unknown[]) => call[0],
      );
      expect(insertValuesCalls).toContainEqual(
        expect.objectContaining({ status: "failed", cost: 0 }),
      );
      const conflictCalls =
        insertChain?.values?.mock?.results?.[0]?.value?.onConflictDoUpdate?.mock
          ?.calls ?? [];
      expect(conflictCalls).toContainEqual([
        expect.objectContaining({
          set: expect.objectContaining({ status: "failed", cost: 0 }),
        }),
      ]);
    });

    it("handles subreddit fetch errors but continues processing other subreddits", async () => {
      // Mock successful DB queries
      (db.query.user.findFirst as any).mockResolvedValueOnce({
        id: "test-user",
        anonymizeRedditUsernames: false,
      });

      // Mock one subreddit succeeding and one failing
      (reddit.fetchSubredditPostsMultiSort as any).mockImplementation(
        (sub: string) => {
          if (sub === "fail-sub") {
            return Promise.reject(new Error("API Error"));
          }
          return Promise.resolve([
            {
              id: "post1",
              title: "Test",
              selftext: "Test",
              author: "User1",
              subreddit: sub,
              url: "http://test",
              num_comments: 0,
              created_utc: Date.now() / 1000,
            },
          ]);
        },
      );

      (reddit.fetchComments as any).mockImplementation(() =>
        Promise.resolve([]),
      );
      (reddit.resolveProblemPatterns as any).mockReturnValue([]);
      (reddit.rankRedditPosts as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.filterPostsByProblemPatterns as any).mockImplementation(
        (posts: any[]) => posts,
      );

      const result = await executeMiningRun({
        scraperId: "test-scraper",
        keyword: "test",
        subreddits: ["success-sub", "fail-sub"],
        customPatterns: [],
        miningDepth: "basic",
        timeWindow: "7d",
        userId: "test-user",
        workspaceId: "test-workspace",
      });

      // The execution should not throw
      expect(result.postsFetched).toBe(1);
    });
  });

  describe("Happy Path Execution", () => {
    it("successfully runs through scanning, extracting, clustering to completed", async () => {
      // Setup successful mocks
      (db.query.user.findFirst as any).mockResolvedValueOnce({
        id: "test-user",
      });

      const mockPost = {
        id: "post1",
        title: "Test",
        selftext: "Test",
        author: "User1",
        subreddit: "test-sub",
        url: "http://test",
        num_comments: 1,
        created_utc: Date.now() / 1000,
      };

      (reddit.fetchSubredditPostsMultiSort as any).mockResolvedValue([
        mockPost,
      ]);
      (reddit.resolveProblemPatterns as any).mockReturnValue([]);
      (reddit.rankRedditPosts as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.filterPostsByProblemPatterns as any).mockImplementation(
        (posts: any[]) => posts,
      );

      (reddit.fetchComments as any).mockResolvedValue([
        { body: "A comment", author: "User2", score: 1 },
      ]);

      const idempotency = await import("@/lib/reddit-idempotency");
      (idempotency.claimRedditPostForAiProcessing as any).mockResolvedValue(
        true,
      );
      (reddit.fetchComments as any).mockImplementation(() =>
        Promise.resolve([{ body: "A comment", author: "User2", score: 1 }]),
      );

      const clustering = await import("@/lib/clustering");
      (clustering.clusterPainPoint as any).mockResolvedValue(true);

      (ai.extractPainPoints as any).mockResolvedValue([
        {
          title: "Pain point",
          body: "Description",
          painIntensity: 8,
          urgency: "high",
        },
      ]);

      const result = await executeMiningRun({
        scraperId: "test-scraper",
        keyword: "test",
        subreddits: ["test-sub"],
        customPatterns: ["pattern1"],
        miningDepth: "basic",
        timeWindow: "7d",
        userId: "test-user",
        workspaceId: "test-workspace",
      });

      expect(result.runId).toBeDefined();
      expect(result.postsFetched).toBe(1);
      expect(result.postsMatched).toBe(1);
      expect(result.commentsFetched).toBe(1);
      expect(result.newPainPoints).toBe(1);

      // Verify DB updates occurred
      expect(db.update).toHaveBeenCalled();
      expect(db.insert).toHaveBeenCalled();
    });

    it("handles comments fetch errors but continues processing other parts", async () => {
      // Setup successful mocks
      (db.query.user.findFirst as any).mockResolvedValueOnce({
        id: "test-user",
      });

      const mockPost = {
        id: "post2",
        title: "Test",
        selftext: "Test",
        author: "User1",
        subreddit: "test-sub",
        url: "http://test",
        num_comments: 1,
        created_utc: Date.now() / 1000,
      };

      (reddit.fetchSubredditPostsMultiSort as any).mockResolvedValue([
        mockPost,
      ]);
      (reddit.resolveProblemPatterns as any).mockReturnValue([]);
      (reddit.rankRedditPosts as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.filterPostsByProblemPatterns as any).mockImplementation(
        (posts: any[]) => posts,
      );

      const idempotency = await import("@/lib/reddit-idempotency");
      (idempotency.claimRedditPostForAiProcessing as any).mockResolvedValue(
        true,
      );
      (reddit.fetchComments as any).mockImplementation(() =>
        Promise.reject(new Error("Comments API Error")),
      );

      const clustering = await import("@/lib/clustering");
      (clustering.clusterPainPoint as any).mockResolvedValue(true);

      (ai.extractPainPoints as any).mockResolvedValue([
        {
          title: "Pain point without comments",
          body: "Description",
          painIntensity: 8,
          urgency: "high",
        },
      ]);

      const result = await executeMiningRun({
        scraperId: "test-scraper",
        keyword: "test",
        subreddits: ["test-sub"],
        customPatterns: ["pattern1"],
        miningDepth: "basic",
        timeWindow: "7d",
        userId: "test-user",
        workspaceId: "test-workspace",
      });

      expect(result.runId).toBeDefined();
      expect(result.postsFetched).toBe(1);
      expect(result.postsMatched).toBe(1);
      expect(result.commentsFetched).toBe(0); // Failed to fetch
      expect(result.newPainPoints).toBe(1);

      expect(db.update).toHaveBeenCalled();
      expect(db.insert).toHaveBeenCalled();
    });
  });

  describe("Outbound webhooks", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("delivers a scan.completed webhook after a successful run", async () => {
      vi.stubEnv("STRIPE_PLUGIN_ENABLED", "false");
      const { deliverUserOutboundWebhook } =
        await import("@/lib/outbound-webhooks");
      (deliverUserOutboundWebhook as any).mockClear();

      (db.query.user.findFirst as any).mockResolvedValueOnce({
        id: "pro-user",
        ltdTier: "professional",
      });

      const mockPost = {
        id: "post-webhook",
        title: "Webhook post",
        selftext: "Test",
        author: "User1",
        subreddit: "test-sub",
        url: "http://test",
        num_comments: 0,
        created_utc: Date.now() / 1000,
      };
      (reddit.fetchSubredditPostsMultiSort as any).mockResolvedValue([
        mockPost,
      ]);
      (reddit.resolveProblemPatterns as any).mockReturnValue([]);
      (reddit.rankRedditPosts as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.filterPostsByProblemPatterns as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.fetchComments as any).mockResolvedValue([]);

      const idempotency = await import("@/lib/reddit-idempotency");
      (idempotency.claimRedditPostForAiProcessing as any).mockResolvedValue(
        true,
      );
      (ai.extractPainPoints as any).mockResolvedValue([]);

      const result = await executeMiningRun({
        scraperId: "test-scraper",
        keyword: "test",
        subreddits: ["test-sub"],
        customPatterns: [],
        miningDepth: "basic",
        timeWindow: "7d",
        userId: "pro-user",
        workspaceId: "test-workspace",
      });

      expect(deliverUserOutboundWebhook).toHaveBeenCalledTimes(1);
      expect(deliverUserOutboundWebhook).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "pro-user",
          plan: "professional",
          event: "scan.completed",
          data: expect.objectContaining({
            reportId: "test-scraper",
            runId: result.runId,
            keyword: "test",
            miningDepth: "basic",
            postsFetched: 1,
            postsMatched: 1,
            newPainPoints: 0,
          }),
        }),
      );
    });
  });

  describe("Empty scan credit refund", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("sets the completed run credit cost to 0 when no pain points are found", async () => {
      vi.stubEnv("STRIPE_PLUGIN_ENABLED", "false");
      (db.query.user.findFirst as any).mockResolvedValueOnce({
        id: "founder-user",
        ltdTier: "founder",
      });

      const mockPost = {
        id: "post-empty",
        title: "Quiet post",
        selftext: "Nothing to extract",
        author: "User1",
        subreddit: "test-sub",
        url: "http://test",
        num_comments: 0,
        created_utc: Date.now() / 1000,
      };
      (reddit.fetchSubredditPostsMultiSort as any).mockResolvedValue([
        mockPost,
      ]);
      (reddit.resolveProblemPatterns as any).mockReturnValue([]);
      (reddit.rankRedditPosts as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.filterPostsByProblemPatterns as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.fetchComments as any).mockResolvedValue([]);

      const idempotency = await import("@/lib/reddit-idempotency");
      (idempotency.claimRedditPostForAiProcessing as any).mockResolvedValue(
        true,
      );
      (ai.extractPainPoints as any).mockResolvedValue([]);

      const result = await executeMiningRun({
        scraperId: "test-scraper",
        keyword: "test",
        subreddits: ["test-sub"],
        customPatterns: [],
        miningDepth: "deep",
        timeWindow: "7d",
        userId: "founder-user",
        workspaceId: "test-workspace",
      });

      expect(result.newPainPoints).toBe(0);

      const updateSetCalls = (db.update as any).mock.results.flatMap(
        (entry: { value?: { set?: { mock?: { calls: unknown[][] } } } }) =>
          entry.value?.set?.mock?.calls.map((call) => call[0]) ?? [],
      );
      expect(updateSetCalls).toContainEqual(
        expect.objectContaining({
          status: "completed",
          newPainPoints: 0,
          cost: 0,
        }),
      );
    });
  });

  describe("BYOK paywall", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    async function runSinglePostWithSavedKey(user: Record<string, unknown>) {
      vi.stubEnv("STRIPE_PLUGIN_ENABLED", "false");
      (db.query.user.findFirst as any).mockResolvedValueOnce(user);
      (db.query as any).userPreferences.findFirst.mockResolvedValueOnce({
        customApiKey: "sk-or-v1-saved",
      });

      const mockPost = {
        id: "post-byok",
        title: "Test",
        selftext: "Test",
        author: "User1",
        subreddit: "test-sub",
        url: "http://test",
        num_comments: 0,
        created_utc: Date.now() / 1000,
      };
      (reddit.fetchSubredditPostsMultiSort as any).mockResolvedValue([
        mockPost,
      ]);
      (reddit.resolveProblemPatterns as any).mockReturnValue([]);
      (reddit.rankRedditPosts as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.filterPostsByProblemPatterns as any).mockImplementation(
        (posts: any[]) => posts,
      );
      (reddit.fetchComments as any).mockResolvedValue([]);

      const idempotency = await import("@/lib/reddit-idempotency");
      (idempotency.claimRedditPostForAiProcessing as any).mockResolvedValue(
        true,
      );
      (ai.extractPainPoints as any).mockResolvedValue([]);

      await executeMiningRun({
        scraperId: "test-scraper",
        keyword: "test",
        subreddits: ["test-sub"],
        customPatterns: [],
        miningDepth: "basic",
        timeWindow: "7d",
        userId: String(user.id),
        workspaceId: "test-workspace",
      });

      return (ai.extractPainPoints as any).mock.calls.at(-1)?.[5];
    }

    it("ignores a saved key for free starter users even with a stale plan field", async () => {
      const key = await runSinglePostWithSavedKey({
        id: "free-user",
        email: "free@example.com",
        ltdTier: "none",
        plan: "professional",
        anonymizeRedditUsernames: false,
      });

      expect(key).toBeNull();
    });

    it("passes the saved key for paid Founder LTD users", async () => {
      const key = await runSinglePostWithSavedKey({
        id: "paid-user",
        email: "paid@example.com",
        ltdTier: "founder",
        plan: null,
        anonymizeRedditUsernames: false,
      });

      expect(key).toBe("sk-or-v1-saved");
    });
  });
});
