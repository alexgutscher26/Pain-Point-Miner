import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import type { BudgetSignal } from "@/lib/budget-signals";

export const FREE_TOOL_SLUGS = [
  "pain-point-miner",
  "opportunity-scoreboard",
  "sentiment-context-map",
  "reddit-lead-generator",
] as const;

export type FreeToolSlug = (typeof FREE_TOOL_SLUGS)[number];

export interface FreeToolMetric {
  label: string;
  value: string;
}

export interface FreeToolPoint {
  id: string;
  title: string;
  excerpt: string;
  subreddit: string | null;
  score: number;
  urgency: number | null;
  commentCount: number;
  sentiment: string | null;
  postUrl: string | null;
  budgetQuote: string | null;
  budgetSource: string | null;
}

export interface FreeToolSentimentBreakdown {
  label: string;
  count: number;
  percent: number;
}

export interface FreeToolResult {
  tool: FreeToolSlug;
  queryLabel: string;
  summary: string;
  metrics: FreeToolMetric[];
  points: FreeToolPoint[];
  breakdown?: FreeToolSentimentBreakdown[];
  isEmpty: boolean;
}

export class FreeToolInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FreeToolInputError";
  }
}

type RawPointRow = {
  id: string;
  title: string;
  body: string;
  subreddit: string | null;
  score: number;
  urgency: number | null;
  commentCount: number;
  sentiment: string | null;
  postUrl: string | null;
  budget: BudgetSignal[] | null;
  totalRows?: number;
  avgScore?: number | null;
  avgUrgency?: number | null;
  totalComments?: number | null;
  budgetCount?: number | null;
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "for",
  "to",
  "of",
  "in",
  "on",
  "with",
  "how",
  "do",
  "i",
  "need",
  "looking",
  "is",
  "are",
  "my",
  "we",
  "you",
  "me",
  "at",
  "from",
  "about",
  "it",
  "this",
  "that",
]);

const POINT_COLUMNS = sql`
  id,
  title,
  body,
  subreddit,
  score,
  urgency,
  "commentCount" as "commentCount",
  sentiment,
  "postUrl" as "postUrl",
  budget
`;

const WINDOW_STATS = sql`
  count(*) over()::int as "totalRows",
  round(avg(score) over()::numeric, 1)::float as "avgScore",
  round(avg(urgency) over()::numeric, 1)::float as "avgUrgency",
  coalesce(sum("commentCount") over(), 0)::int as "totalComments",
  count(*) filter (
    where budget is not null
      and jsonb_typeof(budget) = 'array'
      and jsonb_array_length(budget) > 0
  ) over()::int as "budgetCount"
`;

