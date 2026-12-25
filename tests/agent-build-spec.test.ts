import { describe, expect, it } from "vitest";
import {
  AgentBuildSpecError,
  buildAgentPromptInputFromReport,
  buildAgentSpecFromReport,
  normalizeAgentPainPoint,
  type AgentReportPainPoint,
  type AgentReportPayload,
} from "@/lib/agent-build-spec";

function makePainPoint(
  overrides: Partial<AgentReportPainPoint> = {},
): AgentReportPainPoint {
  return {
    id: "pp-1",
    title: "Manual invoice reconciliation delays month-end close",
    description:
      "Finance teams copy invoice rows into spreadsheets and reconcile them by hand every month.",
    urgency: "Extreme Urgency",
    intensity: 8,
    monetization: 7,
    maturity: 4,
    mentions: 34,
    subreddits: ["saas", "smallbusiness"],
    sentiment: "frustrated",
    validationScore: 82,
    communityVoices: [
      "We spend three days every month matching invoices in spreadsheets.",
    ],
    language: ["reconcile invoices", "month-end close"],
    angles: ["Automate invoice matching"],
    userLanguage: {
      overview: "Finance teams describe manual invoice matching.",
      sections: [
        {
          label: "Pain phrases",
          summary: "How they describe the problem.",
          examples: ["Matching invoices manually takes days."],
        },
      ],
    },
    budgetSignals: [
      {
        quote: "I would pay $100-$200/mo for this",
        amountMinUsd: 100,
        amountMaxUsd: 200,
        cadence: "monthly",
        annualizedMidpointUsd: 1800,
        source: "comment",
      },
    ],
    hasWillingnessToPay: true,
    budgetSignalSummary: "Buyers quoted $100-$200/mo.",
    cluster: {
      id: "cluster-1",
      estimatedTamUsdAnnual: 25_000_000,
      budgetSignalCount: 4,
      competitorIntel: [
        {
          name: "Spreadsheet macros",
          description: "Manual workaround",
          mentionCount: 6,
        },
      ],
    },
    switchingCosts: "Team already built spreadsheet templates.",
    triedSolutions: ["Spreadsheets", "Manual CSV exports"],
    difficulty: "startup_mvp",
    postUrl: "https://reddit.com/r/saas/comments/abc",
    ...overrides,
  };
}

function makeReport(
  overrides: Partial<AgentReportPayload> = {},
): AgentReportPayload {
  return {
    reportId: "report-1",
    title: "Finance Ops",
    category: "Finance",
    date: "Dec 23, 2026",
    miningDepth: "deep",
    timeWindowLabel: "Last 30d",
    topPainPoints: [
      makePainPoint(),
      makePainPoint({
        id: "pp-2",
        title: "Difficulty in tracking late payments",
        validationScore: 64,
        subreddits: ["freelance"],
        intensity: 6,
        monetization: 5,
      }),
    ],
    ...overrides,
  };
}

describe("buildAgentSpecFromReport", () => {
  it("builds a spec for the top-ranked pain point by default", () => {
    const spec = buildAgentSpecFromReport(makeReport());

    expect(spec.reportId).toBe("report-1");
    expect(spec.painPointId).toBe("pp-1");
    expect(spec.ideaTitle).toBe(
      "Manual Invoice Reconciliation Delays Month-end Close",
    );
    expect(spec.blueprintLabel.length).toBeGreaterThan(0);
    expect(spec.wordCount).toBeGreaterThan(100);
    expect(spec.markdown).toContain("# 1. PRODUCT SNAPSHOT");
    expect(spec.markdown).toContain("Finance Ops");
    expect(spec.markdown).toContain("$100-$200/mo");
    expect(spec.markdown).toContain("$8M-$25M ARR");
    expect(spec.markdown).toContain("(rated Extreme Urgency)");
    expect(spec.markdown).not.toContain("Extreme Urgency/10");
  });

  it("does not format a missing urgency label as a numeric score", () => {
    const spec = buildAgentSpecFromReport(
      makeReport({ topPainPoints: [makePainPoint({ urgency: "" })] }),
    );

    expect(spec.markdown).toContain("(urgency rating unavailable)");
    expect(spec.markdown).not.toContain("not rated/10");
  });

  it("selects a pain point by index or id", () => {
    const report = makeReport();

    const byIndex = buildAgentSpecFromReport(report, { painPointIndex: 1 });
    expect(byIndex.painPointId).toBe("pp-2");
    expect(byIndex.ideaTitle).toBe("Streamlined Tracking Late Payments");

    const byId = buildAgentSpecFromReport(report, { painPointId: "pp-2" });
    expect(byId.painPointId).toBe("pp-2");
  });

  it("prefers painPointId when both selectors are provided", () => {
    const spec = buildAgentSpecFromReport(makeReport(), {
      painPointId: "pp-2",
      painPointIndex: 0,
    });

    expect(spec.painPointId).toBe("pp-2");
  });

  it("reports missing pain points clearly", () => {
    expect(() =>
      buildAgentSpecFromReport(makeReport({ topPainPoints: [] })),
    ).toThrowError(AgentBuildSpecError);

    try {
      buildAgentSpecFromReport(makeReport({ topPainPoints: [] }));
    } catch (error) {
      expect(error).toBeInstanceOf(AgentBuildSpecError);
      expect((error as AgentBuildSpecError).code).toBe("NO_PAIN_POINTS");
    }
  });

  it("rejects unknown ids and out-of-range indexes", () => {
    try {
      buildAgentSpecFromReport(makeReport(), { painPointId: "missing" });
      throw new Error("expected failure");
    } catch (error) {
      expect(error).toBeInstanceOf(AgentBuildSpecError);
      expect((error as AgentBuildSpecError).code).toBe("PAIN_POINT_NOT_FOUND");
    }

    try {
      buildAgentSpecFromReport(makeReport(), { painPointIndex: 5 });
      throw new Error("expected failure");
    } catch (error) {
      expect(error).toBeInstanceOf(AgentBuildSpecError);
      expect((error as AgentBuildSpecError).code).toBe("PAIN_POINT_NOT_FOUND");
    }
  });
});

