import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { insertValuesMock } = vi.hoisted(() => ({
  insertValuesMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    insert: vi.fn(() => ({ values: insertValuesMock })),
    select: vi.fn(),
  },
}));

import { logRateLimitEvent } from "@/lib/reddit/throttle";
import { fetchFromRedditRSS } from "@/lib/reddit/client";
import { getCounter, resetMetrics } from "@/lib/metrics";

describe("Reddit 429 logging", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetMetrics();
    insertValuesMock.mockReset();
    insertValuesMock.mockResolvedValue({});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("writes 429 responses with subreddit and retry-after to reddit_rate_limit_log", async () => {
    await logRateLimitEvent(
      "https://www.reddit.com/r/saas/search.json?q=churn",
      429,
      new Headers({ "retry-after": "30" }),
      "Too Many Requests",
    );

    expect(insertValuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        subreddit: "saas",
        statusCode: 429,
        retryAfter: 30,
        error: "Too Many Requests",
        url: "https://www.reddit.com/r/saas/search.json?q=churn",
      }),
    );
  });

  it("logs 429 responses from the Reddit RSS fallback path", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        statusText: "Too Many Requests",
        headers: new Headers({ "retry-after": "10" }),
      }),
    );

    await expect(fetchFromRedditRSS("saas", "billing", 10)).rejects.toThrow(
      "Reddit RSS returned 429",
    );

    expect(insertValuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        subreddit: "saas",
        statusCode: 429,
        retryAfter: 10,
      }),
    );
    expect(
      getCounter("pain_point_miner_reddit_responses_total", {
        outcome: "rate_limited",
      }),
    ).toBe(1);
  });
});
