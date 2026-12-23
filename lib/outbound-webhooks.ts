import { createHmac, randomUUID } from "node:crypto";
import { lookup as dnsLookup } from "node:dns/promises";
import { request as httpsRequest } from "node:https";
import { isIP } from "node:net";
import { getPlanEntitlements, type BillingPlan } from "@/lib/plan-entitlements";
import {
  getUserIntegrations,
  type WebhookIntegrationConfig,
} from "@/lib/user-integrations";

export type OutboundWebhookEvent = "scan.completed" | "webhook.test";

export type WebhookDeliveryResult = {
  ok: boolean;
  status: number | null;
  error?: string;
  skipped?: boolean;
};

export type WebhookDnsAddress = {
  address: string;
  family?: number;
};

export type WebhookDnsResolver = (
  hostname: string,
) => Promise<WebhookDnsAddress[]>;

export const WEBHOOK_SIGNATURE_HEADER = "X-PainPointMiner-Signature";
export const WEBHOOK_TIMESTAMP_HEADER = "X-PainPointMiner-Timestamp";
export const WEBHOOK_EVENT_HEADER = "X-PainPointMiner-Event";

function normalizeHostname(hostname: string): string {
  return hostname
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/\.+$/, "");
}

export function isPrivateOrReservedIp(address: string): boolean {
  const host = normalizeHostname(address);
  if (!host) return true;

  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const parts = ipv4Match.slice(1).map(Number);
    if (parts.some((part) => part > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 192 && b === 0 && parts[2] === 0) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
    if (a >= 224) return true;
    return false;
  }

  if (host.includes(":")) {
    if (
      host === "::" ||
      host === "::1" ||
      host === "0:0:0:0:0:0:0:0" ||
      host === "0:0:0:0:0:0:0:1"
    ) {
      return true;
    }
    if (/^(fc|fd|fe80|ff)/i.test(host)) return true;
    if (host.startsWith("::ffff:")) return true;
  }

  return false;
}

function isPrivateOrReservedHost(hostname: string): boolean {
  const host = normalizeHostname(hostname);
  if (!host) return true;

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "metadata.google.internal" ||
    host === "metadata"
  ) {
    return true;
  }

  return isPrivateOrReservedIp(host);
}

export function validateWebhookUrl(
  raw: string,
): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Webhook URL is required." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Enter a valid webhook URL." };
  }

  if (parsed.protocol !== "https:") {
    return {
      ok: false,
      error: "Webhook URL must use HTTPS.",
    };
  }
  if (parsed.username || parsed.password) {
    return {
      ok: false,
      error: "Webhook URL must not include credentials.",
    };
  }
  if (isPrivateOrReservedHost(parsed.hostname)) {
    return {
      ok: false,
      error: "Webhook URL cannot target a local or private network address.",
    };
  }

  return { ok: true, url: parsed.toString() };
}

const defaultResolveDns: WebhookDnsResolver = async (hostname) => {
  const results = await dnsLookup(hostname, { all: true, verbatim: true });
  return results.map((entry) => ({
    address: entry.address,
    family: entry.family,
  }));
};

type WebhookTarget =
  | {
      ok: true;
      url: URL;
      address: string;
      family: 4 | 6;
    }
  | { ok: false; error: string };

export async function resolveWebhookTarget(
  rawUrl: string,
  resolveDns: WebhookDnsResolver = defaultResolveDns,
): Promise<WebhookTarget> {
  const validation = validateWebhookUrl(rawUrl);
  if (!validation.ok) return validation;

  const parsed = new URL(validation.url);
  const host = normalizeHostname(parsed.hostname);
  const literalFamily = isIP(host);

  let addresses: WebhookDnsAddress[];
  if (literalFamily !== 0) {
    addresses = [{ address: host, family: literalFamily }];
  } else {
    try {
      addresses = await resolveDns(host);
    } catch {
      return {
        ok: false,
        error:
          "Could not resolve the webhook hostname. Check the URL and try again.",
      };
    }
  }

  if (!addresses || addresses.length === 0) {
    return {
      ok: false,
      error:
        "Could not resolve the webhook hostname. Check the URL and try again.",
    };
  }

  for (const entry of addresses) {
    if (!entry?.address || isPrivateOrReservedIp(entry.address)) {
      return {
        ok: false,
        error: "Webhook URL cannot target a local or private network address.",
      };
    }
  }

  const primary = addresses[0];
  return {
    ok: true,
    url: parsed,
    address: normalizeHostname(primary.address),
    family: (primary.family === 6 || isIP(primary.address) === 6 ? 6 : 4) as
      4 | 6,
  };
}

export function signWebhookPayload(
  secret: string,
  timestamp: string | number,
  body: string,
): string {
  const digest = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
  return `sha256=${digest}`;
}

