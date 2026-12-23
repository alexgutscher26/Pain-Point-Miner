import { normalizeRunStatus, type RunStatus } from "@/lib/run-status";

export type EmptyScanCreditInput = {
  status: string | null | undefined;
  newPainPoints: number | null | undefined;
  cost: number | null | undefined;
};

export type ScanDiagnostics = {
  keyword: string;
  subreddits: string[];
  status: RunStatus;
  postsFetched: number;
  postsMatched: number;
  postsSkipped: number;
  commentsFetched: number;
  creditRefunded: boolean;
};

export type EmptyScanRecoveryStat = {
  label: string;
  value: string;
  hint: string;
};

export type EmptyScanRecoveryStep = {
  title: string;
  description: string;
  cta: string;
  href: string;
};

export type EmptyScanRecovery = {
  headline: string;
  summary: string;
  creditNote: string | null;
  stats: EmptyScanRecoveryStat[];
  steps: EmptyScanRecoveryStep[];
};

export type CommunityEvidenceItem = {
  id: string;
  body: string;
  subreddit: string | null;
  score: number;
  url: string | null;
};

export type CommunityEvidenceRow = {
  id: string;
  body: string;
  subreddit?: string | null;
  score?: number | null;
  permalink?: string | null;
};

export type EmptyScanRecoveryInput = {
  keyword: string;
  subreddits: string[];
  status?: RunStatus | string | null;
  reportId?: string | null;
  timeWindowLabel?: string | null;
  postsFetched: number;
  postsMatched: number;
  postsSkipped: number;
  commentsFetched: number;
  creditRefunded: boolean;
};

function formatCount(value: number) {
  return Math.max(0, Math.round(value)).toLocaleString("en-US");
}

/**
 * Empty and failed scans do not consume scan credits. Return the credit cost
 * that should be stored on a completed run.
 */
export function getCompletedScanCreditCost(
  estimatedCredits: number,
  newPainPoints: number,
): number {
  if (!Number.isFinite(estimatedCredits) || estimatedCredits < 0) return 0;
  return newPainPoints > 0 ? estimatedCredits : 0;
}

/**
 * True when a finished scan found no pain points and its stored cost is zero.
 * Older runs that were charged before empty-scan refunds return false.
 */
export function isScanCreditRefunded(input: EmptyScanCreditInput): boolean {
  const status = normalizeRunStatus(input.status);
  const isFinished =
    status === "completed" || status === "failed" || status === "canceled";
  return (
    isFinished &&
    (input.newPainPoints ?? 0) <= 0 &&
    Number(input.cost ?? 0) <= 0
  );
}

/**
 * Cleans top-voted comments from a scan so they can be shown as real evidence
 * even when the AI did not score a pain point.
 */
export function normalizeCommunityEvidence(
  rows: CommunityEvidenceRow[],
  limit = 5,
): CommunityEvidenceItem[] {
  const seen = new Set<string>();
  const result: CommunityEvidenceItem[] = [];

  for (const row of rows) {
    const body = (row.body ?? "").replace(/\s+/g, " ").trim();
    if (!body) continue;
    const key = body.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const permalink = row.permalink?.trim() || "";
    const url = permalink
      ? permalink.startsWith("http")
        ? permalink
        : `https://www.reddit.com${permalink.startsWith("/") ? "" : "/"}${permalink}`
      : null;

    result.push({
      id: row.id,
      body: body.length > 320 ? `${body.slice(0, 317).trimEnd()}...` : body,
      subreddit: row.subreddit?.trim() || null,
      score: Math.max(0, Number(row.score ?? 0) || 0),
      url,
    });
    if (result.length >= limit) break;
  }

  return result;
}

/**
 * Builds the summary shown when a scan finishes with zero pain points.
 * It explains what was checked and gives the user clear next actions.
 */
