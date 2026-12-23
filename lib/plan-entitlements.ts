import type { MiningDepth } from "./mining-presets";

export type BillingPlan = "starter" | "founder" | "professional";

export type PlanEntitlements = {
  monthlyScans: number | null;
  maxSubredditsPerSearch: number | null;
  allowedMiningDepths: readonly MiningDepth[];
  canSaveReports: boolean;
  hasTrendDetection: boolean;
  hasSaasOpportunities: boolean;
  hasCustomPatterns: boolean;
  /** BYOK (Bring Your Own AI Key / OpenRouter) is a paid-plan feature. */
  hasByok: boolean;
  /** Notion export is included on Founder Pass and Studio Master. */
  hasNotionExport: boolean;
  /** Signed outbound webhooks are a Studio Master (Pro) feature. */
  hasOutboundWebhooks: boolean;
};

export const PLAN_ENTITLEMENTS: Record<BillingPlan, PlanEntitlements> = {
  starter: {
    monthlyScans: 1,
    maxSubredditsPerSearch: 3,
    allowedMiningDepths: ["basic"],
    canSaveReports: false,
    hasTrendDetection: false,
    hasSaasOpportunities: false,
    hasCustomPatterns: false,
    hasByok: false,
    hasNotionExport: false,
    hasOutboundWebhooks: false,
  },
  founder: {
    monthlyScans: 30,
    maxSubredditsPerSearch: 10,
    allowedMiningDepths: ["basic", "deep"],
    canSaveReports: true,
    hasTrendDetection: false,
    hasSaasOpportunities: false,
    hasCustomPatterns: false,
    hasByok: true,
    hasNotionExport: true,
    hasOutboundWebhooks: false,
  },
  professional: {
    monthlyScans: 100,
    maxSubredditsPerSearch: null,
    allowedMiningDepths: ["basic", "deep", "advanced", "ultra"],
    canSaveReports: true,
    hasTrendDetection: true,
    hasSaasOpportunities: true,
    hasCustomPatterns: true,
    hasByok: true,
    hasNotionExport: true,
    hasOutboundWebhooks: true,
  },
};

const ACTIVE_SUBSCRIPTION_STATUSES = new Set(["active", "past_due"]);
const PLAN_ORDER: Record<BillingPlan, number> = {
  starter: 1,
  founder: 2,
  professional: 3,
};

type SubscriptionLike = {
  plan?: string | null;
  status?: string | null;
};

function planFromString(input: string | null | undefined): BillingPlan | null {
  const normalized = input?.trim().toLowerCase();
  if (!normalized) return null;

  // Stripe/Better Auth plan names: starter, growth (Founder Pass), pro (Studio Master).
  if (normalized.includes("professional") || normalized === "pro")
    return "professional";
  if (normalized.includes("founder") || normalized === "growth")
    return "founder";
  if (normalized.includes("starter") || normalized.includes("free"))
    return "starter";

  return null;
}

function parsePlanOverrides(raw: string | undefined) {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, string>;
    return Object.entries(parsed).reduce<Record<string, BillingPlan>>(
      (acc, [key, value]) => {
        const resolved = planFromString(value);
        if (resolved) {
          acc[key.trim().toLowerCase()] = resolved;
        }
        return acc;
      },
      {},
    );
  } catch {
    return {};
  }
}

export function normalizeBillingPlan(
  input: string | null | undefined,
): BillingPlan {
  return planFromString(input) ?? "starter";
}

export function getPlanEntitlements(plan: BillingPlan): PlanEntitlements {
  return PLAN_ENTITLEMENTS[plan];
}

export function isDepthAllowed(plan: BillingPlan, depth: MiningDepth) {
  return PLAN_ENTITLEMENTS[plan].allowedMiningDepths.includes(depth);
}

export function isAtLeastPlan(plan: BillingPlan, minimumPlan: BillingPlan) {
  return PLAN_ORDER[plan] >= PLAN_ORDER[minimumPlan];
}

/** BYOK is available on paid plans only (Founder Pass and Studio Master). */
export function isByokAllowed(plan: BillingPlan) {
  return PLAN_ENTITLEMENTS[plan].hasByok;
}

/**
 * Returns the user's OpenRouter key only when their plan includes BYOK.
 * Free/starter keys are ignored even if one was saved before a downgrade.
 */
export function resolveByokApiKey(
  plan: BillingPlan,
  customApiKey?: string | null,
): string | null {
  const key = customApiKey?.trim();
  if (!key || !isByokAllowed(plan)) return null;
  return key;
}

export function resolvePlanForIdentity(input: {
  userId: string;
  email?: string | null;
  subscriptions?: SubscriptionLike[];
  ltdTier?: string | null;
}) {
  const defaultPlan = normalizeBillingPlan(process.env.DEFAULT_BILLING_PLAN);
  const overrides = parsePlanOverrides(process.env.BILLING_PLAN_OVERRIDES_JSON);

  const byUserId = input.userId
    ? overrides[input.userId.trim().toLowerCase()]
    : undefined;
  if (byUserId) return byUserId;

  // Prioritize LTD Tiers if user has one
  if (input.ltdTier === "founder") return "founder";
  if (input.ltdTier === "professional") return "professional";

  const email = input.email?.trim().toLowerCase();
  const byEmail = email ? overrides[email] : undefined;
  if (byEmail) return byEmail;

  const activePlans =
    input.subscriptions
      ?.filter((subscription) =>
        ACTIVE_SUBSCRIPTION_STATUSES.has(
          (subscription.status ?? "").toLowerCase(),
        ),
      )
      .map((subscription) => planFromString(subscription.plan))
      .filter((plan): plan is BillingPlan => Boolean(plan)) ?? [];

  if (activePlans.length === 0) {
    return defaultPlan;
  }

  return activePlans.reduce((highest, current) =>
    PLAN_ORDER[current] > PLAN_ORDER[highest] ? current : highest,
  );
}
