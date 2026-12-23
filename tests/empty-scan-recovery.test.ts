import { describe, expect, it } from "vitest";
import {
  buildEmptyScanRecovery,
  getCompletedScanCreditCost,
  isScanCreditRefunded,
  normalizeCommunityEvidence,
} from "@/lib/empty-scan-recovery";

describe("empty scan recovery", () => {
  it("refunds the scan credit only when a completed run finds no pain points", () => {
    expect(getCompletedScanCreditCost(2, 0)).toBe(0);
    expect(getCompletedScanCreditCost(2, 3)).toBe(2);
    expect(getCompletedScanCreditCost(0.5, 0)).toBe(0);
    expect(getCompletedScanCreditCost(Number.NaN, 1)).toBe(0);
  });

  it("detects refunded empty scans and ignores older charged runs", () => {
    expect(
      isScanCreditRefunded({
        status: "completed",
        newPainPoints: 0,
        cost: 0,
      }),
    ).toBe(true);
    expect(
      isScanCreditRefunded({
        status: "success",
        newPainPoints: 0,
        cost: 0,
      }),
    ).toBe(true);
    expect(
      isScanCreditRefunded({
        status: "completed",
        newPainPoints: 0,
        cost: 2,
      }),
    ).toBe(false);
    expect(
      isScanCreditRefunded({
        status: "completed",
        newPainPoints: 4,
        cost: 0,
      }),
    ).toBe(false);
    expect(
      isScanCreditRefunded({
        status: "failed",
        newPainPoints: 0,
        cost: 0,
      }),
    ).toBe(true);
    expect(
      isScanCreditRefunded({
        status: "failed",
        newPainPoints: 0,
        cost: 2,
      }),
    ).toBe(false);
    expect(
      isScanCreditRefunded({
        status: "scanning",
        newPainPoints: 0,
        cost: 0,
      }),
    ).toBe(false);
  });

  it("explains a scan that fetched no posts", () => {
    const recovery = buildEmptyScanRecovery({
      keyword: "crm tools",
      subreddits: ["saas", "sales"],
      timeWindowLabel: "Last 7d",
      postsFetched: 0,
      postsMatched: 0,
      postsSkipped: 0,
      commentsFetched: 0,
      creditRefunded: true,
    });

    expect(recovery.summary).toContain('"crm tools"');
    expect(recovery.summary).toContain("Last 7d");
    expect(recovery.summary).toContain("no posts");
    expect(recovery.creditNote).toContain("monthly allowance");
    expect(recovery.steps.map((step) => step.href)).toEqual([
      "/dashboard/search?keyword=crm%20tools",
      "/sample-report",
      "/niches",
    ]);
  });

  it("explains when posts did not match the keyword or filters", () => {
    const recovery = buildEmptyScanRecovery({
      keyword: "notion templates",
      subreddits: ["notion"],
      postsFetched: 120,
      postsMatched: 0,
      postsSkipped: 40,
      commentsFetched: 0,
      creditRefunded: false,
    });

    expect(recovery.summary).toContain("120 posts");
    expect(recovery.summary).toContain("none matched");
    expect(recovery.creditNote).toBeNull();
    expect(recovery.stats[0]).toMatchObject({
      label: "Posts scanned",
      value: "120",
      hint: "40 skipped as noise",
    });
    expect(recovery.stats[1]).toMatchObject({
      label: "Matching posts",
      value: "0",
    });
  });

  it("explains when posts were analyzed but no pain point passed the threshold", () => {
    const recovery = buildEmptyScanRecovery({
      keyword: "invoice software",
      subreddits: ["accounting", "smallbusiness", "freelance"],
      timeWindowLabel: "Last 30d",
      postsFetched: 1500,
      postsMatched: 25,
      postsSkipped: 12,
      commentsFetched: 1400,
      creditRefunded: true,
    });

    expect(recovery.summary).toContain("1,500 posts");
    expect(recovery.summary).toContain("1,400 comments");
    expect(recovery.summary).toContain("3 communities");
    expect(recovery.summary).toContain('"invoice software"');
    expect(recovery.stats.map((stat) => stat.value)).toEqual([
      "1,500",
      "25",
      "1,400",
      "3",
    ]);
  });

  it("points to live analysis while a scan is still running", () => {
    const recovery = buildEmptyScanRecovery({
      keyword: "crm tools",
      subreddits: ["saas"],
      status: "scanning",
      reportId: "report-123",
      postsFetched: 10,
      postsMatched: 4,
      postsSkipped: 0,
      commentsFetched: 20,
      creditRefunded: false,
    });

    expect(recovery.headline).toBe("Scan still running");
    expect(recovery.summary).toContain("has not finished yet");
    expect(recovery.creditNote).toBeNull();
    expect(recovery.steps[0]).toMatchObject({
      title: "Watch the live scan",
      href: "/dashboard/analysis?id=report-123",
    });
  });

  it("explains a scan that failed before it could finish", () => {
    const recovery = buildEmptyScanRecovery({
      keyword: "crm tools",
      subreddits: ["saas"],
      status: "failed",
      postsFetched: 0,
      postsMatched: 0,
      postsSkipped: 0,
      commentsFetched: 0,
      creditRefunded: true,
    });

    expect(recovery.headline).toBe("This scan did not finish");
    expect(recovery.summary).toContain("stopped before it could finish");
    expect(recovery.creditNote).toContain("monthly allowance");
  });

  it("cleans and limits real comments for empty-scan evidence", () => {
    const longBody = `  ${"word ".repeat(100)}  `;
    const evidence = normalizeCommunityEvidence(
      [
        {
          id: "c1",
          body: "  First   comment\nwith spacing  ",
          subreddit: "saas",
          score: 12,
          permalink: "/r/saas/comments/abc/post/c1/",
        },
        {
          id: "c2",
          body: "first comment with spacing",
          subreddit: "saas",
          score: 8,
        },
        { id: "c3", body: longBody, score: -4 },
        {
          id: "c4",
          body: "https://reddit.com/r/x/1",
          permalink: "https://reddit.com/r/x/1",
        },
      ],
      2,
    );

    expect(evidence).toHaveLength(2);
    expect(evidence[0]).toMatchObject({
      id: "c1",
      body: "First comment with spacing",
      subreddit: "saas",
      score: 12,
      url: "https://www.reddit.com/r/saas/comments/abc/post/c1/",
    });
    expect(evidence[1]?.body.endsWith("...")).toBe(true);
    expect(evidence[1]?.score).toBe(0);
  });

  it("falls back to safe labels when the keyword is empty", () => {
    const recovery = buildEmptyScanRecovery({
      keyword: "  ",
      subreddits: [],
      postsFetched: 0,
      postsMatched: 0,
      postsSkipped: 0,
      commentsFetched: 0,
      creditRefunded: false,
    });

    expect(recovery.summary).toContain('"this keyword"');
    expect(recovery.steps[0]?.href).toBe("/dashboard/search");
  });
});