export function buildEmptyScanRecovery(
  input: EmptyScanRecoveryInput,
): EmptyScanRecovery {
  const status = input.status ? normalizeRunStatus(input.status) : "completed";
  const isFinished =
    status === "completed" || status === "failed" || status === "canceled";
  const keywordLabel = input.keyword.trim() || "this keyword";
  const windowLabel =
    input.timeWindowLabel?.trim() || "the selected time window";
  const postsFetched = Math.max(0, input.postsFetched);
  const postsMatched = Math.max(0, input.postsMatched);
  const postsSkipped = Math.max(0, input.postsSkipped);
  const commentsFetched = Math.max(0, input.commentsFetched);
  const communityCount = input.subreddits.length;

  let headline = "No strong pain points this time";
  let summary: string;
  if (!isFinished) {
    headline = "Scan still running";
    summary =
      "This scan has not finished yet. Open live analysis to watch it finish, or check back here when it is done.";
  } else if (status !== "completed") {
    headline = "This scan did not finish";
    summary =
      "The scan stopped before it could finish, so it returned no pain points. Start a new scan to try again.";
  } else if (postsFetched === 0) {
    summary = `Reddit returned no posts for "${keywordLabel}" in ${windowLabel}. The keyword may be too narrow, or the communities may be quiet.`;
  } else if (postsMatched === 0) {
    summary = `We scanned ${formatCount(postsFetched)} posts in ${windowLabel}, but none matched "${keywordLabel}". The keyword or filters may be too narrow.`;
  } else {
    summary = `We scanned ${formatCount(postsFetched)} posts and read ${formatCount(commentsFetched)} comments across ${formatCount(communityCount)} communities. No pain point reached the signal threshold for "${keywordLabel}".`;
  }

  const communityHint =
    input.subreddits.length > 0
      ? `${input.subreddits
          .slice(0, 2)
          .map((sub) => `r/${sub.replace(/^r\//i, "")}`)
          .join(", ")}${
          input.subreddits.length > 2
            ? ` +${input.subreddits.length - 2} more`
            : ""
        }`
      : "No communities checked";

  const stats: EmptyScanRecoveryStat[] = [
    {
      label: "Posts scanned",
      value: formatCount(postsFetched),
      hint:
        postsSkipped > 0
          ? `${formatCount(postsSkipped)} skipped as noise`
          : `Posts from ${windowLabel}`,
    },
    {
      label: "Matching posts",
      value: formatCount(postsMatched),
      hint: "Passed keyword and quality filters",
    },
    {
      label: "Comments read",
      value: formatCount(commentsFetched),
      hint: "Top comments from matching threads",
    },
    {
      label: "Communities",
      value: formatCount(communityCount),
      hint: communityHint,
    },
  ];

  const trimmedKeyword = input.keyword.trim();
  const keywordQuery = trimmedKeyword
    ? `?keyword=${encodeURIComponent(trimmedKeyword)}`
    : "";

  const retryStep: EmptyScanRecoveryStep = {
    title: "Run a wider scan",
    description: `Keep "${keywordLabel}" and widen the time window, add communities, or try a deeper scan.`,
    cta: "Open scan setup",
    href: `/dashboard/search${keywordQuery}`,
  };
  const sampleStep: EmptyScanRecoveryStep = {
    title: "See what a strong scan looks like",
    description:
      "Open the sample report to compare real pain points, budget signals, and a build spec.",
    cta: "View sample report",
    href: "/sample-report",
  };
  const nicheStep: EmptyScanRecoveryStep = {
    title: "Start from a validated niche",
    description:
      "Browse ready-made niche reports with pain points and build plans you can use now.",
    cta: "Browse niches",
    href: "/niches",
  };

  const liveStep: EmptyScanRecoveryStep | null =
    !isFinished && input.reportId
      ? {
          title: "Watch the live scan",
          description:
            "Open live analysis to see progress and results as they arrive.",
          cta: "Open live analysis",
          href: `/dashboard/analysis?id=${encodeURIComponent(input.reportId)}`,
        }
      : null;

  const steps = liveStep
    ? [liveStep, sampleStep, nicheStep]
    : [retryStep, sampleStep, nicheStep];

  const showCreditNote = input.creditRefunded && isFinished;

  return {
    headline,
    summary,
    creditNote: showCreditNote
      ? "This scan does not count against your monthly allowance."
      : null,
    stats,
    steps,
  };
}
