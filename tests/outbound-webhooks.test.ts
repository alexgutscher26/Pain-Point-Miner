import { createHmac } from "node:crypto";
import { EventEmitter } from "node:events";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/user-integrations", () => ({
  getUserIntegrations: vi.fn(),
}));

const { httpsRequestMock } = vi.hoisted(() => ({ httpsRequestMock: vi.fn() }));
vi.mock("node:https", () => ({
  request: httpsRequestMock,
}));

import {
  deliverOutboundWebhook,
  deliverUserOutboundWebhook,
  signWebhookPayload,
  validateWebhookUrl,
  WEBHOOK_EVENT_HEADER,
  WEBHOOK_SIGNATURE_HEADER,
  WEBHOOK_TIMESTAMP_HEADER,
} from "@/lib/outbound-webhooks";
import { getUserIntegrations } from "@/lib/user-integrations";

const mockedGetUserIntegrations = vi.mocked(getUserIntegrations);
const publicDns = async () => [{ address: "93.184.216.34", family: 4 }];

describe("outbound webhooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates that webhook URLs are public HTTPS endpoints", () => {
    expect(validateWebhookUrl("https://hooks.example.com/events")).toEqual({
      ok: true,
      url: "https://hooks.example.com/events",
    });
    expect(validateWebhookUrl("http://hooks.example.com/events").ok).toBe(
      false,
    );
    expect(validateWebhookUrl("https://localhost/hook").ok).toBe(false);
    expect(validateWebhookUrl("https://localhost./hook").ok).toBe(false);
    expect(validateWebhookUrl("https://127.0.0.1/hook").ok).toBe(false);
    expect(validateWebhookUrl("https://10.0.0.5/hook").ok).toBe(false);
    expect(validateWebhookUrl("https://192.168.1.20/hook").ok).toBe(false);
    expect(validateWebhookUrl("https://169.254.169.254/latest").ok).toBe(false);
    expect(validateWebhookUrl("https://[::1]/hook").ok).toBe(false);
    expect(validateWebhookUrl("https://user:pass@hooks.example.com").ok).toBe(
      false,
    );
    expect(validateWebhookUrl("not a url").ok).toBe(false);
  });

  it("signs the timestamp and raw body with HMAC-SHA256", () => {
    const secret = "whsec_test_secret";
    const timestamp = "1766400000";
    const body = '{"event":"scan.completed"}';
    const expected = `sha256=${createHmac("sha256", secret)
      .update(`${timestamp}.${body}`)
      .digest("hex")}`;
    expect(signWebhookPayload(secret, timestamp, body)).toBe(expected);
  });

  it("delivers a signed scan.completed event", async () => {
    const now = new Date("2026-12-23T12:00:00.000Z");
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("ok", { status: 202 }));

    const result = await deliverOutboundWebhook({
      webhook: {
        url: "https://hooks.example.com/events",
        secret: "whsec_test_secret",
      },
      event: "scan.completed",
      data: { reportId: "report-123", newPainPoints: 4 },
      now,
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveDns: publicDns,
    });

    expect(result).toEqual({ ok: true, status: 202 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://hooks.example.com/events");
    expect(init.method).toBe("POST");
    expect(init.redirect).toBe("error");

    const headers = init.headers as Record<string, string>;
    const timestamp = Math.floor(now.getTime() / 1000).toString();
    expect(headers[WEBHOOK_EVENT_HEADER]).toBe("scan.completed");
    expect(headers[WEBHOOK_TIMESTAMP_HEADER]).toBe(timestamp);
    expect(headers[WEBHOOK_SIGNATURE_HEADER]).toBe(
      signWebhookPayload("whsec_test_secret", timestamp, String(init.body)),
    );

    const payload = JSON.parse(String(init.body)) as {
      event: string;
      data: { reportId: string; newPainPoints: number };
      createdAt: string;
    };
    expect(payload.event).toBe("scan.completed");
    expect(payload.data).toEqual({
      reportId: "report-123",
      newPainPoints: 4,
    });
    expect(payload.createdAt).toBe(now.toISOString());
  });

  it("reports receiver errors and network failures", async () => {
    const failedResponse = await deliverOutboundWebhook({
      webhook: {
        url: "https://hooks.example.com/events",
        secret: "s".repeat(16),
      },
      event: "webhook.test",
      data: {},
      fetchImpl: vi
        .fn()
        .mockResolvedValue(
          new Response("receiver exploded", { status: 500 }),
        ) as unknown as typeof fetch,
      resolveDns: publicDns,
    });
    expect(failedResponse.ok).toBe(false);
    expect(failedResponse.status).toBe(500);
    expect(failedResponse.error).toContain("HTTP 500");

    const networkError = await deliverOutboundWebhook({
      webhook: {
        url: "https://hooks.example.com/events",
        secret: "s".repeat(16),
      },
      event: "webhook.test",
      data: {},
      fetchImpl: vi
        .fn()
        .mockRejectedValue(
          new Error("connection refused"),
        ) as unknown as typeof fetch,
      resolveDns: publicDns,
    });
    expect(networkError).toEqual({
      ok: false,
      status: null,
      error: "connection refused",
    });
  });

  it("blocks private webhook URLs at delivery time", async () => {
    const fetchMock = vi.fn();
    const result = await deliverOutboundWebhook({
      webhook: { url: "https://127.0.0.1/internal", secret: "s".repeat(16) },
      event: "webhook.test",
      data: {},
      fetchImpl: fetchMock as unknown as typeof fetch,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("local or private");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("blocks hostnames whose DNS resolves to private or loopback addresses", async () => {
    const fetchMock = vi.fn();

    const localtest = await deliverOutboundWebhook({
      webhook: { url: "https://localtest.me/hook", secret: "s".repeat(16) },
      event: "webhook.test",
      data: {},
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveDns: async () => [{ address: "::1", family: 6 }],
    });
    expect(localtest.ok).toBe(false);
    expect(localtest.error).toContain("local or private");

    const nipIo = await deliverOutboundWebhook({
      webhook: { url: "https://127.0.0.1.nip.io/hook", secret: "s".repeat(16) },
      event: "webhook.test",
      data: {},
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveDns: async () => [{ address: "127.0.0.1", family: 4 }],
    });
    expect(nipIo.ok).toBe(false);
    expect(nipIo.error).toContain("local or private");
    expect(fetchMock).not.toHaveBeenCalled();

    const resolveDns = vi.fn();
    const trailingDot = await deliverOutboundWebhook({
      webhook: { url: "https://localhost./hook", secret: "s".repeat(16) },
      event: "webhook.test",
      data: {},
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveDns,
    });
    expect(trailingDot.ok).toBe(false);
    expect(trailingDot.error).toContain("local or private");
    expect(resolveDns).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects webhook hostnames that fail DNS resolution", async () => {
    const fetchMock = vi.fn();
    const result = await deliverOutboundWebhook({
      webhook: {
        url: "https://missing.example.com/hook",
        secret: "s".repeat(16),
      },
      event: "webhook.test",
      data: {},
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveDns: async () => {
        throw new Error("ENOTFOUND");
      },
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("Could not resolve");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("delivers through a DNS-pinned HTTPS request without a custom fetch", async () => {
    httpsRequestMock.mockImplementation(
      (options: Record<string, unknown>, callback: (res: unknown) => void) => {
        const request = new EventEmitter() as EventEmitter & {
          write: ReturnType<typeof vi.fn>;
          end: ReturnType<typeof vi.fn>;
          setTimeout: ReturnType<typeof vi.fn>;
          destroy: ReturnType<typeof vi.fn>;
        };
        request.write = vi.fn();
        request.end = vi.fn();
        request.setTimeout = vi.fn();
        request.destroy = vi.fn();
        expect(options).toBeDefined();
        queueMicrotask(() => {
          const response = new EventEmitter() as EventEmitter & {
            statusCode: number;
          };
          response.statusCode = 203;
          callback(response);
          response.emit("data", Buffer.from("ok"));
          response.emit("end");
        });
        return request;
      },
    );

    const result = await deliverOutboundWebhook({
      webhook: {
        url: "https://hooks.example.com/events",
        secret: "whsec_test_secret",
      },
      event: "webhook.test",
      data: { hello: "world" },
      resolveDns: async () => [{ address: "93.184.216.34", family: 4 }],
    });

    expect(result).toEqual({ ok: true, status: 203 });
    expect(httpsRequestMock).toHaveBeenCalledTimes(1);
    const [options, callback] = httpsRequestMock.mock.calls[0] as [
      Record<string, unknown> & {
        lookup: (
          host: string,
          opts: { all?: boolean },
          cb: (...args: unknown[]) => void,
        ) => void;
      },
      (res: unknown) => void,
    ];
    expect(typeof callback).toBe("function");
    expect(options.hostname).toBe("hooks.example.com");
    expect(options.method).toBe("POST");
    expect(options.servername).toBe("hooks.example.com");
    expect(options.path).toBe("/events");

    const allCallback = vi.fn();
    options.lookup("hooks.example.com", { all: true }, allCallback);
    expect(allCallback).toHaveBeenCalledWith(null, [
      { address: "93.184.216.34", family: 4 },
    ]);

    const singleCallback = vi.fn();
    options.lookup("hooks.example.com", { all: false }, singleCallback);
    expect(singleCallback).toHaveBeenCalledWith(null, "93.184.216.34", 4);
  });

  it("gates webhook delivery by plan and saved configuration", async () => {
    const fetchMock = vi.fn();

    const founderResult = await deliverUserOutboundWebhook({
      userId: "user-founder",
      plan: "founder",
      event: "scan.completed",
      data: {},
      fetchImpl: fetchMock as unknown as typeof fetch,
    });
    expect(founderResult.ok).toBe(false);
    expect(founderResult.skipped).toBe(true);
    expect(founderResult.skippedReason).toBe("plan");
    expect(mockedGetUserIntegrations).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();

    mockedGetUserIntegrations.mockResolvedValueOnce({
      notion: null,
      webhook: null,
    });
    const unconfigured = await deliverUserOutboundWebhook({
      userId: "user-pro",
      plan: "professional",
      event: "scan.completed",
      data: {},
      fetchImpl: fetchMock as unknown as typeof fetch,
    });
    expect(unconfigured.skipped).toBe(true);
    expect(unconfigured.skippedReason).toBe("not_configured");
    expect(fetchMock).not.toHaveBeenCalled();

    mockedGetUserIntegrations.mockResolvedValueOnce({
      notion: null,
      webhook: {
        url: "https://hooks.example.com/events",
        secret: "whsec_test_secret",
        enabled: true,
      },
    });
    fetchMock.mockResolvedValueOnce(new Response("ok", { status: 200 }));
    const delivered = await deliverUserOutboundWebhook({
      userId: "user-pro",
      plan: "professional",
      event: "scan.completed",
      data: { reportId: "report-123" },
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveDns: publicDns,
    });
    expect(delivered).toEqual({ ok: true, status: 200 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
