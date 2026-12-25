import { describe, expect, it } from "vitest";
import {
  countDistinctComplaintAuthors,
  dedupeComplaintsByAuthor,
  normalizeAuthorKey,
} from "@/lib/author-dedupe";
import {
  aggregateBudgetSignals,
  collectBudgetSignalsByAuthor,
} from "@/lib/budget-signals";

describe("author dedupe", () => {
  it("normalizes author keys and rejects non-identifying authors", () => {
    expect(normalizeAuthorKey("  U/Alice ")).toBe("alice");
    expect(normalizeAuthorKey("[deleted]")).toBeNull();
    expect(normalizeAuthorKey("[Anonymized]")).toBeNull();
    expect(normalizeAuthorKey("unknown")).toBeNull();
    expect(normalizeAuthorKey(null)).toBeNull();
  });

  it("dedupes repeated complaints from the same author", () => {
    const rows = [
      { id: "p1", author: "alice_dev", redditPostId: "t1" },
      { id: "p2", author: "u/Alice_Dev", redditPostId: "t2" },
      { id: "p3", author: "bob", redditPostId: "t3" },
    ];

    expect(dedupeComplaintsByAuthor(rows)).toHaveLength(2);
    expect(countDistinctComplaintAuthors(rows)).toBe(2);
  });

  it("does not merge anonymized or deleted authors into one source", () => {
    const rows = [
      { id: "p1", author: "[Anonymized]", redditPostId: "t1" },
      { id: "p2", author: "[Anonymized]", redditPostId: "t2" },
      { id: "p3", author: "[deleted]", redditPostId: "t3" },
      { id: "p4", author: null, redditPostId: "t1" },
    ];

    expect(countDistinctComplaintAuthors(rows)).toBe(3);
  });

  it("counts each author's budget quote once and keeps spend separate", () => {
    const rows = [
      {
        id: "p1",
        author: "alice",
        redditPostId: "t1",
        budget: [{ quote: "I would pay $100/month for this", source: "post" }],
      },
      {
        id: "p2",
        author: "alice",
        redditPostId: "t2",
        budget: [{ quote: "I would pay $100/month for this", source: "post" }],
      },
      {
        id: "p3",
        author: "bob",
        redditPostId: "t3",
        budget: [{ quote: "We pay $200/mo for Zapier", source: "post" }],
      },
      {
        id: "p4",
        author: "carol",
        redditPostId: "t4",
        budget: [{ quote: "Our budget is $2,000 annually", source: "post" }],
      },
    ];

    const signals = collectBudgetSignalsByAuthor(rows);

    expect(signals).toHaveLength(3);
    expect(aggregateBudgetSignals(signals)).toEqual({
      budgetSignalCount: 3,
      actualSpendSignalCount: 2,
      hypotheticalBudgetSignalCount: 1,
      estimatedTamUsdAnnual: 4400,
    });
  });

  it("counts one actual spend signal per author when a quote is reworded", () => {
    const rows = [
      {
        id: "p1",
        author: "alice",
        redditPostId: "t1",
        budget: [{ quote: "We pay $200/mo to Zapier", source: "post" }],
      },
      {
        id: "p2",
        author: "alice",
        redditPostId: "t2",
        budget: [
          { quote: "Zapier costs us $200 every month", source: "post" },
        ],
      },
      {
        id: "p3",
        author: "alice",
        redditPostId: "t3",
        budget: [
          { quote: "We pay around $200/month for Zapier", source: "post" },
        ],
      },
    ];

    const signals = collectBudgetSignalsByAuthor(rows);

    expect(signals).toHaveLength(1);
    expect(aggregateBudgetSignals(signals)).toEqual({
      budgetSignalCount: 1,
      actualSpendSignalCount: 1,
      hypotheticalBudgetSignalCount: 0,
      estimatedTamUsdAnnual: 2400,
    });
  });
});
