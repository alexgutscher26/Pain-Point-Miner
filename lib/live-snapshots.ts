import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { getLandingStats } from "@/lib/landing-stats";
import { PREMINED_NICHES } from "@/lib/premined-niches";
import type { BudgetSignal } from "@/lib/budget-signals";

export type SnapshotKind = "top" | "budget" | "discussed";

export interface LiveSnapshotPoint {
  kind: SnapshotKind;
  id: string;
  title: string;
  excerpt: string;
  subreddit: string | null;
  score: number;
  urgency: number | null;
  commentCount: number;
  createdAt: string;
  postUrl: string | null;
  budgetQuote: string | null;
  budgetSource: string | null;
}

export interface LiveSnapshotData {
  stats: {
    painPoints: number;
    subreddits: number;
    niches: number;
    withBudget: number;
    comments: number;
    firstMined: string | null;
    lastMined: string | null;
  };
  snapshots: LiveSnapshotPoint[];
}

type RawRow = {
  id: string;
  title: string;
  body: string;
  subreddit: string | null;
  score: number;
  urgency: number | null;
  commentCount: number;
  createdAt: string;
  postUrl: string | null;
  budget: BudgetSignal[] | null;
};

const EMPTY: LiveSnapshotData = {
  stats: {
    painPoints: 0,
    subreddits: 0,
    niches: PREMINED_NICHES.length,
    withBudget: 0,
    comments: 0,
    firstMined: null,
    lastMined: null,
  },
  snapshots: [],
};

function cleanText(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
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

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function toNullableNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function toSnapshot(kind: SnapshotKind, row: RawRow): LiveSnapshotPoint | null {
  const title = cleanText(row.title);
  const body = cleanText(row.body);
  if (!title) return null;

  const budget =
    Array.isArray(row.budget) && row.budget.length > 0 ? row.budget[0] : null;
  const budgetQuote = budget ? cleanText(budget.quote) : "";

  return {
    kind,
    id: String(row.id),
    title,
    excerpt: truncate(body, 260),
    subreddit: row.subreddit
      ? cleanText(row.subreddit).replace(/^r\//i, "")
      : null,
    score: toNumber(row.score),
    urgency: toNullableNumber(row.urgency),
    commentCount: toNumber(row.commentCount),
    createdAt: String(row.createdAt).slice(0, 10),
    postUrl: safeRedditUrl(row.postUrl),
    budgetQuote: budgetQuote || null,
    budgetSource:
      budget?.source === "comment" ? "comment" : budget ? "post" : null,
  };
}

async function fetchPointRows(
  whereClause: ReturnType<typeof sql>,
  orderByClause: ReturnType<typeof sql>,
  limit = 8,
): Promise<RawRow[]> {
  const rows = await db.execute(sql`
    select
      id,
      title,
      body,
      subreddit,
      score,
      urgency,
      "commentCount" as "commentCount",
      "createdAt"::date::text as "createdAt",
      "postUrl" as "postUrl",
      budget
    from pain_point
    where "deletedAt" is null ${whereClause}
    order by ${orderByClause}
    limit ${limit}
  `);
  return rows as unknown as RawRow[];
}

/**
 * Real counts and anonymized example rows from the live pain_point table.
 * Landing counts come from getLandingStats(); the extra totals here use one
 * aggregate query. No customer names, quotes, or outcomes are invented.
 */
export async function getLiveSnapshotData(): Promise<LiveSnapshotData> {
  try {
    const [landing, statRows] = await Promise.all([
      getLandingStats(),
      db.execute(sql`
        select
          count(*) filter (
            where budget is not null
              and jsonb_typeof(budget) = 'array'
              and jsonb_array_length(budget) > 0
          )::int as "withBudget",
          coalesce(sum("commentCount"), 0)::int as "comments",
          min("createdAt")::date::text as "firstMined",
          max("createdAt")::date::text as "lastMined"
        from pain_point
        where "deletedAt" is null
      `),
    ]);

    const statRow =
      (
        statRows as unknown as Array<{
          withBudget: number;
          comments: number;
          firstMined: string | null;
          lastMined: string | null;
        }>
      )[0] ?? null;

    const stats = {
      painPoints: landing.painPoints,
      subreddits: landing.subreddits,
      niches: landing.niches || PREMINED_NICHES.length,
      withBudget: toNumber(statRow?.withBudget),
      comments: toNumber(statRow?.comments),
      firstMined: statRow?.firstMined ?? null,
      lastMined: statRow?.lastMined ?? null,
    };

    const topRows = await fetchPointRows(
      sql``,
      sql`score desc, urgency desc nulls last, "commentCount" desc, "createdAt" desc`,
      1,
    );
    const top = topRows[0] ? toSnapshot("top", topRows[0]) : null;
    const chosenIds = new Set<string>(top ? [top.id] : []);

    const budgetRows = await fetchPointRows(
      sql`and budget is not null and jsonb_typeof(budget) = 'array' and jsonb_array_length(budget) > 0`,
      sql`"createdAt" desc, "monetizationScore" desc nulls last, score desc, "commentCount" asc`,
      10,
    );
    let budget: LiveSnapshotPoint | null = null;
    let fallbackBudget: LiveSnapshotPoint | null = null;
    for (const row of budgetRows) {
      if (chosenIds.has(String(row.id))) continue;
      const snapshot = toSnapshot("budget", row);
      if (!snapshot?.budgetQuote) continue;
      if (!fallbackBudget) fallbackBudget = snapshot;
      // Prefer a specific quote over the generic placeholder-like line when available.
      if (
        snapshot.budgetQuote.toLowerCase() === "i'd pay $50/month for this."
      ) {
        continue;
      }
      budget = snapshot;
      chosenIds.add(snapshot.id);
      break;
    }
    if (!budget && fallbackBudget) {
      budget = fallbackBudget;
      chosenIds.add(budget.id);
    }

    const discussedRows = await fetchPointRows(
      sql`and "commentCount" > 0`,
      sql`"commentCount" desc, score desc, "createdAt" desc`,
      10,
    );
    let discussed: LiveSnapshotPoint | null = null;
    for (const row of discussedRows) {
      if (chosenIds.has(String(row.id))) continue;
      const snapshot = toSnapshot("discussed", row);
      if (snapshot) {
        discussed = snapshot;
        chosenIds.add(snapshot.id);
        break;
      }
    }

    return {
      stats,
      snapshots: [top, budget, discussed].filter(
        (point): point is LiveSnapshotPoint => point !== null,
      ),
    };
  } catch (error) {
    console.error("Error loading live data snapshots:", error);
    return EMPTY;
  }
}
