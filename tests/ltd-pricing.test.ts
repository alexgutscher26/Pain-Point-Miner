import { describe, expect, it } from "vitest";
import {
  LTD_PRICING,
  LTD_UPGRADE_USD,
  getMonthlyScanCapacity,
  getMonthlyScanSummary,
  getScanCreditCostSummary,
} from "@/lib/ltd-pricing";
import { MINING_PRESETS } from "@/lib/mining-presets";
import { PLAN_ENTITLEMENTS } from "@/lib/plan-entitlements";

describe("LTD pricing math", () => {
  it("matches the plan credit entitlements", () => {
    expect(LTD_PRICING.founder.monthlyCredits).toBe(
      PLAN_ENTITLEMENTS.founder.monthlyScans,
    );
    expect(LTD_PRICING.professional.monthlyCredits).toBe(
      PLAN_ENTITLEMENTS.professional.monthlyScans,
    );
  });

  it("keeps the Founder plus upgrade price equal to Studio Master", () => {
    expect(LTD_PRICING.founder.priceUsd).toBe(149);
    expect(LTD_UPGRADE_USD).toBe(150);
    expect(LTD_PRICING.professional.priceUsd).toBe(299);
    expect(LTD_PRICING.founder.priceUsd + LTD_UPGRADE_USD).toBe(
      LTD_PRICING.professional.priceUsd,
    );
  });

  it("converts monthly credits to scans at the real depth costs", () => {
    expect(getMonthlyScanCapacity("founder")).toEqual([
      {
        depth: "basic",
        label: "Basic",
        creditsPerScan: 0.5,
        scansPerMonth: 60,
      },
      { depth: "deep", label: "Deep", creditsPerScan: 2, scansPerMonth: 15 },
    ]);
    expect(getMonthlyScanSummary("founder")).toBe("60 Basic or 15 Deep");

    expect(getMonthlyScanCapacity("professional")).toEqual([
      {
        depth: "basic",
        label: "Basic",
        creditsPerScan: 0.5,
        scansPerMonth: 200,
      },
      { depth: "deep", label: "Deep", creditsPerScan: 2, scansPerMonth: 50 },
      {
        depth: "advanced",
        label: "Advanced",
        creditsPerScan: 5,
        scansPerMonth: 20,
      },
      {
        depth: "ultra",
        label: "Ultra",
        creditsPerScan: 10,
        scansPerMonth: 10,
      },
    ]);
    expect(getMonthlyScanSummary("professional")).toBe(
      "200 Basic, 50 Deep, 20 Advanced, or 10 Ultra",
    );
  });

  it("uses the same credit costs as the mining presets", () => {
    expect(MINING_PRESETS.basic.estimatedCredits).toBe(0.5);
    expect(MINING_PRESETS.deep.estimatedCredits).toBe(2);
    expect(MINING_PRESETS.advanced.estimatedCredits).toBe(5);
    expect(MINING_PRESETS.ultra.estimatedCredits).toBe(10);
    expect(getScanCreditCostSummary()).toBe(
      "Basic 0.5, Deep 2, Advanced 5, Ultra 10",
    );
  });
});
