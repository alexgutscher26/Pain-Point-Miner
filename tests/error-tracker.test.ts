import { describe, expect, it } from "vitest";
import {
  buildSentryEnvelope,
  buildSentryEvent,
  normalizeError,
  parseSentryDsn,
} from "@/lib/error-tracker";
import { reportClientError } from "@/lib/client-error-reporter";

describe("error tracker", () => {
  it("normalizes Error and non-Error values", () => {
    expect(normalizeError(new TypeError("bad input"))).toMatchObject({
      name: "TypeError",
      message: "bad input",
    });
    expect(normalizeError("plain failure")).toEqual({
      name: "Error",
      message: "plain failure",
    });
    expect(normalizeError({ name: "Custom", message: "oops" })).toEqual({
      name: "Custom",
      message: "oops",
    });
  });

  it("parses a valid Sentry DSN and rejects invalid values", () => {
    expect(
      parseSentryDsn("https://abc123@o123.ingest.sentry.io/456789"),
    ).toEqual({
      url: "https://o123.ingest.sentry.io/api/456789/envelope/",
      publicKey: "abc123",
    });
    expect(parseSentryDsn("")).toBeNull();
    expect(parseSentryDsn("not-a-url")).toBeNull();
    expect(parseSentryDsn("https://example.com/123")).toBeNull();
  });

  it("builds a Sentry envelope with header, item, and event", () => {
    const normalized = normalizeError(new Error("boom"));
    const event = buildSentryEvent(normalized, {
      source: "api",
      route: "/api/events",
      method: "POST",
      requestId: "req-1",
    });
    const envelope = buildSentryEnvelope(event);
    const lines = envelope.body.split("\n");

    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain(envelope.eventId);
    expect(JSON.parse(lines[1])).toEqual({ type: "event" });
    const payload = JSON.parse(lines[2]);
    expect(payload.event_id).toBe(envelope.eventId);
    expect(payload.exception.values[0].value).toBe("boom");
    expect(payload.tags).toMatchObject({
      source: "api",
      request_id: "req-1",
    });
  });

  it("makes client reporting safe when window is unavailable", () => {
    expect(() => reportClientError(new Error("ssr"))).not.toThrow();
  });
});
