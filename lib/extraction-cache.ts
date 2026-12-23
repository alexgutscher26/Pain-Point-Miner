import type { PainPointData } from "@/lib/ai";
import { logger } from "@/lib/logger";

let ensureExtractionCacheTablePromise: Promise<void> | null = null;

async function ensureExtractionCacheTable() {
  if (!ensureExtractionCacheTablePromise) {
    ensureExtractionCacheTablePromise = (async () => {
      const { client } = await import("@/lib/db");
      await client`
        CREATE TABLE IF NOT EXISTS "extraction_cache" (
          "post_id" text NOT NULL,
          "prompt_version" text NOT NULL,
          "results" jsonb NOT NULL,
          "created_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
          "updated_at" timestamp(3) NOT NULL,
          PRIMARY KEY ("post_id", "prompt_version")
        );
      `;
    })().catch((error) => {
      ensureExtractionCacheTablePromise = null;
      throw error;
    });
  }

  await ensureExtractionCacheTablePromise;
}

export function buildExtractionCacheKey(
  postId: string,
  promptVersion: string,
): string {
  return `${postId}:${promptVersion}`;
}

/**
 * Look up a cached extraction for (postId, promptVersion).
 * Fails open: any DB error returns null so extraction continues normally.
 */
export async function getCachedExtraction(
  postId: string | null | undefined,
  promptVersion: string,
): Promise<PainPointData[] | null> {
  const normalizedPostId = postId?.trim();
  if (!normalizedPostId) return null;

  try {
    await ensureExtractionCacheTable();
    const { client } = await import("@/lib/db");
    const rows = await client<{ results: PainPointData[] }[]>`
      SELECT "results" FROM "extraction_cache"
      WHERE "post_id" = ${normalizedPostId}
        AND "prompt_version" = ${promptVersion}
      LIMIT 1;
    `;
    const cached = rows[0]?.results;
    if (!Array.isArray(cached)) return null;
    return cached;
  } catch (error) {
    logger.debug(
      {
        event: "extraction.cache_lookup_failed",
        postId: normalizedPostId,
        promptVersion,
        error: error instanceof Error ? error.message : String(error),
      },
      "Extraction cache lookup failed; continuing without cache",
    );
    return null;
  }
}

/**
 * Store an extraction result for (postId, promptVersion).
 * Fails open: any DB error is logged and swallowed.
 */
export async function setCachedExtraction(
  postId: string | null | undefined,
  promptVersion: string,
  results: PainPointData[],
): Promise<void> {
  const normalizedPostId = postId?.trim();
  if (!normalizedPostId || !Array.isArray(results) || results.length === 0) {
    return;
  }

  try {
    await ensureExtractionCacheTable();
    const { client } = await import("@/lib/db");
    const serialized = JSON.stringify(results);
    await client`
      INSERT INTO "extraction_cache" ("post_id", "prompt_version", "results", "created_at", "updated_at")
      VALUES (${normalizedPostId}, ${promptVersion}, ${serialized}::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT ("post_id", "prompt_version")
      DO UPDATE SET
        "results" = EXCLUDED."results",
        "updated_at" = CURRENT_TIMESTAMP;
    `;
  } catch (error) {
    logger.warn(
      {
        event: "extraction.cache_write_failed",
        postId: normalizedPostId,
        promptVersion,
        error: error instanceof Error ? error.message : String(error),
      },
      "Failed to write extraction cache entry",
    );
  }
}

/** Test helper: reset the lazy table-creation promise. */
export function resetExtractionCacheState() {
  ensureExtractionCacheTablePromise = null;
}
