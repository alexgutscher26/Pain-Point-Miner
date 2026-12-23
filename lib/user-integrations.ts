import { randomBytes, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userPreferences } from "@/lib/db/schema";

export type NotionIntegrationConfig = {
  token: string;
  parentPageId: string;
};

export type WebhookIntegrationConfig = {
  url: string;
  secret: string;
  enabled: boolean;
};

export type UserIntegrationsConfig = {
  notion: NotionIntegrationConfig | null;
  webhook: WebhookIntegrationConfig | null;
};

export type PublicIntegrationsConfig = {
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
};

type LayoutRecord = Record<string, unknown>;
type SettingsRecord = LayoutRecord & {
  integrations?: LayoutRecord & {
    notion?: unknown;
    webhook?: unknown;
  };
};

function asRecord(input: unknown): LayoutRecord {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {};
  }
  return { ...(input as LayoutRecord) };
}

function parseNotionConfig(input: unknown): NotionIntegrationConfig | null {
  const record = asRecord(input);
  const token = typeof record.token === "string" ? record.token.trim() : "";
  const parentPageId =
    typeof record.parentPageId === "string" ? record.parentPageId.trim() : "";
  if (!token || !parentPageId) return null;
  return { token, parentPageId };
}

function parseWebhookConfig(input: unknown): WebhookIntegrationConfig | null {
  const record = asRecord(input);
  const url = typeof record.url === "string" ? record.url.trim() : "";
  const secret = typeof record.secret === "string" ? record.secret.trim() : "";
  const enabled = record.enabled !== false;
  if (!url || !secret) return null;
  return { url, secret, enabled };
}

export function parseIntegrationsFromLayout(
  input: unknown,
): UserIntegrationsConfig {
  const layout = asRecord(input);
  const settings = asRecord(layout.settings) as SettingsRecord;
  const integrations = asRecord(settings.integrations);
  return {
    notion: parseNotionConfig(integrations.notion),
    webhook: parseWebhookConfig(integrations.webhook),
  };
}

export function toPublicIntegrations(
  config: UserIntegrationsConfig,
): PublicIntegrationsConfig {
  return {
    notion: {
      configured: Boolean(config.notion),
      parentPageId: config.notion?.parentPageId ?? null,
      hasToken: Boolean(config.notion?.token),
    },
    webhook: {
      configured: Boolean(config.webhook),
      url: config.webhook?.url ?? null,
      enabled: config.webhook?.enabled ?? false,
      hasSecret: Boolean(config.webhook?.secret),
    },
  };
}

export async function getUserIntegrations(
  userId: string,
): Promise<UserIntegrationsConfig> {
  const prefs = await db.query.userPreferences.findFirst({
    where: eq(userPreferences.userId, userId),
    columns: { dashboardLayout: true },
  });
  return parseIntegrationsFromLayout(prefs?.dashboardLayout);
}

async function writeIntegration(
  userId: string,
  key: "notion" | "webhook",
  value: unknown,
): Promise<UserIntegrationsConfig> {
  const prefs = await db.query.userPreferences.findFirst({
    where: eq(userPreferences.userId, userId),
    columns: { dashboardLayout: true },
  });
  const layout = asRecord(prefs?.dashboardLayout);
  const settings = asRecord(layout.settings) as SettingsRecord;
  const integrations = asRecord(settings.integrations);

  const nextLayout = {
    ...layout,
    settings: {
      ...settings,
      integrations: {
        ...integrations,
        [key]: value,
      },
    },
  };

  if (prefs) {
    await db
      .update(userPreferences)
      .set({ dashboardLayout: nextLayout })
      .where(eq(userPreferences.userId, userId));
  } else {
    await db.insert(userPreferences).values({
      id: randomUUID(),
      userId,
      dashboardLayout: nextLayout,
    });
  }

  return parseIntegrationsFromLayout(nextLayout);
}

export async function saveNotionIntegration(
  userId: string,
  input: {
    token?: string | null;
    parentPageId?: string | null;
    disconnect?: boolean;
  },
): Promise<UserIntegrationsConfig> {
  if (input.disconnect) {
    return writeIntegration(userId, "notion", null);
  }

  const current = await getUserIntegrations(userId);
  const token = input.token?.trim() || current.notion?.token || "";
  const parentPageId =
    input.parentPageId?.trim() || current.notion?.parentPageId || "";

  if (!token || !parentPageId) {
    return writeIntegration(userId, "notion", null);
  }

  return writeIntegration(userId, "notion", {
    token,
    parentPageId,
  } satisfies NotionIntegrationConfig);
}

export async function saveWebhookIntegration(
  userId: string,
  input: {
    url?: string | null;
    secret?: string | null;
    enabled?: boolean;
    disconnect?: boolean;
  },
): Promise<{
  config: UserIntegrationsConfig;
  generatedSecret: string | null;
}> {
  if (input.disconnect) {
    return {
      config: await writeIntegration(userId, "webhook", null),
      generatedSecret: null,
    };
  }

  const current = await getUserIntegrations(userId);
  const url = input.url?.trim() || current.webhook?.url || "";
  const providedSecret = input.secret?.trim();
  const existingSecret = current.webhook?.secret ?? "";
  const generatedSecret =
    !providedSecret && !existingSecret
      ? `whsec_${randomBytes(24).toString("hex")}`
      : null;
  const secret = providedSecret || existingSecret || generatedSecret || "";
  const enabled =
    typeof input.enabled === "boolean"
      ? input.enabled
      : (current.webhook?.enabled ?? true);

  if (!url || !secret) {
    return {
      config: await writeIntegration(userId, "webhook", null),
      generatedSecret: null,
    };
  }

  const config = await writeIntegration(userId, "webhook", {
    url,
    secret,
    enabled,
  } satisfies WebhookIntegrationConfig);

  return { config, generatedSecret };
}
