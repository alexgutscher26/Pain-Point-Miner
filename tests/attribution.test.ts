import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ATTRIBUTION_COOKIE_MAX_AGE_SECONDS,
  ATTRIBUTION_COOKIE_NAME,
  ATTRIBUTION_SOURCE_OPTIONS,
  attributionCheckoutMetadata,
  attributionEventProperties,
  attributionToUserFields,
  buildAttributionCookieString,
  captureFirstTouchAttribution,
  extractAttribution,
  getClientAttribution,
  normalizeAttributionSource,
  parseAttributionCookieHeader,
  sanitizeAttribution,
} from "@/lib/attribution";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("first-touch attribution", () => {
  it("extracts UTM values, external referrer, and landing path", () => {
    expect(
      extractAttribution({
        search:
          "?utm_source=producthunt&utm_medium=launch&utm_campaign=2_0-launch&utm_content=post-1&utm_term=reddit+pains",
        referrer: "https://www.google.com/search?q=reddit+pain+points",
        landingPath: "/pricing?ref=hero",
        currentOrigin: "https://threddiq.com",
      }),
    ).toEqual({
      utmSource: "producthunt",
      utmMedium: "launch",
      utmCampaign: "2_0-launch",
      utmContent: "post-1",
      utmTerm: "reddit pains",
      referrer: "https://www.google.com/search?q=reddit+pain+points",
      referrerHost: "www.google.com",
      landingPath: "/pricing",
    });
  });

  it("captures external referrer without UTM", () => {
    expect(
      extractAttribution({
        search: "",
        referrer: "https://news.ycombinator.com/item?id=123",
        landingPath: "/",
        currentOrigin: "https://threddiq.com",
      }),
    ).toEqual({
      referrer: "https://news.ycombinator.com/item?id=123",
      referrerHost: "news.ycombinator.com",
      landingPath: "/",
    });
  });

  it("ignores direct visits and same-origin referrers", () => {
    expect(
      extractAttribution({
        search: "",
        referrer: "https://threddiq.com/pricing",
        landingPath: "/sign-up",
        currentOrigin: "https://threddiq.com",
      }),
    ).toBeNull();
    expect(extractAttribution({ search: "?foo=bar" })).toBeNull();
    expect(
      extractAttribution({ search: "", referrer: "javascript:alert(1)" }),
    ).toBeNull();
  });

  it("sanitizes long values and control characters", () => {
    const longSource = `  product\u0000hunt${"x".repeat(200)}  `;
    const result = extractAttribution({
      search: `?utm_source=${encodeURIComponent(longSource)}`,
      landingPath: "//evil.example/path",
    });
    expect(result?.utmSource).toHaveLength(120);
    expect(result?.utmSource?.startsWith("producthunt")).toBe(true);
    expect(result?.landingPath).toBeUndefined();
  });

  it("rejects unsafe cookie payloads and non-attribution data", () => {
    expect(sanitizeAttribution(null)).toBeNull();
    expect(sanitizeAttribution([])).toBeNull();
    expect(sanitizeAttribution({ landingPath: "/" })).toBeNull();
    expect(sanitizeAttribution({ referrer: "ftp://example.com" })).toBeNull();
    expect(
      sanitizeAttribution({ utmSource: "x", landingPath: "https://bad" }),
    ).toEqual({ utmSource: "x" });
  });
});

