import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { selectQueue, insertValuesMock } = vi.hoisted(() => ({
  selectQueue: [] as unknown[][],
  insertValuesMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn(() => {
      const value = selectQueue.shift() ?? [];
      const chain: Record<string, unknown> = {};
      chain.from = () => chain;
      chain.where = () => chain;
      chain.groupBy = () => chain;
      chain.orderBy = () => chain;
      chain.limit = () => chain;
      chain.then = (
        resolve: (value: unknown) => unknown,
        reject: (reason: unknown) => unknown,
      ) => Promise.resolve(value).then(resolve, reject);
      return chain;
    }),
    insert: vi.fn(() => ({ values: insertValuesMock })),
  },
}));

import { runErrorRateAlertCheck } from "@/lib/ops-alerts";

describe("runErrorRateAlertCheck", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectQueue.length = 0;
    insertValuesMock.mockReset();
    insertValuesMock.mockResolvedValue({});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("notifies admins when the rolling error rate exceeds the threshold", async () => {
    vi.stubEnv("ERROR_WEBHOOK_URL", "https://hooks.example.test/alert");
    vi.stubEnv("ADMIN_ALERT_EMAIL", "");
    vi.stubEnv("LOOPS_API_KEY", "");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    selectQueue.push(
      [
        { status: "completed", count: 18 },
        { status: "failed", count: 2 },
      ],
      [],
    );

    const result = await runErrorRateAlertCheck({
      now: new Date("2026-12-23T12:00:00Z"),
      cooldownMinutes: 15,
    });

    expect(result.breached).toBe(true);
    expect(result.errorRate).toBeCloseTo(0.1);
    expect(result.failedOperations).toBe(2);
    expect(result.totalOperations).toBe(20);
    expect(result.notified).toBe(true);
    expect(result.skippedReason).toBeNull();
    expect(result.channels).toEqual(["webhook"]);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://hooks.example.test/alert",
      expect.objectContaining({ method: "POST" }),
    );
    expect(insertValuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        alertType: "error_rate",
        observedRate: 0.1,
        threshold: 0.05,
        errorCount: 2,
        totalCount: 20,
        notified: true,
        channels: ["webhook"],
      }),
    );
  });

  it("records notified=false when no external admin channel succeeds", async () => {
    vi.stubEnv("ERROR_WEBHOOK_URL", "https://hooks.example.test/alert");
    vi.stubEnv("ADMIN_ALERT_EMAIL", "");
    vi.stubEnv("LOOPS_API_KEY", "");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );
    selectQueue.push(
      [
        { status: "completed", count: 1 },
        { status: "failed", count: 4 },
      ],
      [],
    );

    const result = await runErrorRateAlertCheck({
      now: new Date("2026-12-23T12:00:00Z"),
      cooldownMinutes: 15,
    });

    expect(result.breached).toBe(true);
    expect(result.notified).toBe(false);
    expect(result.channels).toEqual([]);
    expect(insertValuesMock).toHaveBeenCalledWith(
      expect.objectContaining({ notified: false, channels: [] }),
    );
  });

  it("does not alert when the error rate is at or below 5%", async () => {
    vi.stubEnv("ERROR_WEBHOOK_URL", "");
    selectQueue.push([
      { status: "completed", count: 19 },
      { status: "failed", count: 1 },
    ]);

    const result = await runErrorRateAlertCheck({
      now: new Date("2026-12-23T12:00:00Z"),
      threshold: 0.05,
    });

    expect(result.breached).toBe(false);
    expect(result.errorRate).toBeCloseTo(0.05);
    expect(result.notified).toBe(false);
    expect(result.skippedReason).toBe("below_threshold");
    expect(insertValuesMock).not.toHaveBeenCalled();
  });

  it("suppresses repeat alerts during the cooldown window", async () => {
    vi.stubEnv("ERROR_WEBHOOK_URL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    selectQueue.push(
      [{ status: "failed", count: 3 }],
      [{ id: "alert-recent" }],
    );

    const result = await runErrorRateAlertCheck({
      now: new Date("2026-12-23T12:00:00Z"),
      cooldownMinutes: 15,
    });

    expect(result.breached).toBe(true);
    expect(result.notified).toBe(false);
    expect(result.skippedReason).toBe("cooldown");
    expect(result.alertId).toBe("alert-recent");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(insertValuesMock).not.toHaveBeenCalled();
  });

  it("reports no operations when there are no recent mining runs", async () => {
    vi.stubEnv("ERROR_WEBHOOK_URL", "");
    selectQueue.push([]);

    const result = await runErrorRateAlertCheck({
      now: new Date("2026-12-23T12:00:00Z"),
    });

    expect(result.totalOperations).toBe(0);
    expect(result.notified).toBe(false);
    expect(result.skippedReason).toBe("no_operations");
  });
});
