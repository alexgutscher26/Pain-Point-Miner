import { describe, expect, it } from "vitest";
import {
  FUNNEL_EVENTS,
  sanitizeFunnelProperties,
  trackFunnelEvent,
} from "@/lib/analytics";
import { parseFunnelEventPayload } from "@/lib/funnel";

describe("funnel analytics", () => {
  it("sanitizes properties to small primitives", () => {
    const safe = sanitizeFunnelProperties({
      plan: "founder",
      amount: 149,
      ok: true,
      missing: undefined,
      nested: { bad: true } as unknown as string,
      long: "x".repeat(500),
      "bad key": "drop",
    });

    expect(safe).toEqual({
      plan: "founder",
      amount: 149,
      ok: true,
      long: "x".repeat(200),
    });
  });

  it("validates beacon payloads", () => {
    const valid = parseFunnelEventPayload({
      name: "cta_clicked",
      properties: { cta: "hero", plan: "founder" },
      path: "/pricing",
      timestamp: 1_700_000_000_000,
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.name).toBe("cta_clicked");
      expect(valid.data.properties).toEqual({
        cta: "hero",
        plan: "founder",
      });
    }

    expect(parseFunnelEventPayload({ name: "not_an_event" }).success).toBe(
      false,
    );
    expect(
      parseFunnelEventPayload({
        name: "cta_clicked",
        properties: { nested: { bad: true } },
      }).success,
    ).toBe(false);
    expect(
      parseFunnelEventPayload({
        name: "cta_clicked",
        extra: "unknown field",
      }).success,
    ).toBe(false);
  });

  it("exposes every required funnel event", () => {
    expect(FUNNEL_EVENTS).toEqual(
      expect.arrayContaining([
        "landing_view",
        "pricing_view",
        "cta_clicked",
        "signup_started",
        "signup_completed",
        "scan_started",
        "scan_completed",
        "report_opened",
        "spec_copied",
        "spec_downloaded",
        "upgrade_clicked",
        "checkout_started",
        "checkout_completed",
      ]),
    );
  });

  it("is safe to call during SSR without window", () => {
    expect(() =>
      trackFunnelEvent("landing_view", { source: "ssr" }),
    ).not.toThrow();
  });
});
