import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/lib/logger", () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

import {
  extractPainPoints,
  extractPainPointsBatch,
  buildExtractionSourceText,
  isQuoteGrounded,
  normalizeEvidenceQuotes,
  groundEvidenceQuotes,
  calibrateConfidenceWithEvidence,
  NO_QUOTE_CONFIDENCE_CAP,
  COUNTER_EVIDENCE_CONFIDENCE_CAP,
} from "@/lib/ai";

describe("evidence quote grounding", () => {
  const post = {
    title: "Shopify inventory sync keeps breaking",
    selftext:
      "We pay $200/mo for a sync tool and it drops quantities weekly. Nobody has fixed this.",
    url: "https://reddit.com/r/shopify/1",
    author: "merchant",
    subreddit: "shopify",
    comments: [
      { body: "Works fine for us since the last update, never had this issue." },
      { body: "Same here, we lose a full day every month fixing stock counts." },
    ],
  };

  it("builds the source text from title, body, and comments", () => {
    const sourceText = buildExtractionSourceText(post);
    expect(sourceText).toContain(post.title);
    expect(sourceText).toContain(post.selftext);
    expect(sourceText).toContain(post.comments[0].body);
  });

  it("verifies exact quotes, including case and whitespace differences", () => {
    expect(isQuoteGrounded("we pay $200/mo for a sync tool", buildExtractionSourceText(post))).toBe(
      true,
    );
    expect(
      isQuoteGrounded(
        "works   fine for us since the last update",
        buildExtractionSourceText(post),
      ),
    ).toBe(true);
  });

  it("verifies elided quotes when every fragment is in the source", () => {
    const sourceText = buildExtractionSourceText(post);
    expect(
      isQuoteGrounded(
        "We pay $200/mo for a sync tool ... it drops quantities weekly",
        sourceText,
      ),
    ).toBe(true);
    expect(
      isQuoteGrounded(
        "We pay $200/mo for a sync tool ... the app is perfect",
        sourceText,
      ),
    ).toBe(false);
  });

  it("rejects paraphrased or fabricated quotes", () => {
    const sourceText = buildExtractionSourceText(post);
    expect(isQuoteGrounded("Merchants are furious about inventory bugs", sourceText)).toBe(false);
    expect(isQuoteGrounded("short", sourceText)).toBe(false);
  });

  it("normalizes raw model quotes and marks each as verified or unverified", () => {
    const grounded = groundEvidenceQuotes(
      [
        { quote: "it drops quantities weekly", source: "post" },
        { quote: "never had this issue", source: "comment" },
        { quote: "totally invented sentence from the model", source: "comment" },
        { quote: "   " },
      ],
      buildExtractionSourceText(post),
    );
    expect(grounded).toEqual([
      { quote: "it drops quantities weekly", source: "post", verified: true },
      { quote: "never had this issue", source: "comment", verified: true },
      {
        quote: "totally invented sentence from the model",
        source: "comment",
        verified: false,
      },
    ]);
  });

  it("accepts plain strings and deduplicates quotes", () => {
    const normalized = normalizeEvidenceQuotes([
      "Inventory sync is broken",
      "inventory   sync is broken",
    ]);
    expect(normalized).toEqual([
      { quote: "Inventory sync is broken", source: "post" },
    ]);
  });

  it("caps confidence when no verified quote supports the point", () => {
    expect(
      calibrateConfidenceWithEvidence({
        modelConfidence: 0.95,
        evidenceQuotes: [],
        counterEvidence: [],
      }),
    ).toBe(NO_QUOTE_CONFIDENCE_CAP);
    expect(
      calibrateConfidenceWithEvidence({
        modelConfidence: 0.95,
        evidenceQuotes: [
          { quote: "invented", source: "post", verified: false },
        ],
        counterEvidence: [],
      }),
    ).toBe(NO_QUOTE_CONFIDENCE_CAP);
  });

  it("caps confidence at 0.6 when a verified comment disagrees", () => {
    expect(
      calibrateConfidenceWithEvidence({
        modelConfidence: 0.95,
        evidenceQuotes: [
          { quote: "it drops quantities weekly", source: "post", verified: true },
        ],
        counterEvidence: [
          {
            quote: "Works fine for us since the last update, never had this issue.",
            source: "comment",
            verified: true,
          },
        ],
      }),
    ).toBe(COUNTER_EVIDENCE_CONFIDENCE_CAP);
  });

  it("keeps model confidence when quotes verify and nobody disagrees", () => {
    expect(
      calibrateConfidenceWithEvidence({
        modelConfidence: 0.92,
        evidenceQuotes: [
          { quote: "it drops quantities weekly", source: "post", verified: true },
        ],
        counterEvidence: [],
      }),
    ).toBe(0.92);
  });
});

