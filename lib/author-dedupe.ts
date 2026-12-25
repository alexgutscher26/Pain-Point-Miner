export type ComplaintSourceRow = {
  id?: string | null;
  author?: string | null;
  redditPostId?: string | null;
  postUrl?: string | null;
  budget?: unknown;
};

const NON_IDENTIFYING_AUTHORS = new Set([
  "unknown",
  "anonymous",
  "deleted",
  "removed",
  "n/a",
  "none",
  "[deleted]",
  "[removed]",
  "[anonymized]",
]);

/**
 * Returns a stable lowercase key for a Reddit author. Deleted, removed,
 * anonymized, and unknown authors return null so they are never merged.
 */
export function normalizeAuthorKey(
  author: string | null | undefined,
): string | null {
  if (typeof author !== "string") return null;
  const key = author.trim().toLowerCase().replace(/^u\//, "");
  if (!key || NON_IDENTIFYING_AUTHORS.has(key)) return null;
  return key;
}

/**
 * One complaint source per author. When the author is not identifying (for
 * example anonymized output), fall back to the post and then the row id so
 * unrelated complaints are not collapsed into one source.
 */
export function complaintAuthorKey(row: ComplaintSourceRow): string {
  const authorKey = normalizeAuthorKey(row.author);
  if (authorKey) return `author:${authorKey}`;

  const postId =
    typeof row.redditPostId === "string"
      ? row.redditPostId.trim().toLowerCase()
      : "";
  if (postId) return `post:${postId}`;

  const postUrl =
    typeof row.postUrl === "string"
      ? row.postUrl.trim().toLowerCase().replace(/\/+$/, "")
      : "";
  if (postUrl) return `post:${postUrl}`;

  return `row:${row.id ?? "unknown"}`;
}

/** Keeps only the first complaint from each author (or unnamed source). */
export function dedupeComplaintsByAuthor<T extends ComplaintSourceRow>(
  rows: T[],
): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const row of rows) {
    const key = complaintAuthorKey(row);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(row);
  }
  return unique;
}

/** Counts unique complaint authors instead of repeated posts. */
export function countDistinctComplaintAuthors(
  rows: ComplaintSourceRow[],
): number {
  return dedupeComplaintsByAuthor(rows).length;
}
