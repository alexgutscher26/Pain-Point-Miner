"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Loader2, Trash2, Zap } from "lucide-react";
import { toast } from "sonner";
import { PlanGate } from "@/components/dashboard/plan-gate";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import type { BillingPlan } from "@/lib/plan-entitlements";
import { cn } from "@/lib/utils";

export interface PublicIntegrationsState {
  notion: {
    configured: boolean;
    parentPageId: string | null;
    hasToken: boolean;
  };
  webhook: {
    configured: boolean;
    url: string | null;
    enabled: boolean;
    hasSecret: boolean;
  };
}

const inputClass =
  "h-10 w-full rounded-lg border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 transition-all outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200";

const labelClass =
  "block font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase";

async function readApiError(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const parsed = (await response.json()) as {
      message?: unknown;
      error?: unknown;
    };
    if (typeof parsed.message === "string" && parsed.message.trim()) {
      return parsed.message;
    }
    if (typeof parsed.error === "string" && parsed.error.trim()) {
      return parsed.error;
    }
  } catch {
    // Ignore non-JSON error bodies.
  }
  return fallback;
}

function StatusBadge({
  tone,
  children,
}: {
  tone: "connected" | "muted" | "locked";
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center rounded-md px-2.5 py-1 font-mono text-[11px] font-medium",
        tone === "connected" && "bg-[#e8f5ec] text-[#1c6e30]",
        tone === "muted" &&
          "border border-neutral-200 bg-white text-neutral-600",
        tone === "locked" &&
          "border border-orange-200 bg-orange-50 text-[#9a3412]",
      )}
    >
      {children}
    </span>
  );
}

