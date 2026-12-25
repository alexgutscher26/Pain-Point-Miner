import { resolveBudgetSignalKind } from "./budget-signals";

export interface ReportExportBudgetSignal {
  quote: string;
  amountMinUsd?: number | null;
  amountMaxUsd?: number | null;
  cadence?: string | null;
  annualizedMidpointUsd?: number | null;
  source?: string | null;
  kind?: string | null;
}

export interface ReportExportPainPoint {
  id?: string | null;
  title: string;
  validationScore?: number | null;
  urgency?: string | number | null;
  intensity?: number | null;
  monetization?: number | null;
  maturity?: number | null;
  mentions?: number | null;
  description?: string | null;
  subreddits?: string[] | null;
  sentiment?: string | null;
  communityVoices?: string[] | null;
  budgetSignals?: ReportExportBudgetSignal[] | null;
  hasWillingnessToPay?: boolean | null;
  budgetSignalSummary?: string | null;
  difficulty?: string | null;
  postUrl?: string | null;
  cluster?: {
    competitorIntel?: Array<{
      name?: string | null;
      mentionCount?: number | null;
    }> | null;
  } | null;
}

export interface ReportExportInput {
  reportId: string;
  title: string;
  date?: string | null;
  category?: string | null;
  miningDepth?: string | null;
  timeWindowLabel?: string | null;
  painPoints: ReportExportPainPoint[];
}

function cleanCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "string" ? value : String(value);
  // Reduce CSV formula injection risk when the export is opened in Excel/Sheets.
  if (/^[=+@\t\r]/.test(text)) return `'${text}`;
  return text;
}

function escapeCsvCell(value: unknown): string {
  const text = cleanCell(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function formatBudgetSignal(signal: ReportExportBudgetSignal): string {
  const parts = [signal.quote];
  if (
    typeof signal.amountMinUsd === "number" &&
    typeof signal.amountMaxUsd === "number"
  ) {
    parts.push(`$${signal.amountMinUsd}-$${signal.amountMaxUsd}`);
  }
  if (signal.cadence && signal.cadence !== "unknown") {
    parts.push(signal.cadence);
  }
  if (typeof signal.annualizedMidpointUsd === "number") {
    parts.push(`~$${Math.round(signal.annualizedMidpointUsd)}/year`);
  }
  if (signal.source) {
    parts.push(`source: ${signal.source}`);
  }
  parts.push(
    resolveBudgetSignalKind(signal) === "actual_spend"
      ? "actual spending"
      : "hypothetical budget",
  );
  return parts.filter(Boolean).join(" ");
}

function competitorMentions(point: ReportExportPainPoint): string {
  const intel = point.cluster?.competitorIntel ?? [];
  return intel
    .filter((item) => Boolean(item?.name))
    .map((item) =>
      typeof item.mentionCount === "number"
        ? `${item.name} (${item.mentionCount} mentions)`
        : String(item.name),
    )
    .join("; ");
}

const CSV_COLUMNS = [
  "Report ID",
  "Report Title",
  "Report Date",
  "Category",
  "Idea",
  "Validation Score (0-100)",
  "Urgency",
  "Intensity",
  "Monetization",
  "Maturity",
  "Mentions",
  "Sentiment",
  "Difficulty",
  "Subreddits",
  "Willingness To Pay",
  "Budget Signal Summary",
  "Budget Signals",
  "Competitor Mentions",
  "Community Voices",
  "Direct Thread URL",
  "Description",
] as const;

export function buildReportCsv(input: ReportExportInput): string {
  const lines = [CSV_COLUMNS.map(escapeCsvCell).join(",")];

  for (const point of input.painPoints) {
    const budgetSignals = (point.budgetSignals ?? [])
      .map(formatBudgetSignal)
      .join(" | ");
    const row = [
      input.reportId,
      input.title,
      input.date ?? "",
      input.category ?? "",
      point.title,
      point.validationScore ?? "",
      point.urgency ?? "",
      point.intensity ?? "",
      point.monetization ?? "",
      point.maturity ?? "",
      point.mentions ?? "",
      point.sentiment ?? "",
      point.difficulty ?? "",
      (point.subreddits ?? []).join(" "),
      point.hasWillingnessToPay === true
        ? "Yes"
        : point.hasWillingnessToPay === false
          ? "No"
          : "",
      point.budgetSignalSummary ?? "",
      budgetSignals,
      competitorMentions(point),
      (point.communityVoices ?? []).join(" | "),
      point.postUrl ?? "",
      point.description ?? "",
    ];
    lines.push(row.map(escapeCsvCell).join(","));
  }

  // UTF-8 BOM helps spreadsheet apps detect the encoding.
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

export function buildReportJson(input: ReportExportInput): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      report: {
        reportId: input.reportId,
        title: input.title,
        date: input.date ?? null,
        category: input.category ?? null,
        miningDepth: input.miningDepth ?? null,
        timeWindowLabel: input.timeWindowLabel ?? null,
      },
      painPoints: input.painPoints,
    },
    null,
    2,
  );
}

export function buildReportExportFilename(
  input: ReportExportInput,
  format: "csv" | "json",
  date: Date = new Date(),
): string {
  const slug =
    input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "report";
  const dayStamp = date.toISOString().slice(0, 10);
  return `threddiq-${slug}-${dayStamp}.${format}`;
}
