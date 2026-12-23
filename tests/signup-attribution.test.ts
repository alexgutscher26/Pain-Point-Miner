import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildAttributionCookieString,
  type SignupAttribution,
} from "@/lib/attribution";

const mocks = vi.hoisted(() => {
  const where = vi.fn(() => Promise.resolve());
  const set = vi.fn(() => ({ where }));
  const update = vi.fn(() => ({ set }));
  const trackServerFunnelEvent = vi.fn();
  return { update, set, where, trackServerFunnelEvent };
});

vi.mock("@/lib/db", () => ({
  db: { update: mocks.update },
}));

vi.mock("@/lib/funnel", () => ({
  trackServerFunnelEvent: mocks.trackServerFunnelEvent,
}));

import {
  recordSignupAttribution,
  trackOAuthSignupCompleted,
} from "@/lib/signup-attribution";

const attribution: SignupAttribution = {
  utmSource: "producthunt",
  utmMedium: "launch",
  utmCampaign: "2_0-launch",
  referrer: "https://www.google.com/search?q=reddit+pains",
  referrerHost: "www.google.com",
  landingPath: "/",
};

function cookieHeader(value: SignupAttribution): string {
  return `theme=dark; ${buildAttributionCookieString(value)}`;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.where.mockImplementation(() => Promise.resolve());
  mocks.set.mockImplementation(() => ({ where: mocks.where }));
  mocks.update.mockImplementation(() => ({ set: mocks.set }));
});

describe("recordSignupAttribution", () => {
  it("stores first-touch attribution on the new user", async () => {
    const result = await recordSignupAttribution(
      "user_123",
      cookieHeader(attribution),
    );

    expect(result).toEqual(attribution);
    expect(mocks.update).toHaveBeenCalledTimes(1);
    expect(mocks.set).toHaveBeenCalledWith({
      utmSource: "producthunt",
      utmMedium: "launch",
      utmCampaign: "2_0-launch",
      signupReferrer: "https://www.google.com/search?q=reddit+pains",
      signupLandingPath: "/",
      updatedAt: expect.any(Date),
    });
    expect(mocks.where).toHaveBeenCalledTimes(1);
  });

  it("does nothing when no attribution cookie is present", async () => {
    expect(await recordSignupAttribution("user_123", "theme=dark")).toBeNull();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("does not block signup when storing attribution fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.set.mockImplementationOnce(() => {
      throw new Error("database unavailable");
    });

    await expect(
      recordSignupAttribution("user_123", cookieHeader(attribution)),
    ).resolves.toEqual(attribution);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});

describe("trackOAuthSignupCompleted", () => {
  it("emits signup_completed for OAuth callback paths only", () => {
    trackOAuthSignupCompleted("/sign-up/email", attribution);
    expect(mocks.trackServerFunnelEvent).not.toHaveBeenCalled();

    trackOAuthSignupCompleted("/callback/github", attribution);
    expect(mocks.trackServerFunnelEvent).toHaveBeenCalledWith(
      "signup_completed",
      {
        method: "github",
        source: "producthunt",
        utmSource: "producthunt",
        utmMedium: "launch",
        utmCampaign: "2_0-launch",
        referrer: "https://www.google.com/search?q=reddit+pains",
        referrerHost: "www.google.com",
        landingPath: "/",
      },
      { path: "/callback/github", source: "auth" },
    );
  });

  it("uses direct source when no attribution exists and skips missing paths", () => {
    trackOAuthSignupCompleted("/callback/github", null);
    expect(mocks.trackServerFunnelEvent).toHaveBeenCalledWith(
      "signup_completed",
      { method: "github", source: "direct" },
      { path: "/callback/github", source: "auth" },
    );

    mocks.trackServerFunnelEvent.mockClear();
    trackOAuthSignupCompleted(null, attribution);
    expect(mocks.trackServerFunnelEvent).not.toHaveBeenCalled();
  });

  it("uses the callback route param when the path is the dynamic pattern", () => {
    trackOAuthSignupCompleted("/callback/:id", null, "github");
    expect(mocks.trackServerFunnelEvent).toHaveBeenCalledWith(
      "signup_completed",
      { method: "github", source: "direct" },
      { path: "/callback/:id", source: "auth" },
    );

    mocks.trackServerFunnelEvent.mockClear();
    trackOAuthSignupCompleted("/callback/:id", null);
    expect(mocks.trackServerFunnelEvent).toHaveBeenCalledWith(
      "signup_completed",
      { method: "social", source: "direct" },
      { path: "/callback/:id", source: "auth" },
    );
  });
});
