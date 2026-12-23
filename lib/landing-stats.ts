import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { PREMINED_NICHES } from "@/lib/premined-niches";

export type LandingStats = {
  /** Total non-deleted pain points in the database. */
  painPoints: number;
  /** Distinct subreddits covered by scrapers or mined pain points. */
  subreddits: number;
  /** Niches in the pre-mined niche library. */
  niches: number;
};

const FALLBACK: LandingStats = {
  painPoints: 0,
  subreddits: 0,
  niches: PREMINED_NICHES.length,
};

/** Real counts for the landing and pricing pages. Never returns made-up numbers. */
export async function getLandingStats(): Promise<LandingStats> {
  try {
    const rows = (await db.execute(sql`
      select
        (
          select count(*)
          from pain_point
          where "deletedAt" is null
        )::int as "painPoints",
        (
          select count(distinct s)
          from (
            select unnest(subreddits) as s
            from scraper
            where "deletedAt" is null
            union
            select subreddit as s
            from pain_point
            where subreddit is not null and "deletedAt" is null
          ) u
        )::int as "subreddits"
    `)) as unknown as Array<{ painPoints: number; subreddits: number }>;

    const row = rows[0];
    if (!row) return FALLBACK;

    return {
      painPoints: Number(row.painPoints) || 0,
      subreddits: Number(row.subreddits) || 0,
      niches: PREMINED_NICHES.length,
    };
  } catch (error) {
    console.error("Error fetching landing stats:", error);
    return FALLBACK;
  }
}
