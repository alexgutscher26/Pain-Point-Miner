import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { buildSignInRedirectPathFromHeaders } from "@/lib/auth-redirect";
import { db } from "@/lib/db";
import { and, eq, desc, isNull } from "drizzle-orm";
import { SettingsPageClient } from "@/components/dashboard/settings-page-client";
import { apiKey, painPoint, userPreferences } from "@/lib/db/schema";
import {
  API_KEY_RATE_LIMIT_PER_MINUTE,
  MAX_ACTIVE_API_KEYS,
  toPublicApiKey,
} from "@/lib/api-keys";
import { DEFAULT_WEIGHTS, ScoringWeights } from "@/lib/dashboard-metrics";
import { getPlanEntitlements } from "@/lib/plan-gating";
import { resolvePlanContext } from "@/lib/plan-resolver";
import {
  parseIntegrationsFromLayout,
  toPublicIntegrations,
} from "@/lib/user-integrations";

export const dynamic = "force-dynamic";

type DashboardLayoutSettings = {
  settings?: {
    company?: string;
    role?: string;
    notifications?: {
      weeklyDigest?: boolean;
      scanCompletionAlerts?: boolean;
      billingNotifications?: boolean;
    };
    scanDefaults?: {
      defaultSubredditCount?: number;
      minimumOpportunityScore?: number;
      defaultLocale?: string;
    };
  };
};

function parseDashboardLayout(input: unknown): DashboardLayoutSettings {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {};
  }
  return input as DashboardLayoutSettings;
}

export default async function SettingsPage() {
  const requestHeaders = await headers();
  const session = await getServerSession(requestHeaders);
  if (!session) {
    redirect(buildSignInRedirectPathFromHeaders(requestHeaders));
  }

  const preferences = await db.query.userPreferences.findFirst({
    where: eq(userPreferences.userId, session.user.id),
    columns: {
      emailNotifications: true,
      dashboardLayout: true,
      scoringWeights: true,
      customApiKey: true,
    },
  });

  const planContext = await resolvePlanContext({
    userId: session.user.id,
    email: session.user.email,
    requestHeaders,
  });
  const plan = planContext.plan;
  const entitlements = getPlanEntitlements(plan);
  const byokEnabled = entitlements.hasByok;
  const hasNotionExport = entitlements.hasNotionExport;
  const hasOutboundWebhooks = entitlements.hasOutboundWebhooks;
  const initialIntegrations = toPublicIntegrations(
    parseIntegrationsFromLayout(preferences?.dashboardLayout),
  );

  const apiKeyRows = await db.query.apiKey.findMany({
    where: and(eq(apiKey.userId, session.user.id), isNull(apiKey.revokedAt)),
    orderBy: [desc(apiKey.createdAt)],
    columns: {
      id: true,
      name: true,
      keyPrefix: true,
      rateLimitPerMinute: true,
      requestCount: true,
      lastUsedAt: true,
      createdAt: true,
    },
  });
  const initialApiKeys = apiKeyRows.map(toPublicApiKey);

  // Fetch sample opportunities for live preview
  const sampleOpportunities = await db.query.painPoint.findMany({
    where: eq(painPoint.userId, session.user.id),
    limit: 3,
    orderBy: [desc(painPoint.createdAt)],
    columns: {
      id: true,
      title: true,
      score: true,
      urgency: true,
      monetizationScore: true,
      marketMaturity: true,
      sentiment: true,
      mentionCount: true,
      commentCount: true,
    },
  });

  const parsedLayout = parseDashboardLayout(preferences?.dashboardLayout);
  const persistedSettings = parsedLayout.settings ?? {};
  const notifications = persistedSettings.notifications ?? {};
  const scanDefaults = persistedSettings.scanDefaults ?? {};

  const initialValues = {
    fullName: session.user.name ?? "",
    email: session.user.email ?? "",
    company: persistedSettings.company ?? "",
    role: persistedSettings.role ?? "",
    weeklyDigest:
      notifications.weeklyDigest ?? preferences?.emailNotifications ?? true,
    scanCompletionAlerts: notifications.scanCompletionAlerts ?? true,
    billingNotifications: notifications.billingNotifications ?? false,
    defaultSubredditCount: scanDefaults.defaultSubredditCount ?? 5,
    minimumOpportunityScore: scanDefaults.minimumOpportunityScore ?? 70,
    defaultLocale: scanDefaults.defaultLocale ?? "United States",
    scoringWeights:
      (preferences?.scoringWeights as ScoringWeights) || DEFAULT_WEIGHTS,
    customApiKey: byokEnabled ? (preferences?.customApiKey ?? "") : "",
  };

  return (
    <SettingsPageClient
      initialValues={initialValues}
      sampleOpportunities={sampleOpportunities}
      currentPlan={plan}
      byokEnabled={byokEnabled}
      hasNotionExport={hasNotionExport}
      hasOutboundWebhooks={hasOutboundWebhooks}
      initialIntegrations={initialIntegrations}
      initialApiKeys={initialApiKeys}
      maxActiveApiKeys={MAX_ACTIVE_API_KEYS}
      defaultApiKeyRateLimit={API_KEY_RATE_LIMIT_PER_MINUTE}
    />
  );
}
