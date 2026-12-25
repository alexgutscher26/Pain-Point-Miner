import { describe, expect, it } from "vitest";
import {
  aggregateBudgetSignals,
  inferBudgetKind,
  normalizeBudgetSignal,
  normalizeBudgetSignals,
  partitionBudgetSignals,
  summarizeBudgetSignal,
} from "@/lib/budget-signals";

describe("budget signal normalization", () => {
  it("parses monthly willingness-to-pay quotes and annualizes them", () => {
    const signal = normalizeBudgetSignal({
      quote: "I would pay $50/month for this today.",
      source: "comment",
    });

    expect(signal).toMatchObject({
      quote: "I would pay $50/month for this today.",
      amountMinUsd: 50,
      amountMaxUsd: 50,
      cadence: "monthly",
      annualizedMidpointUsd: 600,
      source: "comment",
      kind: "hypothetical_budget",
    });
  });

  it("parses budget ranges and annual cadence", () => {
    const signal = normalizeBudgetSignal({
      quote: "Our budget is $5k-$8k annually if it works.",
      source: "post",
    });

    expect(signal).toMatchObject({
      amountMinUsd: 5000,
      amountMaxUsd: 8000,
      cadence: "annual",
      annualizedMidpointUsd: 6500,
      kind: "actual_spend",
    });
  });

  it("keeps unknown cadence quotes as evidence without TAM", () => {
    const signal = normalizeBudgetSignal({
      quote: "Shut up and take my money.",
    });

    expect(signal).toMatchObject({
      cadence: "unknown",
      annualizedMidpointUsd: null,
      kind: "hypothetical_budget",
    });
  });

  it("converts legacy string budgets into a single preserved quote", () => {
    const signals = normalizeBudgetSignals("budget of $300");

    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({
      quote: "budget of $300",
      amountMinUsd: 300,
      amountMaxUsd: 300,
      cadence: "unknown",
      annualizedMidpointUsd: null,
      source: "post",
      kind: "actual_spend",
    });
  });

  it("aggregates annualized TAM from actual spending only", () => {
    const signals = normalizeBudgetSignals([
      { quote: "I'd pay $100/month", source: "comment" },
      { quote: "budget of $2,000 annually", source: "post" },
      { quote: "shut up and take my money", source: "comment" },
    ]);

    expect(aggregateBudgetSignals(signals)).toEqual({
      budgetSignalCount: 3,
      actualSpendSignalCount: 1,
      hypotheticalBudgetSignalCount: 2,
      estimatedTamUsdAnnual: 2000,
    });
  });

  it("summarizes parsed signals for the report UI", () => {
    const signal = normalizeBudgetSignal({
      quote: "We'd spend $250 one-time to stop this.",
    });

    expect(signal).not.toBeNull();
    expect(summarizeBudgetSignal(signal!)).toBe("$250 one-time");
  });
});

describe("budget kind classification", () => {
  it("marks current spend and stated budgets as actual spending", () => {
    expect(
      inferBudgetKind("We currently spend $300/month on Zapier and it still fails."),
    ).toBe("actual_spend");
    expect(
      inferBudgetKind("Paying $200/mo to our current sync tool."),
    ).toBe("actual_spend");
    expect(
      inferBudgetKind("Our team allocated $2k for this tool."),
    ).toBe("actual_spend");
    expect(
      inferBudgetKind("Our subscription is $99/mo per seat."),
    ).toBe("actual_spend");
  });

  it("marks would-pay and refusal quotes as hypothetical budgets", () => {
    expect(inferBudgetKind("I'd happily pay $30/mo for this.")).toBe(
      "hypothetical_budget",
    );
    expect(inferBudgetKind("Willing to pay $100/mo if it works.")).toBe(
      "hypothetical_budget",
    );
    expect(inferBudgetKind("I don't want to pay $50/mo for that.")).toBe(
      "hypothetical_budget",
    );
    expect(inferBudgetKind("What would you pay?")).toBe("hypothetical_budget");
  });

  it("marks modal offers and negations as hypothetical, not actual spend", () => {
    const quotes = [
      "I can pay $50/mo for this",
      "Can pay $50/mo",
      "We can pay up to $200/month",
      "People should pay $50/mo for this",
      "You should pay $50/mo",
      "We are looking to pay $50/mo",
      "I am not paying $50/mo",
      "Never paying $50/mo",
      "I don't want to pay $50/mo",
    ];

    for (const quote of quotes) {
      expect(inferBudgetKind(quote), quote).toBe("hypothetical_budget");
    }
  });

  it("marks recurring costs the author pays as actual spending", () => {
    const signal = normalizeBudgetSignal({
      quote: "It costs us $400/month for the current tool.",
    });

    expect(signal).toMatchObject({
      kind: "actual_spend",
      cadence: "monthly",
      annualizedMidpointUsd: 4800,
    });

    const everyMonth = normalizeBudgetSignal({
      quote: "Zapier costs us $200 every month.",
    });
    expect(everyMonth).toMatchObject({
      kind: "actual_spend",
      cadence: "monthly",
      annualizedMidpointUsd: 2400,
    });
  });

  it("trusts a model hint only when the quote wording is unclear", () => {
    const hintedActual = normalizeBudgetSignal({
      quote: "Paying about fifty dollars",
      kind: "actual_spend",
    });
    expect(hintedActual?.kind).toBe("actual_spend");

    const wrongHint = normalizeBudgetSignal({
      quote: "I would pay $50/month for this.",
      kind: "actual_spend",
    });
    expect(wrongHint?.kind).toBe("hypothetical_budget");
  });

  it("splits mixed signals into actual spending and hypothetical budgets", () => {
    const signals = normalizeBudgetSignals([
      { quote: "We pay $300/month for Zapier.", source: "post" },
      { quote: "I would pay $100/month for this.", source: "comment" },
      { quote: "Our budget is $2,000 annually.", source: "post" },
    ]);

    const { actualSpend, hypothetical } = partitionBudgetSignals(signals);

    expect(actualSpend.map((signal) => signal.quote)).toEqual([
      "We pay $300/month for Zapier.",
      "Our budget is $2,000 annually.",
    ]);
    expect(hypothetical.map((signal) => signal.quote)).toEqual([
      "I would pay $100/month for this.",
    ]);
    expect(aggregateBudgetSignals(signals)).toMatchObject({
      actualSpendSignalCount: 2,
      hypotheticalBudgetSignalCount: 1,
      estimatedTamUsdAnnual: 5600,
    });
  });
});
