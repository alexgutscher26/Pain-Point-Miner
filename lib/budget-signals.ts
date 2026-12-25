import { complaintAuthorKey, type ComplaintSourceRow } from "@/lib/author-dedupe";

export type BudgetCadence = "one_time" | "monthly" | "annual" | "unknown";

export type BudgetSignalSource = "post" | "comment";

/**
 * Actual spending is money the author or commenter already pays, or a budget
 * they have committed. Hypothetical budgets are amounts they say they would
 * pay. Only actual spending counts toward the annual spend estimate.
 */
export type BudgetKind = "actual_spend" | "hypothetical_budget";

export type BudgetSignal = {
  quote: string;
  amountMinUsd: number | null;
  amountMaxUsd: number | null;
  cadence: BudgetCadence;
  annualizedMidpointUsd: number | null;
  source: BudgetSignalSource;
  kind: BudgetKind;
};

type RawBudgetSignal = {
  quote?: unknown;
  amountMinUsd?: unknown;
  amountMaxUsd?: unknown;
  cadence?: unknown;
  annualizedMidpointUsd?: unknown;
  source?: unknown;
  kind?: unknown;
};

const HYPOTHETICAL_BUDGET_PATTERNS: RegExp[] = [
  // "I would pay", "we can pay", "people should pay", "they could spend"
  /\b(?:i|we|you|they|he|she|someone|anyone|one|people|customers|users)\s*(?:'d|’d|'ld|would|could|might|may|will|'ll|’ll|can|should)\s+(?:\w+\s+){0,2}(?:pay|paying|spend|spending|budget|shell\s+out|fork\s+out|drop)\b/i,
  // "would pay", "can pay", "should pay", "looking to pay", "planning to spend"
  /\b(?:would|could|might|may|will|can|should|hope\s+to|hoping\s+to|looking\s+to|planning\s+to|plan\s+to|expect(?:ing)?\s+to|willing\s+to)\s+(?:gladly|happily|easily|probably|likely|definitely|totally|be\s+)?(?:pay|paying|spend|spending)\b/i,
  /\b(?:willing|happy|glad|prepared|ready)\s+to\s+pay\b/i,
  // Negations: "not paying", "never spend", "won't pay", "don't pay"
  /\b(?:would\s+not|wouldn'?t|won'?t|not|never|refuse\s+to|cannot|can'?t)\s+(?:\w+\s+){0,2}(?:pay|paying|spend|spending)\b/i,
  /\b(?:don'?t|doesn'?t|didn'?t)\s+(?:\w+\s+){0,2}(?:pay|paying|spend|spending)\b/i,
  /\b(?:take\s+my\s+money|shut\s+up\s+and\s+take)\b/i,
  /\bworth\s+(?:about\s+|around\s+|roughly\s+)?\$\s*\d/i,
];

const ACTUAL_SPEND_PATTERNS: RegExp[] = [
  /\b(?:i|we|our\s+team|my\s+team|our\s+company|my\s+company|the\s+company|company|currently|already|still)\b[^.!?\n]{0,60}\b(?:pay|pays|paying|paid|spend|spends|spending|spent)\b/i,
  /\b(?:pay|pays|paying|paid|spend|spends|spending|spent|billed|charged|charging)\b[^.!?\n]{0,20}(?:\$\s*\d|\d[\d,.]*\s*(?:usd|dollars|k\b|\/mo|a\s+month|per\s+month|every\s+month|each\s+month|a\s+year|per\s+year))/i,
  /\b(?:costs?|costing)\s+(?:us|me|our\s+team|my\s+team)\b[^.!?\n]{0,25}(?:\$\s*\d|\d[\d,.]*\s*(?:usd|dollars|k\b|\/mo|a\s+month|per\s+month|every\s+month|each\s+month))/i,
  /\b(?:budget|budgeted|allocated|approved\s+spend)\b[^.!?\n]{0,30}(?:\$\s*\d|\d[\d,.]*\s*(?:k\b|usd|dollars))/i,
  /(?:\$\s*\d|\d[\d,.]*\s*(?:k\b|usd|dollars))[^.!?\n]{0,20}\b(?:budget|budgeted|allocated)\b/i,
  /\b(?:current|existing|monthly|annual|yearly)\s+(?:spend|spending|cost|costs|bill|bills|subscription|subscriptions)\b/i,
  /\b(?:subscription|subscriptions|bill|bills|invoice|invoices)\b[^.!?\n]{0,25}(?:\$\s*\d|\d[\d,.]*\s*(?:k\b|usd|dollars|\/mo|a\s+month))/i,
];

/**
 * Classifies a budget quote as actual spending or a hypothetical budget.
 * Clear wording in the quote wins over the model's hint. Unknown wording
 * defaults to hypothetical so it never inflates the spend estimate.
 */
export function inferBudgetKind(quote: string, hintedKind?: unknown): BudgetKind {
  if (HYPOTHETICAL_BUDGET_PATTERNS.some((pattern) => pattern.test(quote))) {
    return "hypothetical_budget";
  }
  if (ACTUAL_SPEND_PATTERNS.some((pattern) => pattern.test(quote))) {
    return "actual_spend";
  }
  if (hintedKind === "actual_spend" || hintedKind === "hypothetical_budget") {
    return hintedKind;
  }
  return "hypothetical_budget";
}

export function resolveBudgetSignalKind(signal: {
  quote?: string | null;
  kind?: unknown;
}): BudgetKind {
  if (typeof signal.quote === "string" && signal.quote.trim().length > 0) {
    return inferBudgetKind(signal.quote, signal.kind);
  }
  return signal.kind === "actual_spend" ? "actual_spend" : "hypothetical_budget";
}

/** Splits signals into actual spending and hypothetical budgets. */
export function partitionBudgetSignals<
  T extends { quote: string; kind?: unknown },
>(signals: T[] | null | undefined): {
  actualSpend: T[];
  hypothetical: T[];
} {
  const actualSpend: T[] = [];
  const hypothetical: T[] = [];
  for (const signal of signals ?? []) {
    if (resolveBudgetSignalKind(signal) === "actual_spend") {
      actualSpend.push(signal);
    } else {
      hypothetical.push(signal);
    }
  }
  return { actualSpend, hypothetical };
}

/**
 * Picks the signal to use for pricing or a summary. Actual spending wins over
 * hypothetical budgets.
 */
export function pickPrimaryBudgetSignal<
  T extends { quote: string; kind?: unknown },
>(signals: T[] | null | undefined): T | null {
  const { actualSpend, hypothetical } = partitionBudgetSignals(signals);
  return actualSpend[0] ?? hypothetical[0] ?? null;
}

/** Formats a parsed amount range with its cadence, or null when unparsed. */
export function formatBudgetSignalAmount(signal: {
  amountMinUsd?: number | null;
  amountMaxUsd?: number | null;
  cadence?: string | null;
}): string | null {
  const min =
    typeof signal.amountMinUsd === "number" && Number.isFinite(signal.amountMinUsd)
      ? signal.amountMinUsd
      : null;
  const max =
    typeof signal.amountMaxUsd === "number" && Number.isFinite(signal.amountMaxUsd)
      ? signal.amountMaxUsd
      : null;
  if (min === null && max === null) return null;

  const suffix =
    signal.cadence === "monthly"
      ? "/mo"
      : signal.cadence === "annual"
        ? "/yr"
        : signal.cadence === "one_time"
          ? " (one-time)"
          : "";

  if (min !== null && max !== null) {
    return min === max ? `$${min}${suffix}` : `$${min}-$${max}${suffix}`;
  }
  if (min !== null) return `$${min}${suffix}`;
  return `up to $${max}${suffix}`;
}

function toNullableNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function normalizeMoneyToken(token: string) {
  const normalized = token.replace(/[$,\s]/g, "").toLowerCase();
  const match = normalized.match(/^(\d+(?:\.\d+)?)(k)?$/i);
  if (!match) {
    return null;
  }

  const base = Number(match[1]);
  if (!Number.isFinite(base)) {
    return null;
  }

  return match[2] ? Math.round(base * 1_000) : Math.round(base);
}

function inferCadence(
  quote: string,
  hintedCadence?: BudgetCadence,
): BudgetCadence {
  if (
    hintedCadence === "one_time" ||
    hintedCadence === "monthly" ||
    hintedCadence === "annual"
  ) {
    return hintedCadence;
  }

  const normalized = quote.toLowerCase();
  if (
    /\b(per month|a month|each month|every month|monthly|mrr)\b|\/month\b|\bmo\b/.test(
      normalized,
    )
  ) {
    return "monthly";
  }

  if (
    /\b(per year|a year|each year|every year|annually|annual|yearly|arr)\b|\/year\b|\byr\b/.test(
      normalized,
    )
  ) {
    return "annual";
  }

  if (/\b(one[- ]time|once|upfront|setup fee)\b/.test(normalized)) {
    return "one_time";
  }

  return "unknown";
}

function parseAmountsFromQuote(quote: string) {
  const rangeMatch = quote.match(
    /\$?\s*(\d+(?:,\d{3})*(?:\.\d+)?(?:k)?)\s*(?:-|to|and)\s*\$?\s*(\d+(?:,\d{3})*(?:\.\d+)?(?:k)?)/i,
  );
  if (rangeMatch) {
    const first = normalizeMoneyToken(rangeMatch[1]);
    const second = normalizeMoneyToken(rangeMatch[2]);
    if (first !== null && second !== null) {
      return {
        amountMinUsd: Math.min(first, second),
        amountMaxUsd: Math.max(first, second),
      };
    }
  }

  const amountMatches = Array.from(
    quote.matchAll(/\$\s*(\d+(?:,\d{3})*(?:\.\d+)?(?:k)?)/gi),
  )
    .map((match) => normalizeMoneyToken(match[1]))
    .filter((value): value is number => value !== null);

  if (amountMatches.length === 0) {
    return {
      amountMinUsd: null,
      amountMaxUsd: null,
    };
  }

  const sorted = amountMatches.sort((left, right) => left - right);
  return {
    amountMinUsd: sorted[0] ?? null,
    amountMaxUsd: sorted[sorted.length - 1] ?? null,
  };
}

function midpoint(min: number | null, max: number | null) {
  if (min === null && max === null) {
    return null;
  }

  if (min !== null && max !== null) {
    return Math.round((min + max) / 2);
  }

  return min ?? max;
}

export function computeAnnualizedMidpointUsd(
  amountMinUsd: number | null,
  amountMaxUsd: number | null,
  cadence: BudgetCadence,
) {
  const base = midpoint(amountMinUsd, amountMaxUsd);
  if (base === null) {
    return null;
  }

  if (cadence === "monthly") {
    return base * 12;
  }

  if (cadence === "annual" || cadence === "one_time") {
    return base;
  }

  return null;
}

export function normalizeBudgetSignal(
  rawSignal: RawBudgetSignal,
  fallbackSource: BudgetSignalSource = "post",
): BudgetSignal | null {
  const quote =
    typeof rawSignal.quote === "string" ? rawSignal.quote.trim() : "";
  if (!quote) {
    return null;
  }

  const parsedAmounts = parseAmountsFromQuote(quote);
  const amountMinUsd =
    toNullableNumber(rawSignal.amountMinUsd) ?? parsedAmounts.amountMinUsd;
  const amountMaxUsd =
    toNullableNumber(rawSignal.amountMaxUsd) ?? parsedAmounts.amountMaxUsd;

  const cadence = inferCadence(
    quote,
    rawSignal.cadence === "one_time" ||
      rawSignal.cadence === "monthly" ||
      rawSignal.cadence === "annual" ||
      rawSignal.cadence === "unknown"
      ? rawSignal.cadence
      : undefined,
  );

  const annualizedMidpointUsd =
    toNullableNumber(rawSignal.annualizedMidpointUsd) ??
    computeAnnualizedMidpointUsd(amountMinUsd, amountMaxUsd, cadence);

  return {
    quote,
    amountMinUsd,
    amountMaxUsd,
    cadence,
    annualizedMidpointUsd,
    source: rawSignal.source === "comment" ? "comment" : fallbackSource,
    kind: inferBudgetKind(quote, rawSignal.kind),
  };
}

export function normalizeBudgetSignals(value: unknown): BudgetSignal[] {
  if (typeof value === "string") {
    const signal = normalizeBudgetSignal({
      quote: value,
      cadence: "unknown",
      source: "post",
    });
    return signal ? [signal] : [];
  }

  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) =>
      entry && typeof entry === "object"
        ? normalizeBudgetSignal(entry as RawBudgetSignal)
        : null,
    )
    .filter((entry): entry is BudgetSignal => entry !== null);
}

export function hasWillingnessToPaySignals(signals: BudgetSignal[]) {
  return signals.length > 0;
}

export function summarizeBudgetSignal(signal: BudgetSignal) {
  const amount =
    signal.amountMinUsd !== null && signal.amountMaxUsd !== null
      ? signal.amountMinUsd === signal.amountMaxUsd
        ? `$${signal.amountMinUsd.toLocaleString("en-US")}`
        : `$${signal.amountMinUsd.toLocaleString("en-US")}-$${signal.amountMaxUsd.toLocaleString("en-US")}`
      : signal.annualizedMidpointUsd !== null
        ? `$${signal.annualizedMidpointUsd.toLocaleString("en-US")}`
        : "Unparsed budget";

  const cadenceLabel =
    signal.cadence === "monthly"
      ? "/month"
      : signal.cadence === "annual"
        ? "/year"
        : signal.cadence === "one_time"
          ? " one-time"
          : "";

  return `${amount}${cadenceLabel}`;
}

function normalizeQuoteKey(quote: string): string {
  return quote.toLowerCase().replace(/\s+/g, " ").trim();
}

function budgetSignalWeight(signal: BudgetSignal): number {
  if (typeof signal.annualizedMidpointUsd === "number") {
    return signal.annualizedMidpointUsd;
  }
  if (typeof signal.amountMaxUsd === "number") {
    return signal.amountMaxUsd;
  }
  if (typeof signal.amountMinUsd === "number") {
    return signal.amountMinUsd;
  }
  return -1;
}

function pickHighestWeighted(signals: BudgetSignal[]): BudgetSignal | null {
  let best: BudgetSignal | null = null;
  for (const signal of signals) {
    if (!best || budgetSignalWeight(signal) > budgetSignalWeight(best)) {
      best = signal;
    }
  }
  return best;
}

/**
 * Collects budget evidence once per complaint author. Identical quotes are
 * merged, and each author keeps at most one actual-spend signal (highest
 * annualized value) and one hypothetical signal. This stops one person's
 * repeated or reworded complaints from multiplying TAM or signal counts.
 */
export function collectBudgetSignalsByAuthor(
  rows: ComplaintSourceRow[],
): BudgetSignal[] {
  const quotesBySource = new Map<string, Map<string, BudgetSignal>>();

  for (const row of rows) {
    const sourceKey = complaintAuthorKey(row);
    const quoteMap =
      quotesBySource.get(sourceKey) ?? new Map<string, BudgetSignal>();
    for (const signal of normalizeBudgetSignals(row.budget)) {
      const quoteKey = normalizeQuoteKey(signal.quote);
      const existing = quoteMap.get(quoteKey);
      if (!existing) {
        quoteMap.set(quoteKey, signal);
      } else if (
        existing.kind === "actual_spend" &&
        signal.kind === "hypothetical_budget"
      ) {
        // Conflicting hints on the same ambiguous quote: stay conservative.
        quoteMap.set(quoteKey, signal);
      }
    }
    quotesBySource.set(sourceKey, quoteMap);
  }

  const signals: BudgetSignal[] = [];
  for (const quoteMap of quotesBySource.values()) {
    const unique = Array.from(quoteMap.values());
    const bestActual = pickHighestWeighted(
      unique.filter((signal) => signal.kind === "actual_spend"),
    );
    const bestHypothetical = pickHighestWeighted(
      unique.filter((signal) => signal.kind === "hypothetical_budget"),
    );
    if (bestActual) signals.push(bestActual);
    if (bestHypothetical) signals.push(bestHypothetical);
  }

  return signals;
}

/**
 * Sums annualized values from actual spending only. Hypothetical budgets are
 * counted separately and never inflate the spend estimate.
 */
export function aggregateBudgetSignals(signals: BudgetSignal[]) {
  const { actualSpend, hypothetical } = partitionBudgetSignals(signals);
  const annualizedValues = actualSpend
    .map((signal) => signal.annualizedMidpointUsd)
    .filter((value): value is number => typeof value === "number");

  return {
    budgetSignalCount: signals.length,
    actualSpendSignalCount: actualSpend.length,
    hypotheticalBudgetSignalCount: hypothetical.length,
    estimatedTamUsdAnnual:
      annualizedValues.length > 0
        ? annualizedValues.reduce((sum, value) => sum + value, 0)
        : null,
  };
}
