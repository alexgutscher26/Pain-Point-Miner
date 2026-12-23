import { describe, expect, it } from "vitest";
import {
  getActiveRequestId,
  getRequestContext,
  runWithRequestContext,
} from "@/lib/request-context";
import { requestContextMixin } from "@/lib/logger";

describe("request context", () => {
  it("propagates request metadata across async boundaries", async () => {
    const result = await runWithRequestContext(
      {
        requestId: "req-1",
        runId: "run-1",
        userId: "user-1",
        scraperId: "scraper-1",
      },
      async () => {
        await Promise.resolve();
        return getRequestContext();
      },
    );

    expect(result).toMatchObject({
      requestId: "req-1",
      runId: "run-1",
      userId: "user-1",
      scraperId: "scraper-1",
    });
  });

  it("returns undefined outside a run", () => {
    expect(getRequestContext()).toBeUndefined();
    expect(getActiveRequestId()).toBeUndefined();
  });

  it("adds active correlation fields to logger mixin output", () => {
    runWithRequestContext(
      { requestId: "req-2", runId: "run-2", scraperId: "scraper-2" },
      () => {
        expect(requestContextMixin()).toEqual({
          requestId: "req-2",
          runId: "run-2",
          scraperId: "scraper-2",
        });
      },
    );

    expect(requestContextMixin()).toEqual({});
  });
});
