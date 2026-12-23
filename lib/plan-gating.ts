import { and, eq, gte, sql } from "drizzle-orm";
import { startOfMonth } from "date-fns";
import { db } from "@/lib/db";
import {
  scraper,
  scraperRun,
  userPreferences,
  purchasedCredits,
} from "@/lib/db/schema";
import { MINING_PRESETS, type MiningDepth } from "./mining-presets";
import { PLAN_ENTITLEMENTS, type BillingPlan } from "./plan-entitlements";

export * from "./plan-entitlements";
export { MINING_PRESETS };
export type { MiningDepth };

export function calculateMiningCost(depth: MiningDepth): number {
  return MINING_PRESETS[depth]?.estimatedCredits ?? 1;
}

export async function getAnniversaryDate(userId: string) {
  const result = await db
    .select({ anniversaryDate: userPreferences.anniversaryDate })
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId));
  return result[0]?.anniversaryDate ?? null;
}

export async function getPurchasedCreditsBalance(userId: string) {
  const result = await db
    .select({ amount: purchasedCredits.amount })
    .from(purchasedCredits)
    .where(eq(purchasedCredits.userId, userId));
  return result[0]?.amount ?? 0;
}

export async function getMonthlyScanUsage(userId: string, now = new Date()) {
  let fromDate = startOfMonth(now);

  const anniversary = await getAnniversaryDate(userId);
  if (anniversary) {
    const day = anniversary.getDate();
    const month = now.getMonth();
    const year = now.getFullYear();
    const currentAnniversary = new Date(year, month, day);

    // If today is before this month's anniversary, the period started last month
    if (now < currentAnniversary) {
      fromDate = new Date(year, month - 1, day);
    } else {
      fromDate = currentAnniversary;
    }
  }

  const result = await db
    .select({ total: sql<number>`COALESCE(SUM(${scraperRun.cost}), 0)` })
    .from(scraperRun)
    .innerJoin(scraper, eq(scraperRun.scraperId, scraper.id))
    .where(
      and(eq(scraper.userId, userId), gte(scraperRun.startedAt, fromDate)),
    );
  return Number(result[0]?.total ?? 0);
}

export async function getCreditSummary(userId: string, plan: BillingPlan) {
  const used = await getMonthlyScanUsage(userId);
  const purchased = await getPurchasedCreditsBalance(userId);
  const limit = PLAN_ENTITLEMENTS[plan].monthlyScans;

  const baseRemaining = limit === null ? null : Math.max(limit - used, 0);
  const totalRemaining =
    baseRemaining === null ? null : baseRemaining + purchased;

  return {
    monthlyUsed: used,
    monthlyLimit: limit,
    monthlyRemaining: baseRemaining,
    purchasedRemaining: purchased,
    totalRemaining,
  };
}

export function getMonthlyUsageSummary(
  plan: BillingPlan,
  monthlyScansUsed: number,
) {
  const limit = PLAN_ENTITLEMENTS[plan].monthlyScans;
  return {
    monthlyScansUsed,
    monthlyScansLimit: limit,
    monthlyScansRemaining:
      limit === null ? null : Math.max(limit - monthlyScansUsed, 0),
  };
}