function sendPinnedHttpsRequest(input: {
  url: URL;
  address: string;
  family: 4 | 6;
  headers: Record<string, string>;
  body: string;
  timeoutMs: number;
}): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const hostname = normalizeHostname(input.url.hostname);
    const request = httpsRequest(
      {
        protocol: "https:",
        hostname,
        port: input.url.port ? Number(input.url.port) : 443,
        path: `${input.url.pathname}${input.url.search}`,
        method: "POST",
        headers: {
          ...input.headers,
          "Content-Length": Buffer.byteLength(input.body),
        },
        servername: hostname,
        lookup: ((
          _host: string,
          options: { all?: boolean } | undefined,
          callback: (
            err: Error | null,
            address: string | Array<{ address: string; family: number }>,
            family?: number,
          ) => void,
        ) => {
          if (options?.all) {
            callback(null, [{ address: input.address, family: input.family }]);
            return;
          }
          callback(null, input.address, input.family);
        }) as never,
      },
      (response) => {
        const chunks: Buffer[] = [];
        let total = 0;
        response.on("data", (chunk: Buffer) => {
          if (total < 1024) {
            chunks.push(chunk);
            total += chunk.length;
          }
        });
        response.on("error", (error) => {
          if (!settled) {
            settled = true;
            reject(error);
          }
        });
        response.on("end", () => {
          if (settled) return;
          settled = true;
          resolve({
            status: response.statusCode ?? 0,
            text: Buffer.concat(chunks).toString("utf8").slice(0, 1000),
          });
        });
      },
    );

    request.setTimeout(input.timeoutMs, () => {
      request.destroy(new Error("Webhook request timed out after 8 seconds."));
    });
    request.on("error", (error) => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    });
    request.write(input.body);
    request.end();
  });
}

export async function deliverOutboundWebhook(input: {
  webhook: Pick<WebhookIntegrationConfig, "url" | "secret">;
  event: OutboundWebhookEvent;
  data: Record<string, unknown>;
  now?: Date;
  fetchImpl?: typeof fetch;
  resolveDns?: WebhookDnsResolver;
}): Promise<WebhookDeliveryResult> {
  const target = await resolveWebhookTarget(
    input.webhook.url,
    input.resolveDns,
  );
  if (!target.ok) {
    return { ok: false, status: null, error: target.error };
  }
  if (!input.webhook.secret.trim()) {
    return {
      ok: false,
      status: null,
      error: "Webhook signing secret is missing.",
    };
  }

  const now = input.now ?? new Date();
  const timestamp = Math.floor(now.getTime() / 1000).toString();
  const body = JSON.stringify({
    id: randomUUID(),
    event: input.event,
    createdAt: now.toISOString(),
    data: input.data,
  });
  const signature = signWebhookPayload(input.webhook.secret, timestamp, body);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": "PainPointMiner-Webhooks/1.0",
    [WEBHOOK_EVENT_HEADER]: input.event,
    [WEBHOOK_TIMESTAMP_HEADER]: timestamp,
    [WEBHOOK_SIGNATURE_HEADER]: signature,
  };

  if (input.fetchImpl) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await input.fetchImpl(target.url.toString(), {
        method: "POST",
        headers,
        body,
        redirect: "error",
        signal: controller.signal,
      });

      if (response.ok) {
        return { ok: true, status: response.status };
      }

      let detail = "";
      try {
        detail = (await response.text()).trim().slice(0, 200);
      } catch {
        detail = "";
      }
      return {
        ok: false,
        status: response.status,
        error: `Receiver returned HTTP ${response.status}${detail ? `: ${detail}` : ""}`,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Webhook delivery failed.";
      return {
        ok: false,
        status: null,
        error:
          error instanceof Error && error.name === "AbortError"
            ? "Webhook request timed out after 8 seconds."
            : message,
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  try {
    const response = await sendPinnedHttpsRequest({
      url: target.url,
      address: target.address,
      family: target.family,
      headers,
      body,
      timeoutMs: 8000,
    });
    if (response.status >= 200 && response.status < 300) {
      return { ok: true, status: response.status };
    }
    const detail = response.text.trim().slice(0, 200);
    return {
      ok: false,
      status: response.status,
      error: `Receiver returned HTTP ${response.status}${detail ? `: ${detail}` : ""}`,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Webhook delivery failed.";
    return { ok: false, status: null, error: message };
  }
}

export async function deliverUserOutboundWebhook(input: {
  userId: string;
  plan: BillingPlan;
  event: OutboundWebhookEvent;
  data: Record<string, unknown>;
  fetchImpl?: typeof fetch;
  resolveDns?: WebhookDnsResolver;
}): Promise<WebhookDeliveryResult & { skippedReason?: string }> {
  if (!getPlanEntitlements(input.plan).hasOutboundWebhooks) {
    return {
      ok: false,
      status: null,
      skipped: true,
      skippedReason: "plan",
      error: "Outbound webhooks require the Studio Master (Pro) plan.",
    };
  }

  const integrations = await getUserIntegrations(input.userId);
  const webhook = integrations.webhook;
  if (!webhook || !webhook.enabled) {
    return {
      ok: false,
      status: null,
      skipped: true,
      skippedReason: "not_configured",
      error: "No enabled webhook is configured.",
    };
  }

  return deliverOutboundWebhook({
    webhook,
    event: input.event,
    data: input.data,
    fetchImpl: input.fetchImpl,
    resolveDns: input.resolveDns,
  });
}
