import type {
  ReportExportInput,
  ReportExportPainPoint,
} from "@/lib/report-export";
import { resolveBudgetSignalKind } from "./budget-signals";

export const NOTION_API_VERSION = "2022-06-28";
const NOTION_API_BASE = "https://api.notion.com/v1";
const MAX_RICH_TEXT_LENGTH = 2000;
const MAX_BLOCKS = 500;
const BLOCKS_PER_REQUEST = 100;

type NotionRichText = {
  type: "text";
  text: { content: string; link?: { url: string } | null };
};

export type NotionBlock = {
  object: "block";
  type: string;
  [key: string]: unknown;
};

export class NotionExportError extends Error {
  status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = "NotionExportError";
    this.status = status;
  }
}

function richText(content: string): NotionRichText[] {
  const text = content.trim();
  if (!text) return [];
  return [
    {
      type: "text",
      text: { content: text.slice(0, MAX_RICH_TEXT_LENGTH) },
    },
  ];
}

function textBlock(type: string, content: string): NotionBlock | null {
  const rich = richText(content);
  if (rich.length === 0) return null;
  return {
    object: "block",
    type,
    [type]: { rich_text: rich },
  };
}

function headingBlock(
  level: "heading_1" | "heading_2" | "heading_3",
  content: string,
): NotionBlock | null {
  return textBlock(level, content);
}

function paragraphBlock(content: string): NotionBlock | null {
  return textBlock("paragraph", content);
}

function bulletBlock(content: string): NotionBlock | null {
  return textBlock("bulleted_list_item", content);
}

function quoteBlock(content: string): NotionBlock | null {
  return textBlock("quote", content);
}

function splitLongText(text: string): string[] {
  const normalized = text.trim();
  if (!normalized) return [];
  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  for (const paragraph of paragraphs) {
    if (paragraph.length <= MAX_RICH_TEXT_LENGTH) {
      chunks.push(paragraph);
      continue;
    }
    for (let i = 0; i < paragraph.length; i += MAX_RICH_TEXT_LENGTH) {
      chunks.push(paragraph.slice(i, i + MAX_RICH_TEXT_LENGTH));
    }
  }
  return chunks;
}

function metadataLine(point: ReportExportPainPoint): string {
  const parts: string[] = [];
  if (typeof point.validationScore === "number") {
    parts.push(`Validation score: ${point.validationScore}/100`);
  }
  if (typeof point.mentions === "number") {
    parts.push(`Mentions: ${point.mentions}`);
  }
  if (point.urgency !== null && point.urgency !== undefined) {
    parts.push(`Urgency: ${point.urgency}`);
  }
  if (typeof point.intensity === "number") {
    parts.push(`Intensity: ${point.intensity}/10`);
  }
  if (typeof point.monetization === "number") {
    parts.push(`Monetization: ${point.monetization}/10`);
  }
  if (typeof point.maturity === "number") {
    parts.push(`Market maturity: ${point.maturity}/10`);
  }
  if (point.sentiment) parts.push(`Sentiment: ${point.sentiment}`);
  if (point.difficulty) parts.push(`Difficulty: ${point.difficulty}`);
  return parts.join(" · ");
}

function formatBudgetSignal(
  signal: NonNullable<ReportExportPainPoint["budgetSignals"]>[number],
): string {
  const amount =
    typeof signal.amountMinUsd === "number" &&
    typeof signal.amountMaxUsd === "number"
      ? signal.amountMinUsd === signal.amountMaxUsd
        ? `$${signal.amountMinUsd}`
        : `$${signal.amountMinUsd}-$${signal.amountMaxUsd}`
      : null;
  const parts = [signal.quote];
  if (amount) parts.push(amount);
  if (signal.cadence && signal.cadence !== "unknown") {
    parts.push(signal.cadence);
  }
  if (typeof signal.annualizedMidpointUsd === "number") {
    parts.push(`~$${Math.round(signal.annualizedMidpointUsd)}/year`);
  }
  if (signal.source) parts.push(`source: ${signal.source}`);
  parts.push(
    resolveBudgetSignalKind(signal) === "actual_spend"
      ? "actual spending"
      : "hypothetical budget",
  );
  return parts.filter(Boolean).join(" — ");
}

export function buildNotionPageTitle(input: ReportExportInput): string {
  const title = input.title.trim() || "Pain Point Miner Report";
  return title.slice(0, MAX_RICH_TEXT_LENGTH);
}