describe("attribution cookie", () => {
  const attribution = {
    utmSource: "x",
    utmMedium: "social",
    utmCampaign: "launch",
    landingPath: "/blog",
  };

  it("builds a first-party 90-day cookie", () => {
    const cookie = buildAttributionCookieString(attribution, { secure: true });
    expect(ATTRIBUTION_COOKIE_MAX_AGE_SECONDS).toBe(90 * 24 * 60 * 60);
    expect(cookie).toContain(`${ATTRIBUTION_COOKIE_NAME}=`);
    expect(cookie).toContain(`Max-Age=${ATTRIBUTION_COOKIE_MAX_AGE_SECONDS}`);
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("; Secure");
  });

  it("parses the cookie from a header with other cookies", () => {
    const cookie = buildAttributionCookieString(attribution);
    const parsed = parseAttributionCookieHeader(
      `theme=dark; ${cookie}; session=abc`,
    );
    expect(parsed).toEqual(attribution);
  });

  it("returns null for missing or malformed cookies", () => {
    expect(parseAttributionCookieHeader(null)).toBeNull();
    expect(parseAttributionCookieHeader("other=value")).toBeNull();
    expect(
      parseAttributionCookieHeader(`${ATTRIBUTION_COOKIE_NAME}=%7Bbad`),
    ).toBeNull();
    expect(
      parseAttributionCookieHeader(
        `${ATTRIBUTION_COOKIE_NAME}=${encodeURIComponent(JSON.stringify({ landingPath: "/" }))}`,
      ),
    ).toBeNull();
  });

  it("keeps the first touch in the browser and ignores later UTM values", () => {
    let cookieValue = "";
    vi.stubGlobal("window", {
      location: {
        search: "?utm_source=producthunt&utm_medium=launch",
        pathname: "/",
        origin: "https://threddiq.com",
        protocol: "https:",
      },
    });
    vi.stubGlobal("document", {
      referrer: "https://www.google.com/",
      get cookie() {
        return cookieValue;
      },
      set cookie(value: string) {
        cookieValue = value.split(";")[0] ?? "";
      },
    });

    const first = captureFirstTouchAttribution();
    expect(first?.utmSource).toBe("producthunt");
    expect(first?.referrerHost).toBe("www.google.com");
    expect(cookieValue).toContain(`${ATTRIBUTION_COOKIE_NAME}=`);

    vi.stubGlobal("window", {
      location: {
        search: "?utm_source=x",
        pathname: "/sign-up",
        origin: "https://threddiq.com",
        protocol: "https:",
      },
    });
    expect(captureFirstTouchAttribution()?.utmSource).toBe("producthunt");
    expect(getClientAttribution()?.utmCampaign).toBeUndefined();
    expect(getClientAttribution()?.utmSource).toBe("producthunt");
  });

  it("is safe during SSR", () => {
    expect(captureFirstTouchAttribution()).toBeNull();
    expect(getClientAttribution()).toBeNull();
  });
});

describe("attribution outputs", () => {
  it("builds funnel event properties with source", () => {
    expect(
      attributionEventProperties({
        utmSource: "producthunt",
        utmMedium: "launch",
        utmCampaign: "2_0-launch",
        utmContent: "post-1",
        utmTerm: "pains",
        referrer: "https://www.google.com/search?q=pains",
        referrerHost: "www.google.com",
        landingPath: "/",
      }),
    ).toEqual({
      source: "producthunt",
      utmSource: "producthunt",
      utmMedium: "launch",
      utmCampaign: "2_0-launch",
      utmContent: "post-1",
      utmTerm: "pains",
      referrer: "https://www.google.com/search?q=pains",
      referrerHost: "www.google.com",
      landingPath: "/",
    });
    expect(attributionEventProperties(null)).toEqual({ source: "direct" });
    expect(
      attributionEventProperties({ referrerHost: "news.ycombinator.com" }),
    ).toEqual({
      source: "news.ycombinator.com",
      referrerHost: "news.ycombinator.com",
    });
  });

  it("maps attribution onto user columns", () => {
    expect(
      attributionToUserFields({
        utmSource: "x",
        utmMedium: "social",
        utmCampaign: "launch",
        utmContent: "thread",
        utmTerm: "saas",
        referrer: "https://x.com/post/1",
        referrerHost: "x.com",
        landingPath: "/pricing",
      }),
    ).toEqual({
      utmSource: "x",
      utmMedium: "social",
      utmCampaign: "launch",
      utmContent: "thread",
      utmTerm: "saas",
      signupReferrer: "https://x.com/post/1",
      signupLandingPath: "/pricing",
    });
    expect(attributionToUserFields(null)).toEqual({});
  });

  it("normalizes self-reported attribution sources", () => {
    expect(normalizeAttributionSource("X")).toBe("x");
    expect(normalizeAttributionSource(" product_hunt ")).toBe("product_hunt");
    expect(normalizeAttributionSource("unknown")).toBeNull();
    expect(normalizeAttributionSource("")).toBeNull();
    expect(normalizeAttributionSource(null)).toBeNull();
    expect(ATTRIBUTION_SOURCE_OPTIONS.map((option) => option.value)).toContain(
      "ai_assistant",
    );
    expect(
      ATTRIBUTION_SOURCE_OPTIONS.find((option) => option.value === "other")
        ?.label,
    ).toBe("Other");
  });

  it("builds checkout metadata with only stored values", () => {
    expect(
      attributionCheckoutMetadata({
        attributionSource: "product_hunt",
        utmSource: "producthunt",
        utmMedium: null,
        utmCampaign: "launch",
        signupReferrer: "https://www.producthunt.com/posts/threddiq",
      }),
    ).toEqual({
      attributionSource: "product_hunt",
      utmSource: "producthunt",
      utmCampaign: "launch",
      signupReferrer: "https://www.producthunt.com/posts/threddiq",
    });
    expect(attributionCheckoutMetadata(null)).toEqual({});
    expect(attributionCheckoutMetadata({ utmSource: "   " })).toEqual({});
  });
});
