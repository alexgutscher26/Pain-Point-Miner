"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export type AgentApiKey = {
  id: string;
  name: string;
  keyPrefix: string;
  rateLimitPerMinute: number;
  requestCount: number;
  lastUsedAt: string | null;
  createdAt: string;
};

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
  } catch {
    // Ignore non-JSON error bodies.
  }
  return fallback;
}

function formatDate(value: string | null) {
  if (!value) return "Never";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Never";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function AgentAccessSettings({
  initialKeys,
  maxActiveKeys,
  defaultRateLimitPerMinute,
}: {
  initialKeys: AgentApiKey[];
  maxActiveKeys: number;
  defaultRateLimitPerMinute: number;
}) {
  const [keys, setKeys] = useState<AgentApiKey[]>(initialKeys);
  const [name, setName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [secretCopied, setSecretCopied] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const mcpEndpoint = origin ? `${origin}/api/mcp` : "/api/mcp";
  const atKeyLimit = keys.length >= maxActiveKeys;

  async function handleCreate() {
    if (isCreating) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setCreateError("Enter a name for this key.");
      return;
    }

    setCreateError(null);
    setIsCreating(true);
    try {
      const response = await fetch("/api/settings/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName }),
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Unable to create API key."),
        );
      }
      const data = (await response.json()) as {
        key: AgentApiKey;
        secret: string;
      };
      setKeys((previous) => [data.key, ...previous]);
      setNewSecret(data.secret);
      setSecretCopied(false);
      setName("");
      toast.success("API key created. Copy it now.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create API key.";
      setCreateError(message);
      toast.error(message);
    } finally {
      setIsCreating(false);
    }
  }

  async function handleCopySecret() {
    if (!newSecret) return;
    try {
      await navigator.clipboard.writeText(newSecret);
      setSecretCopied(true);
      toast.success("API key copied.");
      setTimeout(() => setSecretCopied(false), 2000);
    } catch {
      toast.error("Unable to copy. Select the key and copy it manually.");
    }
  }

  async function handleRevoke(id: string) {
    if (revokingId) return;
    setRevokingId(id);
    try {
      const response = await fetch(`/api/settings/api-keys/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Unable to revoke API key."),
        );
      }
      setKeys((previous) => previous.filter((key) => key.id !== id));
      toast.success("API key revoked.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to revoke API key.";
      toast.error(message);
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <section
      id="settings-agent-access"
      className="scroll-mt-32 border-t border-neutral-200 pt-8 sm:pt-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-sky-400 text-sky-950")}>
              <Bot className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              AI agents &amp; MCP
            </span>
          </div>
          <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-pretty text-neutral-900 sm:text-3xl">
            AI Agents &amp; MCP Access
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">
            Connect MCP-compatible agents and scripts with an API key. Agents
            can read your reports, generate build specs, and start scans within
            your plan limits.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-600">
          {keys.length}/{maxActiveKeys} active keys
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-neutral-500" />
            <h3
              id="agent-api-key-heading"
              className="text-sm font-medium text-neutral-900"
            >
              Create an API key
            </h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            Keys are stored as SHA-256 hashes. The full key is shown once. Each
            key is limited to {defaultRateLimitPerMinute} requests per minute.
          </p>

          <div
            role="group"
            aria-labelledby="agent-api-key-heading"
            className="mt-4"
          >
            <label htmlFor="agent-api-key-name" className={labelClass}>
              Key name
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="agent-api-key-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.nativeEvent.isComposing &&
                    event.keyCode !== 229
                  ) {
                    event.preventDefault();
                    void handleCreate();
                  }
                }}
                maxLength={80}
                placeholder="Claude Desktop"
                className={inputClass}
                disabled={isCreating || atKeyLimit}
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => void handleCreate()}
                disabled={isCreating || atKeyLimit}
                className={cn(
                  primaryBtn,
                  "h-10 shrink-0 px-4 disabled:cursor-not-allowed disabled:opacity-60",
                )}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create key"
                )}
              </button>
            </div>
            {atKeyLimit && (
              <p className="mt-2 text-xs text-neutral-500">
                You reached the limit of {maxActiveKeys} active keys. Revoke a
                key before creating another one.
              </p>
            )}
            {createError && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                {createError}
              </p>
            )}
          </div>

          {newSecret && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4"
            >
              <div className="flex items-start gap-2">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-700" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-amber-950">
                    Copy this key now. You will not see it again.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <code className="min-w-0 flex-1 overflow-x-auto rounded-md border border-amber-200 bg-white px-3 py-2 font-mono text-xs break-all text-neutral-900">
                      {newSecret}
                    </code>
                    <button
                      type="button"
                      onClick={() => void handleCopySecret()}
                      className={cn(secondaryBtn, "h-9 shrink-0 px-3")}
                    >
                      {secretCopied ? (
                        <>
                          <Check className="size-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewSecret(null)}
                    className="mt-3 text-xs font-medium text-amber-900 underline decoration-amber-400 underline-offset-4 hover:text-amber-950"
                  >
                    I copied it, hide this key
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium text-neutral-900">
              MCP endpoint
            </h3>
            <Link
              href="/docs#ai-agents"
              className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-[#c2410c]"
            >
              Agent docs
              <ArrowRight className="size-3" />
            </Link>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            Send MCP Streamable HTTP JSON-RPC requests with the header{" "}
            <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[11px] text-neutral-800">
              Authorization: Bearer &lt;your key&gt;
            </code>
            .
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg border border-neutral-200 bg-neutral-50 p-3 font-mono text-xs text-neutral-800">
            <code>{`POST ${mcpEndpoint}\nAuthorization: Bearer $THREDDIQ_API_KEY\nContent-Type: application/json\n\n{"jsonrpc":"2.0","id":1,"method":"tools/list"}`}</code>
          </pre>
          <p className="mt-3 text-xs leading-relaxed text-neutral-500">
            Tools:{" "}
            <span className="font-mono text-[11px] text-neutral-700">
              list_reports, get_report, get_build_spec, start_scan,
              get_scan_status, get_account
            </span>
            . REST equivalents are available under{" "}
            <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[11px] text-neutral-800">
              /api/v1
            </code>
            .
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium text-neutral-900">
            Active API keys
          </h3>
          <span className="text-xs text-neutral-500">
            Revoking a key stops requests from it immediately.
          </span>
        </div>

        {keys.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-neutral-200 p-4 text-sm text-neutral-500">
            No active API keys yet. Create one above to connect an agent.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-200 border-t border-neutral-200">
            {keys.map((key) => (
              <li
                key={key.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-neutral-900">
                    {key.name}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
                    <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-neutral-700">
                      {key.keyPrefix}…
                    </code>
                    <span>Created {formatDate(key.createdAt)}</span>
                    <span>Last used {formatDate(key.lastUsedAt)}</span>
                    <span>
                      {key.requestCount.toLocaleString("en-US")} requests
                    </span>
                  </div>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      disabled={revokingId === key.id}
                      className={cn(
                        secondaryBtn,
                        "h-9 shrink-0 px-3 text-xs text-red-700 hover:text-red-800 disabled:opacity-60",
                      )}
                    >
                      {revokingId === key.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                      Revoke
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Revoke &ldquo;{key.name}&rdquo;?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Requests with this key will fail immediately. This
                        action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => void handleRevoke(key.id)}
                        className="bg-red-600 text-white hover:bg-red-700"
                      >
                        Revoke key
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