export function buildNotionReportBlocks(
  input: ReportExportInput,
): NotionBlock[] {
  const blocks: NotionBlock[] = [];

  const metadata = [
    `Report ID: ${input.reportId}`,
    input.category ? `Category: ${input.category}` : null,
    input.miningDepth ? `Mining depth: ${input.miningDepth}` : null,
    input.timeWindowLabel ? `Time window: ${input.timeWindowLabel}` : null,
    input.date ? `Report date: ${input.date}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const intro = paragraphBlock(metadata);
  if (intro) blocks.push(intro);

  const count = paragraphBlock(
    `Pain points: ${input.painPoints.length}. Exported from PainPoint Miner.`,
  );
  if (count) blocks.push(count);

  if (input.painPoints.length === 0) {
    const empty = paragraphBlock("No pain points were found in this report.");
    if (empty) blocks.push(empty);
    return blocks.slice(0, MAX_BLOCKS);
  }

  input.painPoints.forEach((point, index) => {
    const heading = headingBlock("heading_2", `${index + 1}. ${point.title}`);
    if (heading) blocks.push(heading);

    const meta = paragraphBlock(metadataLine(point));
    if (meta) blocks.push(meta);

    for (const chunk of splitLongText(point.description ?? "")) {
      const paragraph = paragraphBlock(chunk);
      if (paragraph) blocks.push(paragraph);
    }

    if (point.subreddits && point.subreddits.length > 0) {
      const subreddits = paragraphBlock(
        `Subreddits: ${point.subreddits.map((sub) => `r/${sub}`).join(", ")}`,
      );
      if (subreddits) blocks.push(subreddits);
    }

    if (point.hasWillingnessToPay || point.budgetSignalSummary) {
      const signalParts: string[] = [];
      if (point.hasWillingnessToPay) {
        signalParts.push("Willingness to pay detected");
      }
      if (point.budgetSignalSummary) {
        signalParts.push(point.budgetSignalSummary);
      }
      const signal = paragraphBlock(
        `Budget signal: ${signalParts.join(" · ")}`,
      );
      if (signal) blocks.push(signal);
    }

    if (point.budgetSignals && point.budgetSignals.length > 0) {
      const budgetHeading = headingBlock("heading_3", "Budget signals");
      if (budgetHeading) blocks.push(budgetHeading);
      for (const budgetSignal of point.budgetSignals) {
        const item = bulletBlock(formatBudgetSignal(budgetSignal));
        if (item) blocks.push(item);
      }
    }

    if (point.communityVoices && point.communityVoices.length > 0) {
      const voicesHeading = headingBlock("heading_3", "Community voices");
      if (voicesHeading) blocks.push(voicesHeading);
      for (const voice of point.communityVoices) {
        for (const chunk of splitLongText(voice)) {
          const item = quoteBlock(chunk);
          if (item) blocks.push(item);
        }
      }
    }

    const competitors = (point.cluster?.competitorIntel ?? []).filter((item) =>
      Boolean(item?.name),
    );
    if (competitors.length > 0) {
      const competitorsHeading = headingBlock("heading_3", "Competitors");
      if (competitorsHeading) blocks.push(competitorsHeading);
      for (const competitor of competitors) {
        const label =
          typeof competitor.mentionCount === "number"
            ? `${competitor.name} (${competitor.mentionCount} mentions)`
            : String(competitor.name);
        const item = bulletBlock(label);
        if (item) blocks.push(item);
      }
    }

    if (point.postUrl && /^https?:\/\//i.test(point.postUrl)) {
      const url = point.postUrl;
      blocks.push({
        object: "block",
        type: "paragraph",
        paragraph: {
          rich_text: [
            {
              type: "text",
              text: { content: "Source thread: " },
            },
            {
              type: "text",
              text: { content: url, link: { url } },
            },
          ],
        },
      });
    }
  });

  return blocks.slice(0, MAX_BLOCKS);
}

/**
 * Accepts a 32-character Notion page ID, a hyphenated UUID, or a Notion page URL.
 * Returns the canonical hyphenated page ID, or null when invalid.
 */
export function normalizeNotionPageId(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;

  let compact: string | null = null;
  const hyphensRemoved = input.replace(/-/g, "");
  if (/^[0-9a-f]{32}$/i.test(hyphensRemoved)) {
    compact = hyphensRemoved;
  } else {
    const matches = input.match(/[0-9a-f]{32}/gi);
    if (matches && matches.length > 0) {
      compact = matches[matches.length - 1];
    }
  }

  if (!compact) return null;
  const lower = compact.toLowerCase();
  return [
    lower.slice(0, 8),
    lower.slice(8, 12),
    lower.slice(12, 16),
    lower.slice(16, 20),
    lower.slice(20, 32),
  ].join("-");
}

function extractNotionErrorMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object") {
    const record = payload as { message?: unknown; code?: unknown };
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message.trim();
    }
  }
  return `Notion API returned HTTP ${status}`;
}

async function notionRequest(
  path: string,
  token: string,
  init: { method: "POST" | "PATCH"; body: unknown },
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${NOTION_API_BASE}${path}`, {
      method: init.method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_API_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(init.body),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Network request failed";
    throw new NotionExportError(`Could not reach Notion: ${message}`);
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = extractNotionErrorMessage(payload, response.status);
    throw new NotionExportError(message, response.status);
  }

  return payload;
}

export async function createNotionReportPage(input: {
  token: string;
  parentPageId: string;
  report: ReportExportInput;
}): Promise<{ id: string; url: string; blockCount: number }> {
  const token = input.token.trim();
  if (!token) {
    throw new NotionExportError("Notion integration token is missing.", 400);
  }
  const parentPageId = normalizeNotionPageId(input.parentPageId);
  if (!parentPageId) {
    throw new NotionExportError(
      "Notion parent page ID is invalid. Use the 32-character page ID from the Notion page URL.",
      400,
    );
  }

  const blocks = buildNotionReportBlocks(input.report);
  const firstBatch = blocks.slice(0, BLOCKS_PER_REQUEST);

  const created = (await notionRequest("/pages", token, {
    method: "POST",
    body: {
      parent: { page_id: parentPageId },
      properties: {
        title: {
          title: richText(buildNotionPageTitle(input.report)),
        },
      },
      children: firstBatch,
    },
  })) as { id?: unknown; url?: unknown } | null;

  const pageId = typeof created?.id === "string" ? created.id : "";
  if (!pageId) {
    throw new NotionExportError("Notion did not return the new page ID.");
  }

  for (
    let offset = BLOCKS_PER_REQUEST;
    offset < blocks.length;
    offset += BLOCKS_PER_REQUEST
  ) {
    await notionRequest(`/blocks/${pageId}/children`, token, {
      method: "PATCH",
      body: { children: blocks.slice(offset, offset + BLOCKS_PER_REQUEST) },
    });
  }

  const url =
    typeof created?.url === "string" && created.url
      ? created.url
      : `https://www.notion.so/${pageId.replace(/-/g, "")}`;

  return { id: pageId, url, blockCount: blocks.length };
}
