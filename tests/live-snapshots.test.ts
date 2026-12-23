import { beforeEach, describe, expect, it, vi } from "vitest";

const { executeMock, landingStatsMock } = vi.hoisted(() => ({
  executeMock: vi.fn(),
  landingStatsMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    execute: (...args: unknown[]) => executeMock(...args),
  },
}));

vi.mock("@/lib/landing-stats", () => ({
  getLandingStats: (...args: unknown[]) => landingStatsMock(...args),
}));

import { getLiveSnapshotData } from "@/lib/live-snapshots";
import { PREMINED_NICHES } from "@/lib/premined-niches";

const budget = (quote: string, source: "post" | "comment") => [
  {
    quote,
    amountMinUsd: 1000,
    amountMaxUsd: 1000,
    cadence: "one_time",
    annualizedMidpointUsd: 1000,
    source,
  },
];

const topRow = {
  id: "top-1",
  title: "  Technical founders lack sales capability  ",
  body:
    "Many founders excel at building technology but cannot translate that into revenue. " +
    "This text is intentionally longer than the excerpt limit so the truncation path is covered. ".repeat(
      4,
    ),
  subreddit: "r/Entrepreneur",
  score: 9,
  urgency: 8,
  commentCount: 72,
  createdAt: "2026-09-17",
  postUrl: "https://www.reddit.com/r/Entrepreneur/comments/abc/example/",
  budget: [],
};

const genericBudgetRow = {
  ...topRow,
  id: "budget-generic",
  title: "Generic budget example",
  commentCount: 2,
  budget: budget("I'd pay $50/month for this.", "comment"),
};

const specificBudgetRow = {
  ...topRow,
  id: "budget-specific",
  title: "Uncertainty around attribution when shifting marketing budgets",
  subreddit: "smallbusiness",
  commentCount: 3,
  budget: budget("€1,000 to test a new acquisition channel", "post"),
};

const discussedRow = {
  ...topRow,
  id: "discussed-1",
  title: "Family business burnout",
  subreddit: "smallbusiness",
  score: 8,
  urgency: 8,
  commentCount: 170,
  postUrl: "javascript:alert(1)",
};

describe("getLiveSnapshotData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns live counts and selects three distinct real examples", async () => {
    landingStatsMock.mockResolvedValue({
      painPoints: 233,
      subreddits: 17,
      niches: PREMINED_NICHES.length,
    });
    executeMock
      .mockResolvedValueOnce([
        {
          withBudget: 12,
          comments: 5084,
          firstMined: "2026-08-31",
          lastMined: "2026-12-23",
        },
      ])
      .mockResolvedValueOnce([topRow])
      .mockResolvedValueOnce([genericBudgetRow, specificBudgetRow])
      .mockResolvedValueOnce([topRow, specificBudgetRow, discussedRow]);

    const result = await getLiveSnapshotData();

    expect(result.stats).toEqual({
      painPoints: 233,
      subreddits: 17,
      niches: PREMINED_NICHES.length,
      withBudget: 12,
      comments: 5084,
      firstMined: "2026-08-31",
      lastMined: "2026-12-23",
    });
    expect(result.snapshots.map((point) => point.kind)).toEqual([
      "top",
      "budget",
      "discussed",
    ]);
    expect(result.snapshots.map((point) => point.id)).toEqual([
      "top-1",
      "budget-specific",
      "discussed-1",
    ]);

    const [top, budgetPoint, discussed] = result.snapshots;
    expect(top.title).toBe("Technical founders lack sales capability");
    expect(top.subreddit).toBe("Entrepreneur");
    expect(top.excerpt.length).toBeLessThanOrEqual(260);
    expect(top.postUrl).toBe(
      "https://www.reddit.com/r/Entrepreneur/comments/abc/example/",
    );
    expect(budgetPoint.budgetQuote).toBe(
      "€1,000 to test a new acquisition channel",
    );
    expect(budgetPoint.budgetSource).toBe("post");
    expect(discussed.postUrl).toBeNull();
    expect(discussed.commentCount).toBe(170);
  });

  it("keeps the real niche count when the database fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    landingStatsMock.mockResolvedValue({
      painPoints: 0,
      subreddits: 0,
      niches: PREMINED_NICHES.length,
    });
    executeMock.mockRejectedValue(new Error("database unavailable"));

    const result = await getLiveSnapshotData();

    expect(result.stats.painPoints).toBe(0);
    expect(result.stats.subreddits).toBe(0);
    expect(result.stats.niches).toBe(PREMINED_NICHES.length);
    expect(result.stats.niches).toBeGreaterThan(0);
    expect(result.snapshots).toEqual([]);
    expect(console.error).toHaveBeenCalled();
  });
});