export function IntegrationSettings({
  initialIntegrations,
  currentPlan,
  hasNotionExport,
  hasOutboundWebhooks,
}: {
  initialIntegrations: PublicIntegrationsState;
  currentPlan: BillingPlan;
  hasNotionExport: boolean;
  hasOutboundWebhooks: boolean;
}) {
  const [notion, setNotion] = useState(initialIntegrations.notion);
  const [notionToken, setNotionToken] = useState("");
  const [notionParentPageId, setNotionParentPageId] = useState(
    initialIntegrations.notion.parentPageId ?? "",
  );
  const [notionError, setNotionError] = useState<string | null>(null);
  const [notionBusy, setNotionBusy] = useState(false);

  const [webhook, setWebhook] = useState(initialIntegrations.webhook);
  const [webhookUrl, setWebhookUrl] = useState(
    initialIntegrations.webhook.url ?? "",
  );
  const [webhookSecret, setWebhookSecret] = useState("");
  const [webhookEnabled, setWebhookEnabled] = useState(
    initialIntegrations.webhook.configured
      ? initialIntegrations.webhook.enabled
      : true,
  );
  const [generatedSecret, setGeneratedSecret] = useState<string | null>(null);
  const [secretCopied, setSecretCopied] = useState(false);
  const [webhookError, setWebhookError] = useState<string | null>(null);
  const [webhookBusy, setWebhookBusy] = useState<
    "save" | "test" | "disconnect" | null
  >(null);
  const [testStatus, setTestStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleNotionSave() {
    if (notionBusy) return;
    setNotionError(null);
    const token = notionToken.trim();
    const parent = notionParentPageId.trim();
    if (!token && !notion.hasToken) {
      setNotionError("Enter your Notion integration token.");
      return;
    }
    if (!parent) {
      setNotionError("Enter a Notion parent page ID or page URL.");
      return;
    }

    setNotionBusy(true);
    try {
      const response = await fetch("/api/integrations/notion", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notionToken: token || undefined,
          notionParentPageId: parent,
        }),
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Unable to save Notion settings."),
        );
      }
      const data = (await response.json()) as {
        notion: PublicIntegrationsState["notion"];
      };
      setNotion(data.notion);
      setNotionParentPageId(data.notion.parentPageId ?? "");
      setNotionToken("");
      toast.success("Notion export connected.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to save Notion settings.";
      setNotionError(message);
      toast.error(message);
    } finally {
      setNotionBusy(false);
    }
  }

  async function handleNotionDisconnect() {
    if (notionBusy) return;
    setNotionError(null);
    setNotionBusy(true);
    try {
      const response = await fetch("/api/integrations/notion", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disconnect: true }),
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Unable to disconnect Notion."),
        );
      }
      const data = (await response.json()) as {
        notion: PublicIntegrationsState["notion"];
      };
      setNotion(data.notion);
      setNotionParentPageId("");
      setNotionToken("");
      toast.success("Notion disconnected.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to disconnect Notion.";
      setNotionError(message);
      toast.error(message);
    } finally {
      setNotionBusy(false);
    }
  }

  async function handleWebhookSave() {
    if (webhookBusy) return;
    setWebhookError(null);
    setTestStatus(null);
    const url = webhookUrl.trim();
    if (!url) {
      setWebhookError("Enter a webhook URL.");
      return;
    }
    const secret = webhookSecret.trim();
    setWebhookBusy("save");
    try {
      const response = await fetch("/api/integrations/webhooks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          secret: secret || undefined,
          enabled: webhookEnabled,
        }),
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Unable to save webhook settings."),
        );
      }
      const data = (await response.json()) as {
        webhook: PublicIntegrationsState["webhook"];
        generatedSecret?: string;
      };
      setWebhook(data.webhook);
      setWebhookUrl(data.webhook.url ?? url);
      setWebhookEnabled(data.webhook.enabled);
      setWebhookSecret("");
      if (data.generatedSecret) {
        setGeneratedSecret(data.generatedSecret);
        setSecretCopied(false);
      } else if (secret) {
        setGeneratedSecret(null);
      }
      toast.success("Webhook settings saved.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to save webhook settings.";
      setWebhookError(message);
      toast.error(message);
    } finally {
      setWebhookBusy(null);
    }
  }

  async function handleWebhookTest() {
    if (webhookBusy) return;
    setWebhookError(null);
    setTestStatus(null);
    setWebhookBusy("test");
    try {
      const response = await fetch("/api/integrations/webhooks/test", {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Test webhook delivery failed."),
        );
      }
      const data = (await response.json()) as { status?: number };
      const message = `Test delivered (HTTP ${data.status ?? 200}).`;
      setTestStatus({ ok: true, message });
      toast.success("Test webhook delivered.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Test webhook delivery failed.";
      setTestStatus({ ok: false, message });
      toast.error(message);
    } finally {
      setWebhookBusy(null);
    }
  }

  async function handleWebhookDisconnect() {
    if (webhookBusy) return;
    setWebhookError(null);
    setTestStatus(null);
    setWebhookBusy("disconnect");
    try {
      const response = await fetch("/api/integrations/webhooks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disconnect: true }),
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Unable to disconnect webhook."),
        );
      }
      const data = (await response.json()) as {
        webhook: PublicIntegrationsState["webhook"];
      };
      setWebhook(data.webhook);
      setWebhookUrl("");
      setWebhookSecret("");
      setWebhookEnabled(true);
      setGeneratedSecret(null);
      toast.success("Webhook disconnected.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to disconnect webhook.";
      setWebhookError(message);
      toast.error(message);
    } finally {
      setWebhookBusy(null);
    }
  }

  async function handleCopySecret() {
    if (!generatedSecret) return;
    try {
      await navigator.clipboard.writeText(generatedSecret);
      setSecretCopied(true);
      setTimeout(() => setSecretCopied(false), 2000);
      toast.success("Signing secret copied.");
    } catch {
      toast.error("Could not copy the signing secret.");
    }
  }

  return (
    <section
      id="settings-integrations"
      className="scroll-mt-32 border-t border-neutral-200 pt-8 sm:pt-10"
      onKeyDown={(event) => {
        if (
          event.key === "Enter" &&
          (event.target as HTMLElement).tagName === "INPUT"
        ) {
          event.preventDefault();
        }
      }}
    >
      <div className="flex items-center gap-2">
        <span className={cn(iconTile, "bg-sky-400 text-sky-950")}>
          <Zap className="size-2.5" strokeWidth={2.5} />
        </span>
        <span className="text-xs font-medium text-neutral-600">
          Exports &amp; automations
        </span>
      </div>
      <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
        Integrations
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">
        Send finished reports to Notion and stream scan events to your own
        webhook receiver.
      </p>

      <div className="mt-6 space-y-8">
        {/* Notion export */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-display text-xl leading-tight font-medium text-neutral-900">
                Notion export
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-neutral-500">
                Export any report as a structured Notion page with pain points,
                quotes, budget signals, and source threads.
              </p>
            </div>
            <StatusBadge
              tone={
                !hasNotionExport
                  ? "locked"
                  : notion.configured
                    ? "connected"
                    : "muted"
              }
            >
              {!hasNotionExport
                ? "Founder Pass+"
                : notion.configured
                  ? "Connected"
                  : "Not configured"}
            </StatusBadge>
          </div>

          {hasNotionExport ? (
            <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label htmlFor="notion-token" className={labelClass}>
                    Notion integration token
                  </label>
                  <input
                    id="notion-token"
                    type="password"
                    autoComplete="off"
                    placeholder={
                      notion.hasToken
                        ? "Token saved — paste a new token to replace"
                        : "ntn_..."
                    }
                    value={notionToken}
                    onChange={(event) => setNotionToken(event.target.value)}
                    className={cn(inputClass, "mt-2")}
                  />
                </div>
                <div>
                  <label htmlFor="notion-parent-page" className={labelClass}>
                    Parent page ID or page URL
                  </label>
                  <input
                    id="notion-parent-page"
                    type="text"
                    placeholder="32-character page ID or https://www.notion.so/..."
                    value={notionParentPageId}
                    onChange={(event) =>
                      setNotionParentPageId(event.target.value)
                    }
                    className={cn(inputClass, "mt-2")}
                  />
                </div>
              </div>

              <p className="mt-3 max-w-3xl text-xs leading-relaxed text-neutral-500">
                Create an internal integration at{" "}
                <a
                  href="https://www.notion.so/my-integrations"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-[#c2410c]"
                >
                  notion.so/my-integrations
                  <ExternalLink className="size-3" />
                </a>
                , enable its Insert content permission, and share your parent
                page with it (••• → Connections). Each exported report is added
                as a child page under that parent page.
              </p>

              {notionError && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
                >
                  {notionError}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleNotionSave}
                  disabled={notionBusy}
                  className={cn(
                    primaryBtn,
                    "h-9 px-4 text-xs disabled:cursor-not-allowed disabled:opacity-60",
                  )}
                >
                  {notionBusy && <Loader2 className="size-3.5 animate-spin" />}
                  Save Notion
                </button>
                {notion.configured && (
                  <button
                    type="button"
                    onClick={handleNotionDisconnect}
                    disabled={notionBusy}
                    className={cn(
                      secondaryBtn,
                      "h-9 px-4 text-xs disabled:cursor-not-allowed disabled:opacity-60",
                    )}
                  >
                    <Trash2 className="size-3.5" />
                    Disconnect
                  </button>
                )}
              </div>
            </div>
          ) : (
            <PlanGate
              currentPlan={currentPlan}
              minPlan="founder"
              title="Notion export is a paid feature"
              description="Export reports to Notion as structured pages on Founder Pass and Studio Master."
              className="mt-4"
            />
          )}
        </div>

        {/* Outbound webhooks */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-display text-xl leading-tight font-medium text-neutral-900">
                Outbound webhooks
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-neutral-500">
                Send a signed{" "}
                <code className="font-mono text-xs">scan.completed</code> event
                to automation tools such as Zapier, Make, or your own API after
                each scan.
              </p>
            </div>
            <StatusBadge
              tone={
                !hasOutboundWebhooks
                  ? "locked"
                  : webhook.configured
                    ? webhook.enabled
                      ? "connected"
                      : "muted"
                    : "muted"
              }
            >
              {!hasOutboundWebhooks
                ? "Studio Master"
                : webhook.configured
                  ? webhook.enabled
                    ? "Active"
                    : "Paused"
                  : "Not configured"}
            </StatusBadge>
          </div>

          {hasOutboundWebhooks ? (
            <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="webhook-url" className={labelClass}>
                    Webhook URL
                  </label>
                  <input
                    id="webhook-url"
                    type="url"
                    autoComplete="off"
                    placeholder="https://hooks.example.com/painpoint-miner"
                    value={webhookUrl}
                    onChange={(event) => setWebhookUrl(event.target.value)}
                    className={cn(inputClass, "mt-2")}
                  />
                </div>
                <div>
                  <label htmlFor="webhook-secret" className={labelClass}>
                    Signing secret (optional)
                  </label>
                  <input
                    id="webhook-secret"
                    type="password"
                    autoComplete="off"
                    placeholder={
                      webhook.hasSecret
                        ? "Secret saved — enter a new secret to rotate"
                        : "Leave blank to auto-generate"
                    }
                    value={webhookSecret}
                    onChange={(event) => setWebhookSecret(event.target.value)}
                    className={cn(inputClass, "mt-2")}
                  />
                </div>
              </div>

              <label className="mt-4 flex w-fit cursor-pointer items-center gap-2 text-sm text-neutral-700">
                <input
                  type="checkbox"
                  checked={webhookEnabled}
                  onChange={(event) => setWebhookEnabled(event.target.checked)}
                  className="size-4 accent-[#c2410c]"
                />
                Send scan.completed events
              </label>

              <p className="mt-3 max-w-3xl text-xs leading-relaxed text-neutral-500">
                HTTPS URLs only. Each request includes the JSON body and headers{" "}
                <code className="font-mono">X-PainPointMiner-Event</code>,{" "}
                <code className="font-mono">X-PainPointMiner-Timestamp</code>,
                and{" "}
                <code className="font-mono">X-PainPointMiner-Signature</code>.
                The signature is{" "}
                <code className="font-mono">
                  sha256=HMAC_SHA256(secret, timestamp + &quot;.&quot; +
                  rawBody)
                </code>
                .
              </p>

              {generatedSecret && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5">
                  <p className="text-sm font-medium text-amber-950">
                    Copy your signing secret now. It will not be shown again.
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <code className="min-w-0 flex-1 overflow-x-auto rounded-md border border-amber-200 bg-white px-2.5 py-1.5 font-mono text-xs text-neutral-800">
                      {generatedSecret}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopySecret}
                      className={cn(secondaryBtn, "h-8 shrink-0 px-3 text-xs")}
                    >
                      {secretCopied ? (
                        <Check className="size-3.5" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      {secretCopied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              )}

              {webhookError && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
                >
                  {webhookError}
                </p>
              )}

              {testStatus && (
                <p
                  role="status"
                  className={cn(
                    "mt-3 rounded-lg border px-3 py-2 text-sm",
                    testStatus.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-700",
                  )}
                >
                  {testStatus.message}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleWebhookSave}
                  disabled={webhookBusy !== null}
                  className={cn(
                    primaryBtn,
                    "h-9 px-4 text-xs disabled:cursor-not-allowed disabled:opacity-60",
                  )}
                >
                  {webhookBusy === "save" && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  Save webhook
                </button>
                <button
                  type="button"
                  onClick={handleWebhookTest}
                  disabled={
                    webhookBusy !== null ||
                    !webhook.configured ||
                    !webhook.enabled
                  }
                  className={cn(
                    secondaryBtn,
                    "h-9 px-4 text-xs disabled:cursor-not-allowed disabled:opacity-60",
                  )}
                >
                  {webhookBusy === "test" && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  Send test
                </button>
                {webhook.configured && (
                  <button
                    type="button"
                    onClick={handleWebhookDisconnect}
                    disabled={webhookBusy !== null}
                    className={cn(
                      secondaryBtn,
                      "h-9 px-4 text-xs disabled:cursor-not-allowed disabled:opacity-60",
                    )}
                  >
                    <Trash2 className="size-3.5" />
                    Disconnect
                  </button>
                )}
              </div>
            </div>
          ) : (
            <PlanGate
              currentPlan={currentPlan}
              minPlan="professional"
              title="Outbound webhooks are a Pro feature"
              description="Send signed scan.completed events to Zapier, Make, or your own API on Studio Master."
              className="mt-4"
            />
          )}
        </div>
      </div>
    </section>
  );
}
