import {
  MINING_DEPTH_KEYS,
  MINING_PRESETS,
  type MiningDepth,
} from "@/lib/mining-presets";
import { PLAN_ENTITLEMENTS } from "@/lib/plan-entitlements";

export type LtdTier = "founder" | "professional";

export const LTD_PRICING = {
  founder: {
    name: "Founder Pass",
    priceUsd: 149,
    monthlyCredits: PLAN_ENTITLEMENTS.founder.monthlyScans ?? 0,
  },
  professional: {
    name: "Studio Master",
    priceUsd: 299,
    monthlyCredits: PLAN_ENTITLEMENTS.professional.monthlyScans ?? 0,
  },
} as const;

export const LTD_UPGRADE_USD = 150;

const DEPTH_LABELS: Record<MiningDepth, string> = {
  basic: "Basic",
  deep: "Deep",
  advanced: "Advanced",
  ultra: "Ultra",
};

export interface ScanDepthCapacity {
  depth: MiningDepth;
  label: string;
  creditsPerScan: number;
  scansPerMonth: number;
}

/** How many scans each allowed depth buys with the plan's monthly credits. */
export function getMonthlyScanCapacity(tier: LtdTier): ScanDepthCapacity[] {
  const plan = PLAN_ENTITLEMENTS[tier];
  const monthlyCredits = plan.monthlyScans;
  if (monthlyCredits === null) return [];

  return plan.allowedMiningDepths.map((depth) => {
    const creditsPerScan = MINING_PRESETS[depth].estimatedCredits;
    return {
      depth,
      label: DEPTH_LABELS[depth],
      creditsPerScan,
      scansPerMonth: Math.floor(monthlyCredits / creditsPerScan),
    };
  });
}

/** Example: "60 Basic or 15 Deep" or "200 Basic, 50 Deep, 20 Advanced, or 10 Ultra". */
export function getMonthlyScanSummary(tier: LtdTier): string {
  const parts = getMonthlyScanCapacity(tier).map(
    (capacity) => `${capacity.scansPerMonth} ${capacity.label}`,
  );
  if (parts.length <= 2) return parts.join(" or ");
  return `${parts.slice(0, -1).join(", ")}, or ${parts[parts.length - 1]}`;
}

/** Example: "Basic 0.5, Deep 2, Advanced 5, Ultra 10". */
export function getScanCreditCostSummary(): string {
  return MINING_DEPTH_KEYS.map(
    (depth) =>
      `${DEPTH_LABELS[depth]} ${MINING_PRESETS[depth].estimatedCredits}`,
  ).join(", ");
}
