import { describe, expect, it } from "vitest";
import {
  buildReportCsv,
  buildReportExportFilename,
  buildReportJson,
  type ReportExportInput,
} from "@/lib/report-export";

const SAMPLE_INPUT: ReportExportInput = {
  reportId: "report-123",
  title: "AI Dispatch Tools",
  date: "2026-12-23",
  category: "Product",
  miningDepth: "deep",
  timeWindowLabel: "Last 30 days",
  painPoints: [
    {
      id: "pain-1",
      title: 'Missed calls, "lost" revenue',
      validationScore: 88,
      urgency: "9",
      intensity: 9,
      monetization: 8,
      maturity: 3,
      mentions: 48,
      description: "First line.\nSecond line with, comma.",
      subreddits: ["smallbusiness", "sales"],
      sentiment: "Frustrated",
      difficulty: "startup_mvp",
      hasWillingnessToPay: true,
      budgetSignalSummary: "$150-$300/mo",
      budgetSignals: [
        {
          quote: "I would pay $250/mo for this",
          amountMinUsd: 150,
          amountMaxUsd: 300,
          cadence: "monthly",
          annualizedMidpointUsd: 2700,
          source: "post",
        },
      ],
      communityVoices: ["Quote one", "Quote two"],
      cluster: {
        competitorIntel: [{ name: "ServiceTitan", mentionCount: 4 }],
      },
      postUrl: "https://reddit.com/r/smallbusiness/comments/abc",
    },
  ],
};

describe("report export", () => {
  it("builds a CSV with headers, all pain points, and escaped cells", () => {
    const csv = buildReportCsv(SAMPLE_INPUT);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    const lines = csv.slice(1).trim().split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("Validation Score (0-100)");
    expect(lines[0]).toContain("Direct Thread URL");
    expect(lines[1]).toContain('"Missed calls, ""lost"" revenue"');
    expect(lines[1]).toContain("$150-$300");
    expect(lines[1]).toContain("hypothetical budget");
    expect(lines[1]).toContain("ServiceTitan (4 mentions)");
    expect(lines[1]).toContain(
      "https://reddit.com/r/smallbusiness/comments/abc",
    );
    expect(lines[1]).toContain("First line.\nSecond line with, comma.");
  });

  it("builds valid JSON with report metadata and full pain points", () => {
    const parsed = JSON.parse(buildReportJson(SAMPLE_INPUT)) as {
      report: { reportId: string; title: string; miningDepth: string };
      painPoints: Array<{ title: string; budgetSignals: unknown[] }>;
    };
    expect(parsed.report.reportId).toBe("report-123");
    expect(parsed.report.title).toBe("AI Dispatch Tools");
    expect(parsed.report.miningDepth).toBe("deep");
    expect(parsed.painPoints).toHaveLength(1);
    expect(parsed.painPoints[0].title).toContain("Missed calls");
    expect(parsed.painPoints[0].budgetSignals).toHaveLength(1);
  });

  it("neutralizes CSV formula injection in text cells", () => {
    const csv = buildReportCsv({
      reportId: "r",
      title: '=HYPERLINK("http://evil.example")',
      painPoints: [{ title: "+cmd|' /C calc'!A0" }],
    });
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain("'+cmd|");
  });

  it("builds a slugged filename with the export format", () => {
    expect(
      buildReportExportFilename(
        SAMPLE_INPUT,
        "csv",
        new Date("2026-12-23T10:00:00Z"),
      ),
    ).toBe("threddiq-ai-dispatch-tools-2026-12-23.csv");
    expect(
      buildReportExportFilename(
        { reportId: "r", title: "!!!", painPoints: [] },
        "json",
        new Date("2026-12-23T10:00:00Z"),
      ),
    ).toBe("threddiq-report-2026-12-23.json");
  });
});