function cleanText(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

function toNumber(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function safeRedditUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (
      url.hostname !== "reddit.com" &&
      !url.hostname.endsWith(".reddit.com")
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function pluralize(count: number, singular: string): string {
  return `${count.toLocaleString("en-US")} ${singular}${count === 1 ? "" : "s"}`;
}

function formatAverage(value: unknown): string {
  const number = toNullableNumber(value);
  return number === null ? "—" : `${number.toFixed(1)} / 10`;
}

function toPoint(row: RawPointRow): FreeToolPoint {
  const budget =
    Array.isArray(row.budget) && row.budget.length > 0 ? row.budget[0] : null;
  const quote = budget?.quote ? cleanText(budget.quote) : "";

  return {
    id: String(row.id),
    title: cleanText(row.title),
    excerpt: truncate(cleanText(row.body), 220),
    subreddit: row.subreddit
      ? cleanText(row.subreddit).replace(/^r\//i, "")
      : null,
    score: toNumber(row.score),
    urgency: toNullableNumber(row.urgency),
    commentCount: toNumber(row.commentCount),
    sentiment: row.sentiment ? cleanText(row.sentiment).toLowerCase() : null,
    postUrl: safeRedditUrl(row.postUrl),
    budgetQuote: quote || null,
    budgetSource:
      budget?.source === "comment" ? "comment" : budget ? "post" : null,
  };
}

function emptyResult(
  tool: FreeToolSlug,
  queryLabel: string,
  summary: string,
): FreeToolResult {
  return {
    tool,
    queryLabel,
    summary,
    metrics: [],
    points: [],
    isEmpty: true,
  };
}

export function normalizeSubredditInput(input: string): string {
  const raw = cleanText(input);
  if (!raw) {
    throw new FreeToolInputError("Enter a subreddit such as r/SaaS.");
  }

  const urlMatch = raw.match(
    /^(?:https?:\/\/)?(?:www\.|old\.)?reddit\.com\/r\/([a-z0-9_]{2,24})\/?/i,
  );
  const cleaned = urlMatch
    ? urlMatch[1].toLowerCase()
    : raw
        .replace(/^\/?r\//i, "")
        .replace(/^@/, "")
        .toLowerCase();

  if (!/^[a-z0-9_]{2,24}$/.test(cleaned)) {
    throw new FreeToolInputError(
      "Enter a subreddit name such as r/SaaS or r/startups.",
    );
  }
  return cleaned;
}

export function normalizeKeywordInput(input: string): {
  query: string;
  tokens: string[];
} {
  const query = cleanText(input);
  if (query.length < 2 || query.length > 80) {
    throw new FreeToolInputError(
      "Enter a keyword or phrase between 2 and 80 characters.",
    );
  }

  const words = (query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(
    (token) => token.length >= 2 && !STOP_WORDS.has(token),
  );
  const tokens = Array.from(new Set(words)).slice(0, 6);

  if (tokens.length === 0) {
    throw new FreeToolInputError(
      "Enter a keyword with at least 2 letters or numbers.",
    );
  }

  return { query, tokens };
}

export function parseRedditThreadUrl(input: string): { postId: string } {
  const raw = cleanText(input);
  if (!raw) {
    throw new FreeToolInputError("Paste a Reddit thread URL.");
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new FreeToolInputError(
      "Paste a full Reddit thread URL such as https://www.reddit.com/r/SaaS/comments/...",
    );
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new FreeToolInputError("Enter a Reddit thread URL.");
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host === "redd.it") {
    const shortMatch = url.pathname.match(/^\/([a-z0-9]+)/i);
    if (shortMatch) return { postId: shortMatch[1].toLowerCase() };
  }

  if (host !== "reddit.com" && !host.endsWith(".reddit.com")) {
    throw new FreeToolInputError("Enter a Reddit thread URL from reddit.com.");
  }

  const match = url.pathname.match(/\/comments\/([a-z0-9]+)(?:\/|$)/i);
  if (!match) {
    throw new FreeToolInputError(
      "That Reddit URL does not point to a thread. Paste a link that includes /comments/.",
    );
  }

  return { postId: match[1].toLowerCase() };
}

async function fetchRows(
  query: ReturnType<typeof sql>,
): Promise<RawPointRow[]> {
  const rows = await db.execute(query);
  return rows as unknown as RawPointRow[];
}

export function buildKeywordPattern(token: string): string {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return `\\m${escaped}\\M`;
}

function buildKeywordMatch(tokens: string[]) {
  const clauses = tokens.map((token) => {
    const pattern = buildKeywordPattern(token);
    return sql`(lower(title) ~ ${pattern} or lower(body) ~ ${pattern})`;
  });
  return sql.join(clauses, sql` and `);
}

async function searchByKeyword(input: string, limit: number) {
  const { query, tokens } = normalizeKeywordInput(input);
  const rows = await fetchRows(sql`
    select ${POINT_COLUMNS}, ${WINDOW_STATS}
    from pain_point
    where "deletedAt" is null and ${buildKeywordMatch(tokens)}
    order by score desc, urgency desc nulls last, "commentCount" desc, "createdAt" desc
    limit ${limit}
  `);
  return { query, rows };
}

async function runPainPointMiner(input: string): Promise<FreeToolResult> {
  const subreddit = normalizeSubredditInput(input);
  const rows = await fetchRows(sql`
    select ${POINT_COLUMNS}, ${WINDOW_STATS}
    from pain_point
    where "deletedAt" is null
      and lower(coalesce(subreddit, '')) in (${subreddit}, ${`r/${subreddit}`})
    order by score desc, urgency desc nulls last, "commentCount" desc, "createdAt" desc
    limit 3
  `);

  const label = `r/${subreddit}`;
  if (rows.length === 0) {
    return emptyResult(
      "pain-point-miner",
      label,
      `No stored pain points for r/${subreddit} yet. Run a free starter scan to mine this community.`,
    );
  }

  const first = rows[0];
  const total = toNumber(first.totalRows);
  return {
    tool: "pain-point-miner",
    queryLabel: label,
    summary: `${pluralize(total, "stored pain point")} found for r/${subreddit} in the current index.`,
    metrics: [
      { label: "Pain points found", value: total.toLocaleString("en-US") },
      { label: "Avg pain score", value: formatAverage(first.avgScore) },
      { label: "Avg urgency", value: formatAverage(first.avgUrgency) },
      {
        label: "Comment count sum",
        value: toNumber(first.totalComments).toLocaleString("en-US"),
      },
    ],
    points: rows.map(toPoint),
    isEmpty: false,
  };
}

async function runOpportunityScoreboard(
  input: string,
): Promise<FreeToolResult> {
  const { query, rows } = await searchByKeyword(input, 3);
  if (rows.length === 0) {
    return emptyResult(
      "opportunity-scoreboard",
      `“${query}”`,
      `No stored pain points match “${query}” yet. Try one broad keyword, or run a free starter scan for fresh data.`,
    );
  }

  const first = rows[0];
  const total = toNumber(first.totalRows);
  const comments = toNumber(first.totalComments);
  return {
    tool: "opportunity-scoreboard",
    queryLabel: `“${query}”`,
    summary: `${pluralize(total, "stored pain point")} ${total === 1 ? "matches" : "match"} “${query}”. Averages use only stored rows; comment counts on matched rows sum to ${comments.toLocaleString("en-US")}.`,
    metrics: [
      { label: "Matching rows", value: total.toLocaleString("en-US") },
      { label: "Avg pain score", value: formatAverage(first.avgScore) },
      { label: "Avg urgency", value: formatAverage(first.avgUrgency) },
      {
        label: "Rows with budget signal",
        value: toNumber(first.budgetCount).toLocaleString("en-US"),
      },
    ],
    points: rows.map(toPoint),
    isEmpty: false,
  };
}

async function runSentimentContextMap(input: string): Promise<FreeToolResult> {
  const { postId } = parseRedditThreadUrl(input);
  const rows = await fetchRows(sql`
    select ${POINT_COLUMNS}
    from pain_point
    where "deletedAt" is null
      and (
        lower("postUrl") like ${`%/comments/${postId}/%`}
        or lower("postUrl") like ${`%/comments/${postId}`}
      )
    order by score desc, urgency desc nulls last, "commentCount" desc
  `);

  if (rows.length === 0) {
    return emptyResult(
      "sentiment-context-map",
      "Thread not indexed",
      "This Reddit thread is not in the stored index yet. Run a free starter scan to check it, or paste another indexed thread URL.",
    );
  }

  const sentimentCounts = new Map<string, number>();
  for (const row of rows) {
    const label = row.sentiment
      ? cleanText(row.sentiment).toLowerCase()
      : "unknown";
    sentimentCounts.set(label, (sentimentCounts.get(label) ?? 0) + 1);
  }

  const total = rows.length;
  const breakdown = Array.from(sentimentCounts.entries())
    .map(([label, count]) => ({
      label,
      count,
      percent: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const avgScore =
    rows.reduce((sum, row) => sum + toNumber(row.score), 0) / total;
  const urgencyValues = rows
    .map((row) => toNullableNumber(row.urgency))
    .filter((value): value is number => value !== null);
  const avgUrgency =
    urgencyValues.length > 0
      ? urgencyValues.reduce((sum, value) => sum + value, 0) /
        urgencyValues.length
      : null;
  const comments = rows.reduce(
    (max, row) => Math.max(max, toNumber(row.commentCount)),
    0,
  );
  const topSentiment = breakdown[0];

  return {
    tool: "sentiment-context-map",
    queryLabel: "Indexed Reddit thread",
    summary: `${pluralize(total, "stored pain point")} found for this thread. Sentiment labels and scores come from the stored records; the stored thread comment count is ${comments.toLocaleString("en-US")}.`,
    metrics: [
      { label: "Stored pain points", value: total.toLocaleString("en-US") },
      {
        label: "Top sentiment",
        value: `${topSentiment.label.charAt(0).toUpperCase()}${topSentiment.label.slice(1)} (${topSentiment.count})`,
      },
      { label: "Avg pain score", value: formatAverage(avgScore) },
      { label: "Avg urgency", value: formatAverage(avgUrgency) },
    ],
    breakdown,
    points: rows.slice(0, 3).map(toPoint),
    isEmpty: false,
  };
}

async function runLeadGenerator(input: string): Promise<FreeToolResult> {
  const { query, rows } = await searchByKeyword(input, 5);
  if (rows.length === 0) {
    return emptyResult(
      "reddit-lead-generator",
      `“${query}”`,
      `No stored pain points match “${query}” yet. Try one broad keyword, or run a free starter scan for fresh data.`,
    );
  }

  const first = rows[0];
  const total = toNumber(first.totalRows);
  const comments = toNumber(first.totalComments);
  const budgetCount = toNumber(first.budgetCount);
  const budgetSentence =
    budgetCount > 0
      ? `${pluralize(budgetCount, "matching row")} include${budgetCount === 1 ? "s" : ""} a budget quote.`
      : "No budget quotes found in these matches.";
  return {
    tool: "reddit-lead-generator",
    queryLabel: `“${query}”`,
    summary: `${pluralize(total, "stored pain point")} ${total === 1 ? "matches" : "match"} “${query}”. ${budgetSentence} Usernames are not shown; open a source thread to read the public post.`,
    metrics: [
      { label: "Matching rows", value: total.toLocaleString("en-US") },
      {
        label: "Rows with budget quote",
        value: budgetCount.toLocaleString("en-US"),
      },
      { label: "Comment count sum", value: comments.toLocaleString("en-US") },
      { label: "Avg pain score", value: formatAverage(first.avgScore) },
    ],
    points: rows.map(toPoint),
    isEmpty: false,
  };
}

export async function runFreeTool(
  tool: FreeToolSlug,
  input: string,
): Promise<FreeToolResult> {
  switch (tool) {
    case "pain-point-miner":
      return runPainPointMiner(input);
    case "opportunity-scoreboard":
      return runOpportunityScoreboard(input);
    case "sentiment-context-map":
      return runSentimentContextMap(input);
    case "reddit-lead-generator":
      return runLeadGenerator(input);
    default: {
      const exhaustive: never = tool;
      throw new FreeToolInputError(`Unknown free tool: ${String(exhaustive)}`);
    }
  }
}
