import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildNotionPageTitle,
  buildNotionReportBlocks,
  createNotionReportPage,
  normalizeNotionPageId,
  NOTION_API_VERSION,
  NotionExportError,
} from "@/lib/notion-export";
import type { ReportExportInput } from "@/lib/report-export";

const SAMPLE_REPORT: ReportExportInput = {
  reportId: "report-123",
  title: "AI Dispatch Tools",
  date: "2026-12-23",
  category: "Product",
  miningDepth: "deep",
  timeWindowLabel: "Last 30 days",
  painPoints: [
    {
      id: "pain-1",
      title: "Missed calls cost $2.4K per month",
      validationScore: 88,
      urgency: "High",
      intensity: 9,
      monetization: 8,
      maturity: 3,
      mentions: 48,
      description: "First paragraph.\n\nSecond paragraph.",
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

describe("notion export", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("builds structured Notion blocks for a report", () => {
    const blocks = buildNotionReportBlocks(SAMPLE_REPORT);
    const serialized = JSON.stringify(blocks);

    expect(blocks[0]?.type).toBe("paragraph");
    expect(serialized).toContain("Report ID: report-123");
    expect(serialized).toContain("1. Missed calls cost $2.4K per month");
    expect(serialized).toContain("First paragraph.");
    expect(serialized).toContain("Second paragraph.");
    expect(serialized).toContain("Budget signals");
    expect(serialized).toContain("$150-$300");
    expect(serialized).toContain("Community voices");
    expect(serialized).toContain("Quote two");
    expect(serialized).toContain("ServiceTitan (4 mentions)");
    expect(serialized).toContain(
      "https://reddit.com/r/smallbusiness/comments/abc",
    );
    expect(blocks.some((block) => block.type === "quote")).toBe(true);
    expect(blocks.some((block) => block.type === "bulleted_list_item")).toBe(
      true,
    );
  });

  it("builds a placeholder block when a report has no pain points", () => {
    const blocks = buildNotionReportBlocks({
      ...SAMPLE_REPORT,
      painPoints: [],
    });
    expect(JSON.stringify(blocks)).toContain(
      "No pain points were found in this report.",
    );
  });

  it("truncates long page titles to the Notion limit", () => {
    const title = buildNotionPageTitle({
      ...SAMPLE_REPORT,
      title: "x".repeat(2500),
    });
    expect(title).toHaveLength(2000);
  });

  it("normalizes Notion page IDs and page URLs", () => {
    const compact = "0123456789abcdef0123456789abcdef";
    const hyphenated = "01234567-89ab-cdef-0123-456789abcdef";
    expect(normalizeNotionPageId(compact)).toBe(hyphenated);
    expect(normalizeNotionPageId(hyphenated.toUpperCase())).toBe(hyphenated);
    expect(
      normalizeNotionPageId(`https://www.notion.so/My-Report-${compact}?pvs=4`),
    ).toBe(hyphenated);
    expect(normalizeNotionPageId("not-a-page-id")).toBeNull();
    expect(normalizeNotionPageId("")).toBeNull();
  });

  it("creates a Notion page and appends blocks beyond the first batch", async () => {
    const longDescription = Array.from(
      { length: 60 },
      (_, index) => `Paragraph ${index + 1}`,
    ).join("\n\n");
    const report: ReportExportInput = {
      ...SAMPLE_REPORT,
      painPoints: [
        { ...SAMPLE_REPORT.painPoints[0], description: longDescription },
        {
          ...SAMPLE_REPORT.painPoints[0],
          id: "pain-2",
          title: "Second pain point",
          description: longDescription,
          communityVoices: [],
          budgetSignals: [],
          budgetSignalSummary: null,
          hasWillingnessToPay: false,
          cluster: null,
          postUrl: null,
        },
      ],
    };
    const blocks = buildNotionReportBlocks(report);
    expect(blocks.length).toBeGreaterThan(100);

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "11111111-2222-3333-4444-555555555555",
            url: "https://www.notion.so/page-url",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await createNotionReportPage({
      token: "ntn_test_token",
      parentPageId: "0123456789abcdef0123456789abcdef",
      report,
    });

    expect(result).toEqual({
      id: "11111111-2222-3333-4444-555555555555",
      url: "https://www.notion.so/page-url",
      blockCount: blocks.length,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [createUrl, createInit] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(createUrl).toBe("https://api.notion.com/v1/pages");
    expect(createInit.method).toBe("POST");
    const createHeaders = createInit.headers as Record<string, string>;
    expect(createHeaders.Authorization).toBe("Bearer ntn_test_token");
    expect(createHeaders["Notion-Version"]).toBe(NOTION_API_VERSION);
    const createBody = JSON.parse(String(createInit.body)) as {
      parent: { page_id: string };
      properties: { title: { title: Array<{ text: { content: string } }> } };
      children: unknown[];
    };
    expect(createBody.parent.page_id).toBe(
      "01234567-89ab-cdef-0123-456789abcdef",
    );
    expect(createBody.properties.title.title[0].text.content).toBe(
      "AI Dispatch Tools",
    );
    expect(createBody.children).toHaveLength(100);

    const [appendUrl, appendInit] = fetchMock.mock.calls[1] as [
      string,
      RequestInit,
    ];
    expect(appendUrl).toBe(
      "https://api.notion.com/v1/blocks/11111111-2222-3333-4444-555555555555/children",
    );
    expect(appendInit.method).toBe("PATCH");
    const appendBody = JSON.parse(String(appendInit.body)) as {
      children: unknown[];
    };
    expect(appendBody.children).toHaveLength(blocks.length - 100);
  });

  it("throws a NotionExportError with the Notion API message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            message: "Could not find page",
            code: "object_not_found",
          }),
          { status: 404 },
        ),
      ),
    );

    await expect(
      createNotionReportPage({
        token: "ntn_test_token",
        parentPageId: "01234567-89ab-cdef-0123-456789abcdef",
        report: SAMPLE_REPORT,
      }),
    ).rejects.toMatchObject({
      name: "NotionExportError",
      message: "Could not find page",
      status: 404,
    });
  });

  it("rejects an invalid parent page ID before calling Notion", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      createNotionReportPage({
        token: "ntn_test_token",
        parentPageId: "bad-id",
        report: SAMPLE_REPORT,
      }),
    ).rejects.toBeInstanceOf(NotionExportError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
