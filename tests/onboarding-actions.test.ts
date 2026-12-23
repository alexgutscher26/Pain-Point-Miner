import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const where = vi.fn(() => Promise.resolve());
  const set = vi.fn(() => ({ where }));
  const update = vi.fn(() => ({ set }));
  const getServerSession = vi.fn();
  return { where, set, update, getServerSession };
});

vi.mock("@/lib/auth", () => ({
  getServerSession: mocks.getServerSession,
}));

vi.mock("@/lib/db", () => ({
  db: {
    update: mocks.update,
    query: { userPreferences: { findFirst: vi.fn() } },
    insert: vi.fn(),
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers()),
}));

import { saveAttributionSourceAction } from "@/app/onboarding/actions";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.where.mockImplementation(() => Promise.resolve());
  mocks.set.mockImplementation(() => ({ where: mocks.where }));
  mocks.update.mockImplementation(() => ({ set: mocks.set }));
  mocks.getServerSession.mockResolvedValue({ user: { id: "user_123" } });
});

describe("saveAttributionSourceAction", () => {
  it("saves a valid optional attribution answer on the user record", async () => {
    const result = await saveAttributionSourceAction(" Product_Hunt ");

    expect(result).toEqual({ success: true, saved: true });
    expect(mocks.update).toHaveBeenCalledTimes(1);
    expect(mocks.set).toHaveBeenCalledWith({
      attributionSource: "product_hunt",
      updatedAt: expect.any(Date),
    });
    expect(mocks.where).toHaveBeenCalledTimes(1);
  });

  it("leaves the field untouched for empty or invalid answers", async () => {
    expect(await saveAttributionSourceAction("")).toEqual({
      success: true,
      saved: false,
    });
    expect(await saveAttributionSourceAction("not-a-channel")).toEqual({
      success: true,
      saved: false,
    });
    expect(await saveAttributionSourceAction(null)).toEqual({
      success: true,
      saved: false,
    });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("rejects signed-out requests", async () => {
    mocks.getServerSession.mockResolvedValueOnce(null);
    await expect(saveAttributionSourceAction("x")).rejects.toThrow(
      "Unauthorized",
    );
    expect(mocks.update).not.toHaveBeenCalled();
  });
});
