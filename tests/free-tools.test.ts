import { beforeEach, describe, expect, it, vi } from "vitest";

const { executeMock } = vi.hoisted(() => ({
  executeMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    execute: (...args: unknown[]) => executeMock(...args),
  },
}));

import {
  buildKeywordPattern,
  FreeToolInputError,
  normalizeKeywordInput,
  normalizeSubredditInput,
  parseRedditThreadUrl,
  runFreeTool,
} from "@/lib/free-tools";

const scoredRow = {
  id: "pain-1",
  title: "Pricing limits trigger cancellations",
  body: "Founders say pricing jumps make them leave. ".repeat(10),
  subreddit: "SaaS",
  score: 8,
  urgency: 7,
  commentCount: 14,
  sentiment: "frustrated",
  postUrl: "https://www.reddit.com/r/SaaS/comments/abc123/pricing/",
  budget: [
    {
      quote: "I would pay $50/month for this.",
      source: "comment",
    },
  ],
  totalRows: 6,
  avgScore: 7.5,
  avgUrgency: 6.8,
  totalComments: 120,
  budgetCount: 2,
};

describe("free tool input parsing", () => {
  it("normalizes subreddit names and URLs", () => {
    expect(normalizeSubredditInput("r/SaaS")).toBe("saas");
    expect(normalizeSubredditInput("SaaS")).toBe("saas");
    expect(normalizeSubredditInput("https://www.reddit.com/r/startups/")).toBe(
      "startups",
    );
  });

  it("rejects invalid subreddit input", () => {
    expect(() => normalizeSubredditInput("not a subreddit!")).toThrow(
      FreeToolInputError,
    );
  });

  it("drops filler words from keyword phrases", () => {
    expect(normalizeKeywordInput("Looking for a CRM")).toEqual({
      query: "Looking for a CRM",
      tokens: ["crm"],
    });
    expect(normalizeKeywordInput("project management")).toEqual({
      query: "project management",
      tokens: ["project", "management"],
    });
    expect(() => normalizeKeywordInput("the and")).toThrow(FreeToolInputError);
  });

  it("matches keywords on word boundaries, not inside other words", () => {
    expect(buildKeywordPattern("ai")).toBe("\\mai\\M");
    expect(buildKeywordPattern("hr")).toBe("\\mhr\\M");
    expect(buildKeywordPattern("c++")).toBe("\\mc\\+\\+\\M");
  });

  it("extracts the post id from Reddit thread URLs", () => {
    expect(
      parseRedditThreadUrl(
        "https://www.reddit.com/r/SaaS/comments/1ukr852/part_2_the_3_fixes_that_changed_how_i_launch/",
      ),
    ).toEqual({ postId: "1ukr852" });
    expect(parseRedditThreadUrl("https://redd.it/abc123")).toEqual({
      postId: "abc123",
    });
    expect(() =>
      parseRedditThreadUrl("https://example.com/r/SaaS/comments/abc/"),
    ).toThrow(FreeToolInputError);
    expect(() =>
      parseRedditThreadUrl("https://www.reddit.com/r/SaaS/"),
    ).toThrow(FreeToolInputError);
  });
});

describe("runFreeTool", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns live scoreboard metrics and a real stored example", async () => {
    executeMock.mockResolvedValueOnce([scoredRow]);

    const result = await runFreeTool("opportunity-scoreboard", "pricing");

    expect(result.isEmpty).toBe(false);
    expect(result.queryLabel).toBe("“pricing”");
    expect(result.summary).toContain("6 stored pain points");
    expect(result.summary).toContain(
      "comment counts on matched rows sum to 120",
    );
    expect(result.metrics).toEqual([
      { label: "Matching rows", value: "6" },
      { label: "Avg pain score", value: "7.5 / 10" },
      { label: "Avg urgency", value: "6.8 / 10" },
      { label: "Rows with budget signal", value: "2" },
    ]);
    expect(result.points).toHaveLength(1);
    expect(result.points[0]).toMatchObject({
      id: "pain-1",
      subreddit: "SaaS",
      commentCount: 14,
      budgetQuote: "I would pay $50/month for this.",
      budgetSource: "comment",
    });
    expect(result.points[0].excerpt.length).toBeLessThanOrEqual(220);
  });

  it("returns an honest empty result for a missing subreddit", async () => {
    executeMock.mockResolvedValueOnce([]);

    const result = await runFreeTool("pain-point-miner", "r/notindexed");

    expect(result.isEmpty).toBe(true);
    expect(result.metrics).toEqual([]);
    expect(result.points).toEqual([]);
    expect(result.summary).toContain("No stored pain points for r/notindexed");
  });

  it("groups stored sentiment labels for a thread", async () => {
    executeMock.mockResolvedValueOnce([
      scoredRow,
      { ...scoredRow, id: "pain-2", sentiment: "frustrated", score: 6 },
      { ...scoredRow, id: "pain-3", sentiment: "desperate", score: 9 },
    ]);

    const result = await runFreeTool(
      "sentiment-context-map",
      "https://www.reddit.com/r/SaaS/comments/abc123/pricing/",
    );

    expect(result.isEmpty).toBe(false);
    expect(result.breakdown).toEqual([
      { label: "frustrated", count: 2, percent: 67 },
      { label: "desperate", count: 1, percent: 33 },
    ]);
    expect(result.metrics[0]).toEqual({
      label: "Stored pain points",
      value: "3",
    });
    expect(result.metrics[1]).toEqual({
      label: "Top sentiment",
      value: "Frustrated (2)",
    });
    expect(result.summary).toContain("the stored thread comment count is 14");
  });

  it("drops unsafe links and returns budget quotes for keyword leads", async () => {
    executeMock.mockResolvedValueOnce([
      { ...scoredRow, postUrl: "javascript:alert(1)" },
    ]);

    const result = await runFreeTool("reddit-lead-generator", "pricing");

    expect(result.isEmpty).toBe(false);
    expect(result.points[0].postUrl).toBeNull();
    expect(result.points[0].budgetQuote).toBe(
      "I would pay $50/month for this.",
    );
    expect(result.metrics[1]).toEqual({
      label: "Rows with budget quote",
      value: "2",
    });
    expect(result.summary).toContain("2 matching rows include a budget quote");
    expect(result.summary).toContain("Usernames are not shown");
  });
});
