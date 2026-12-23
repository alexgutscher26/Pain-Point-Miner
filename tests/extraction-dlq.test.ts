import { beforeEach, describe, expect, it, vi } from "vitest";

const { insertValuesMock } = vi.hoisted(() => ({
  insertValuesMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    insert: vi.fn(() => ({ values: insertValuesMock })),
  },
}));

import { runExtractionWithDeadLetter } from "@/lib/extraction-dlq";
import { getCounter, getHistogramQuantiles, resetMetrics } from "@/lib/metrics";

describe("runExtractionWithDeadLetter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetMetrics();
    insertValuesMock.mockReset();
    insertValuesMock.mockResolvedValue({});
  });

  it("retries with exponential backoff and succeeds without dead-lettering", async () => {
    const delays: number[] = [];
    let attempts = 0;

    const result = await runExtractionWithDeadLetter(
      async () => {
        attempts += 1;
        if (attempts < 3) throw new Error("temporary failure");
        return ["pain-point"];
      },
      [{ userId: "u1", scraperId: "s1", postId: "p1" }],
      {
        maxRetries: 3,
        baseDelayMs: 100,
        sleep: async (ms) => {
          delays.push(ms);
        },
      },
    );

    expect(result).toEqual({
      ok: true,
      result: ["pain-point"],
      attempts: 3,
    });
    expect(delays).toEqual([100, 200]);
    expect(insertValuesMock).not.toHaveBeenCalled();
    expect(
      getCounter("pain_point_miner_extraction_attempts_total", {
        result: "success",
      }),
    ).toBe(1);
    expect(
      getCounter("pain_point_miner_extraction_attempts_total", {
        result: "failure",
      }),
    ).toBe(2);
    expect(
      getHistogramQuantiles("pain_point_miner_extraction_duration_ms").count,
    ).toBe(3);
  });

  it("moves every failed post to extraction_failures after 3 retries", async () => {
    const delays: number[] = [];

    const result = await runExtractionWithDeadLetter(
      async () => {
        throw new Error("All models failed");
      },
      [
        {
          userId: "u1",
          scraperId: "s1",
          workspaceId: "ws1",
          runId: "r1",
          requestId: "req-1",
          postId: "p1",
          subreddit: "saas",
          postTitle: "Title 1",
          payload: { post: { title: "Title 1" } },
        },
        {
          userId: "u1",
          scraperId: "s1",
          workspaceId: "ws1",
          runId: "r1",
          requestId: "req-1",
          postId: "p2",
          subreddit: "saas",
          postTitle: "Title 2",
        },
      ],
      {
        maxRetries: 3,
        baseDelayMs: 50,
        sleep: async (ms) => {
          delays.push(ms);
        },
      },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.attempts).toBe(4);
      expect(result.errorMessage).toBe("All models failed");
      expect(result.failureIds).toHaveLength(2);
    }
    expect(delays).toEqual([50, 100, 200]);
    expect(insertValuesMock).toHaveBeenCalledTimes(2);
    expect(insertValuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "u1",
        scraperId: "s1",
        workspaceId: "ws1",
        runId: "r1",
        requestId: "req-1",
        postId: "p1",
        subreddit: "saas",
        postTitle: "Title 1",
        status: "pending",
        attemptCount: 4,
        errorMessage: "All models failed",
      }),
    );
  });

  it("keeps mining moving when the dead-letter insert fails", async () => {
    insertValuesMock.mockRejectedValueOnce(new Error("database offline"));

    const result = await runExtractionWithDeadLetter(
      async () => {
        throw new Error("model unavailable");
      },
      [{ userId: "u1", scraperId: "s1", postId: "p1" }],
      {
        maxRetries: 0,
        baseDelayMs: 0,
        sleep: async () => {},
      },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failureIds).toEqual([]);
    }
  });
});