describe("extraction attaches grounded quotes and dissent", () => {
  const originalEnv = process.env;
  const post = {
    title: "Shopify inventory sync keeps breaking",
    selftext:
      "We pay $200/mo for a sync tool and it drops quantities weekly.",
    url: "https://reddit.com/r/shopify/1",
    author: "merchant",
    subreddit: "shopify",
    comments: [
      { body: "Works fine for us since the last update, never had this issue." },
      { body: "Same here, we lose a full day every month fixing stock counts." },
    ],
  };

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.OPENROUTER_API_KEY = "test_key";
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("verifies returned quotes and lowers confidence when a comment disagrees", async () => {
    const extraction = {
      painPoints: [
        {
          title: "Inventory Sync Drops Quantities",
          body: "Merchants lose time reconciling stock counts.",
          painIntensity: 8,
          urgency: 7,
          monetizationScore: 8,
          marketMaturity: 6,
          confidenceScore: 0.92,
          evidenceQuotes: [
            { quote: "it drops quantities weekly", source: "post" },
            { quote: "a quote the model made up entirely", source: "comment" },
          ],
          counterEvidence: [
            {
              quote: "Works fine for us since the last update, never had this issue.",
              source: "comment",
            },
          ],
          sentiment: "frustrated",
          difficulty: "side_project",
          budget: [],
          triedSolutions: [],
        },
      ],
    };

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [{ message: { content: JSON.stringify(extraction) } }],
        }),
    } as Response);

    const result = await extractPainPoints(post, [], undefined, undefined, undefined, undefined, {
      stream: false,
    });

    expect(result).toHaveLength(1);
    expect(result[0].confidenceScore).toBe(COUNTER_EVIDENCE_CONFIDENCE_CAP);
    expect(result[0].evidenceQuotes).toEqual([
      { quote: "it drops quantities weekly", source: "post", verified: true },
      {
        quote: "a quote the model made up entirely",
        source: "comment",
        verified: false,
      },
    ]);
    expect(result[0].counterEvidence).toEqual([
      {
        quote: "Works fine for us since the last update, never had this issue.",
        source: "comment",
        verified: true,
      },
    ]);
  });

  it("caps confidence when the model returns no quotes", async () => {
    const extraction = {
      painPoints: [
        {
          title: "Inventory Sync Drops Quantities",
          body: "Merchants lose time reconciling stock counts.",
          painIntensity: 8,
          urgency: 7,
          monetizationScore: 8,
          marketMaturity: 6,
          confidenceScore: 0.95,
          sentiment: "frustrated",
          difficulty: "side_project",
          budget: [],
          triedSolutions: [],
        },
      ],
    };

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [{ message: { content: JSON.stringify(extraction) } }],
        }),
    } as Response);

    const result = await extractPainPoints(post, [], undefined, undefined, undefined, undefined, {
      stream: false,
    });

    expect(result).toHaveLength(1);
    expect(result[0].confidenceScore).toBe(NO_QUOTE_CONFIDENCE_CAP);
    expect(result[0].evidenceQuotes).toEqual([]);
    expect(result[0].counterEvidence).toEqual([]);
  });

  it("grounds quotes per thread in batch extraction", async () => {
    const secondPost = {
      title: "Invoicing is a nightmare",
      selftext: "Looking for an automated invoicing tool for freelancers.",
      url: "https://reddit.com/r/freelance/2",
      author: "designer",
      subreddit: "freelance",
      comments: [{ body: "Would happily pay $30/mo for this." }],
    };

    const extraction = {
      extractions: [
        {
          threadIndex: 0,
          painPoints: [
            {
              title: "Inventory Sync Drops Quantities",
              body: "Merchants lose time reconciling stock counts.",
              painIntensity: 8,
              urgency: 7,
              monetizationScore: 8,
              marketMaturity: 6,
              confidenceScore: 0.9,
              evidenceQuotes: [
                { quote: "it drops quantities weekly", source: "post" },
              ],
              counterEvidence: [],
              sentiment: "frustrated",
              difficulty: "side_project",
            },
          ],
        },
        {
          threadIndex: 1,
          painPoints: [
            {
              title: "Manual Freelance Invoicing",
              body: "Freelancers waste time creating invoices by hand.",
              painIntensity: 6,
              urgency: 6,
              monetizationScore: 7,
              marketMaturity: 5,
              confidenceScore: 0.88,
              evidenceQuotes: [
                { quote: "Would happily pay $30/mo for this.", source: "comment" },
              ],
              counterEvidence: [],
              sentiment: "frustrated",
              difficulty: "side_project",
            },
          ],
        },
      ],
    };

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [{ message: { content: JSON.stringify(extraction) } }],
        }),
    } as Response);

    const result = await extractPainPointsBatch([post, secondPost]);

    expect(result).toHaveLength(2);
    expect(result[0].confidenceScore).toBe(0.9);
    expect(result[0].evidenceQuotes).toEqual([
      { quote: "it drops quantities weekly", source: "post", verified: true },
    ]);
    expect(result[1].confidenceScore).toBe(0.88);
    expect(result[1].evidenceQuotes).toEqual([
      {
        quote: "Would happily pay $30/mo for this.",
        source: "comment",
        verified: true,
      },
    ]);
  });

  it("separates actual spending from hypothetical budgets during extraction", async () => {
    const extraction = {
      painPoints: [
        {
          title: "Inventory Sync Drops Quantities",
          body: "Merchants lose time reconciling stock counts.",
          painIntensity: 8,
          urgency: 7,
          monetizationScore: 8,
          marketMaturity: 6,
          confidenceScore: 0.92,
          evidenceQuotes: [
            { quote: "it drops quantities weekly", source: "post" },
          ],
          counterEvidence: [],
          sentiment: "frustrated",
          difficulty: "side_project",
          triedSolutions: [],
          budget: [
            {
              quote:
                "We pay $200/mo for a sync tool and it drops quantities weekly.",
              source: "post",
              kind: "hypothetical_budget",
            },
            {
              quote: "I would pay $40/month for this.",
              source: "comment",
              kind: "actual_spend",
            },
          ],
        },
      ],
    };

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [{ message: { content: JSON.stringify(extraction) } }],
        }),
    } as Response);

    const result = await extractPainPoints(
      post,
      [],
      undefined,
      undefined,
      undefined,
      undefined,
      { stream: false },
    );

    expect(result).toHaveLength(1);
    expect(result[0].budget).toMatchObject([
      {
        quote:
          "We pay $200/mo for a sync tool and it drops quantities weekly.",
        kind: "actual_spend",
        annualizedMidpointUsd: 2400,
      },
      {
        quote: "I would pay $40/month for this.",
        kind: "hypothetical_budget",
        annualizedMidpointUsd: 480,
      },
    ]);
  });
});