describe("buildAgentPromptInputFromReport", () => {
  it("derives customer, market, pricing, and difficulty from report data", () => {
    const report = makeReport();
    const input = buildAgentPromptInputFromReport(
      report,
      report.topPainPoints![0],
    );

    expect(input.reportId).toBe("report-1");
    expect(input.customer).toBe("B2B SaaS Founders & Product Teams");
    expect(input.market).toBe("B2B • Finance Software");
    expect(input.pricing).toBe("$100-$200/mo");
    expect(input.competitor).toBe("Spreadsheets & Manual CSV exports");
    expect(input.difficultyLabel).toBe("Medium");
    expect(input.validationScore).toBe("8.2");
    expect(input.pain.difficulty).toBe("startup_mvp");
  });

  it("prices from actual spending before hypothetical budgets", () => {
    const input = buildAgentPromptInputFromReport(
      makeReport(),
      makePainPoint({
        budgetSignals: [
          {
            quote: "I would pay $100-$200/mo for this",
            amountMinUsd: 100,
            amountMaxUsd: 200,
            cadence: "monthly",
            annualizedMidpointUsd: 1800,
            source: "comment",
            kind: "hypothetical_budget",
          },
          {
            quote: "We pay $40/mo for a spreadsheet tool",
            amountMinUsd: 40,
            amountMaxUsd: 40,
            cadence: "monthly",
            annualizedMidpointUsd: 480,
            source: "post",
            kind: "actual_spend",
          },
        ],
      }),
    );

    expect(input.pricing).toBe("$40/mo");
  });

  it("classifies legacy budget signals during normalization", () => {
    const normalized = normalizeAgentPainPoint(
      makePainPoint({
        budgetSignals: [
          {
            quote: "I would pay $100-$200/mo for this",
            amountMinUsd: 100,
            amountMaxUsd: 200,
            cadence: "monthly",
            annualizedMidpointUsd: 1800,
            source: "comment",
          },
        ],
      }),
    );

    expect(normalized.budgetSignals?.[0].kind).toBe("hypothetical_budget");
  });

  it("normalizes missing or invalid optional fields", () => {
    const normalized = normalizeAgentPainPoint(
      makePainPoint({
        difficulty: "unknown",
        budgetSignals: undefined,
        cluster: null,
        triedSolutions: undefined,
        communityVoices: undefined,
      }),
    );

    expect(normalized.difficulty).toBe("side_project");
    expect(normalized.budgetSignals).toEqual([]);
    expect(normalized.cluster).toBeNull();
    expect(normalized.communityVoices).toEqual([]);
    expect(normalized.evidenceQuotes).toEqual([]);
    expect(normalized.counterEvidence).toEqual([]);
  });

  it("passes evidence quote source links through to the spec", () => {
    const spec = buildAgentSpecFromReport(
      makeReport({
        topPainPoints: [
          makePainPoint({
            evidenceQuotes: [
              {
                quote: "Matching invoices manually takes days.",
                source: "comment",
                verified: true,
                url: "https://reddit.com/r/saas/comments/abc/c1",
              },
            ],
          }),
        ],
      }),
    );

    expect(spec.markdown).toContain("### Source threads");
    expect(spec.markdown).toContain(
      "[source: comment](https://reddit.com/r/saas/comments/abc/c1)",
    );
  });
});
