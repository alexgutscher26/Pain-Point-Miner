import { db } from "@/lib/db";
import { scraper, scraperRun, userPreferences } from "@/lib/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiContext, workspaceScope } from "@/lib/api-auth";
import { runWithIdempotency } from "@/lib/idempotency";
import { normalizeRunStatus } from "@/lib/run-status";
import { executeMiningRun } from "@/lib/mining-runner";
import {
  getMonthlyScanUsage,
  getPlanEntitlements,
  isDepthAllowed,
  calculateMiningCost,
  getPurchasedCreditsBalance,
  resolveByokApiKey,
} from "@/lib/plan-gating";

import { resolvePlanContext } from "@/lib/plan-resolver";
import { DEFAULT_TIME_WINDOW, normalizeTimeWindow } from "@/lib/time-window";
import { validateCustomPatternRegex } from "@/lib/reddit";
import { trackServerFunnelEvent } from "@/lib/funnel";
import { BILLING_AUDIT_EVENTS, recordBillingAuditEvent } from "@/lib/audit-log";
import { logger } from "@/lib/logger";

const KEYWORD_MIN_LENGTH = 2;
const KEYWORD_MAX_LENGTH = 120;
const CUSTOM_PATTERN_MAX_COUNT = 20;
const CUSTOM_PATTERN_MAX_LENGTH = 120;
const MAX_SUBREDDITS_BY_DEPTH = {
  basic: 10,
  deep: 10,
  advanced: 15,
  ultra: 20,
} as const;
const DUPLICATE_SUBMISSION_WINDOW_MS = 30_000;
const IDEMPOTENCY_KEY_HEADER = "idempotency-key";
const DEFAULT_SUBREDDIT_COUNT = 5;
const DEFAULT_LOCALE = "United States";

const LOCALE_SUBREDDIT_MAP: Record<string, string[]> = {
  "united states": [
    "entrepreneur",
    "saas",
    "sales",
    "startups",
    "smallbusiness",
    "marketing",
    "freelance",
  ],
  "united kingdom": [
    "ukbusiness",
    "entrepreneur",
    "smallbusinessuk",
    "startups",
    "marketing",
    "freelanceuk",
  ],
  canada: [
    "canadabusiness",
    "entrepreneur",
    "startups",
    "smallbusiness",
    "marketing",
  ],
  australia: [
    "ausfinance",
    "entrepreneur",
    "startups",
    "smallbusiness",
    "marketing",
  ],
  india: [
    "startups_india",
    "entrepreneur",
    "india",
    "smallbusiness",
    "marketing",
  ],
};

type DashboardLayoutSettings = {
  settings?: {
    scanDefaults?: {
      defaultSubredditCount?: number;
      defaultLocale?: string;
    };
  };
};

const subredditTokenSchema = z
  .string()
  .trim()
  .transform((value) =>
    value
      .replace(/^https?:\/\/(www\.)?reddit\.com\//i, "")
      .replace(/^\/?r\//i, "")
      .replace(/^r\//i, "")
      .replace(/^@+/, "")
      .replace(/[^\w]/g, "")
      .toLowerCase(),
  )
  .pipe(z.string().regex(/^[a-z0-9_]{2,24}$/, "Invalid subreddit name"));

const customPatternItemSchema = z
  .string()
  .trim()
  .min(1, "Pattern cannot be empty")
  .max(
    CUSTOM_PATTERN_MAX_LENGTH,
    `Pattern must be at most ${CUSTOM_PATTERN_MAX_LENGTH} characters`,
  )
  .refine(
    (pattern) => validateCustomPatternRegex(pattern).valid,
    "Invalid regex pattern syntax",
  );

const searchPayloadSchema = z.object({
  keyword: z
    .string()
    .trim()
    .min(
      KEYWORD_MIN_LENGTH,
      `Keyword must be at least ${KEYWORD_MIN_LENGTH} characters`,
    )
    .max(
      KEYWORD_MAX_LENGTH,
      `Keyword must be at most ${KEYWORD_MAX_LENGTH} characters`,
    )
    .transform((value) => value.replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(
          KEYWORD_MIN_LENGTH,
          `Keyword must be at least ${KEYWORD_MIN_LENGTH} characters`,
        )
        .max(
          KEYWORD_MAX_LENGTH,
          `Keyword must be at most ${KEYWORD_MAX_LENGTH} characters`,
        ),
    ),
  subreddits: z
    .string()
    .optional()
    .default("")
    .refine((value) => value.length <= 500, "Subreddits input is too long"),
  customPatterns: z
    .union([z.array(z.string()), z.string()])
    .optional()
    .default([])
    .transform((value) => {
      if (Array.isArray(value)) return value;
      if (!value) return [];
      return value.split(",");
    })
    .transform((patterns) =>
      patterns.map((pattern) => pattern.trim()).filter(Boolean),
    )
    .pipe(
      z
        .array(customPatternItemSchema)
        .max(
          CUSTOM_PATTERN_MAX_COUNT,
          `Too many custom patterns (max ${CUSTOM_PATTERN_MAX_COUNT})`,
        ),
    ),
  miningDepth: z
    .enum(["basic", "deep", "advanced", "ultra"])
    .optional()
    .default("basic"),
  timeWindow: z
    .enum(["24h", "7d", "30d", "90d"])
    .optional()
    .default(DEFAULT_TIME_WINDOW),
  flairs: z
    .union([z.array(z.string()), z.string()])
    .optional()
    .default([])
    .transform((value) => {
      const raw = Array.isArray(value) ? value : value ? value.split(",") : [];
      const seen = new Set<string>();
      const result: string[] = [];
      for (const item of raw) {
        const clean = item.trim();
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        result.push(clean);
      }
      return result;
    })
    .pipe(
      z
        .array(z.string().max(64, "Flair must be at most 64 characters"))
        .max(10, "Too many flair filters (max 10)"),
    ),
  botAccountFilter: z.boolean().optional().default(true),
  includeSavedReplies: z.boolean().optional().default(true),
  skipLinkOnlyPosts: z.boolean().optional().default(true),
});

const idempotencyKeySchema = z
  .string()
  .trim()
  .min(8, "Idempotency key must be at least 8 characters")
  .max(128, "Idempotency key must be at most 128 characters")
  .regex(/^[A-Za-z0-9._-]+$/, "Invalid idempotency key format");

function arraysEqual(a: string[] | null | undefined, b: string[]) {
  const left = a ?? [];
  if (left.length !== b.length) return false;
  return left.every((value, idx) => value === b[idx]);
}

function parseDashboardLayout(input: unknown): DashboardLayoutSettings {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {};
  }
  return input as DashboardLayoutSettings;
}

function resolveFallbackSubreddits(locale: string, count: number) {
  const normalizedLocale = locale.trim().toLowerCase();
  const byLocale =
    LOCALE_SUBREDDIT_MAP[normalizedLocale] ??
    LOCALE_SUBREDDIT_MAP[DEFAULT_LOCALE.toLowerCase()];
  return byLocale.slice(0, Math.max(1, count));
}

/**
 * Handles the POST request for initiating a search operation.
 *
 * This function first validates the API context and checks for an idempotency key. It then parses the JSON payload and validates the request structure.
 * If the payload is valid, it checks for existing scraper jobs to prevent duplicate submissions within a specified time window.
 * If no duplicates are found, it creates a new scraping job and executes the mining run, returning the results or an error response as necessary.
 *
 * @param req - The incoming request object containing the search parameters and headers.
 * @returns A response object containing the result of the search operation or an error response.
 * @throws Error If an internal error occurs during the processing of the request.
 */
export async function POST(req: Request) {
  const authContext = await requireApiContext(req, { allowApiKey: true });
  if (!authContext.ok) {
    return authContext.response;
  }
  const { correlationId, userId, userEmail, workspaceId } = authContext.context;
  const rawIdempotencyKey = req.headers.get(IDEMPOTENCY_KEY_HEADER);
  let idempotencyKey: string | null = null;

  if (rawIdempotencyKey) {
    const parsedIdempotencyKey =
      idempotencyKeySchema.safeParse(rawIdempotencyKey);
    if (!parsedIdempotencyKey.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Invalid idempotency key",
        parsedIdempotencyKey.error.flatten(),
        correlationId,
      );
    }
    idempotencyKey = parsedIdempotencyKey.data;
  }

  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return apiError(
        400,
        "INVALID_JSON",
        "Invalid JSON payload",
        undefined,
        correlationId,
      );
    }

    const parsedPayload = searchPayloadSchema.safeParse(rawBody);

    if (!parsedPayload.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Invalid request payload",
        parsedPayload.error.flatten(),
        correlationId,
      );
    }

    const {
      keyword,
      subreddits,
      customPatterns,
      miningDepth,
      timeWindow,
      flairs,
      botAccountFilter,
      includeSavedReplies,
      skipLinkOnlyPosts,
    } = parsedPayload.data;
    const planContext = await resolvePlanContext({
      userId,
      email: userEmail,
      requestHeaders: req.headers,
    });
    const plan = planContext.plan;
    const entitlements = getPlanEntitlements(plan);

    const userPrefs = await db.query.userPreferences.findFirst({
      where: eq(userPreferences.userId, userId),
      columns: { customApiKey: true },
    });
    // BYOK is a paid-plan feature. Ignore saved keys on the free starter plan.
    const isByok = Boolean(resolveByokApiKey(plan, userPrefs?.customApiKey));

    if (!isByok && !isDepthAllowed(plan, miningDepth)) {
      return apiError(
        403,
        "PLAN_UPGRADE_REQUIRED",
        `Your ${plan} plan does not include ${miningDepth} mining depth. Upgrade to continue.`,
        {
          plan,
          allowedMiningDepths: entitlements.allowedMiningDepths,
        },
        correlationId,
      );
    }

    if (!isByok) {
      const monthlyScansUsed = await getMonthlyScanUsage(userId);
      const purchasedBalance = await getPurchasedCreditsBalance(userId);
      const hasPlanScansRemaining =
        entitlements.monthlyScans === null ||
        monthlyScansUsed < entitlements.monthlyScans;

      if (!hasPlanScansRemaining && purchasedBalance <= 0) {
        return apiError(
          403,
          "PLAN_LIMIT_REACHED",
          plan === "starter"
            ? `You have used your ${entitlements.monthlyScans} free monthly scan credit. Upgrade to Pro or top-up credits to keep mining.`
            : `You have reached your monthly scan credit limit (${entitlements.monthlyScans}) for the ${plan} plan. Top-up credits or upgrade to continue.`,
          {
            plan,
            monthlyScansUsed,
            monthlyScansLimit: entitlements.monthlyScans,
            purchasedBalance,
            canTopUp: true,
          },
          correlationId,
        );
      }
    }

    const rawSubreddits = subreddits
      .split(",")
      .map((sub) => {
        const clean = sub.trim().toLowerCase();
        // Known bad mapping from previous bug
        if (clean === "artificialintelligence") return "artificial";
        return clean;
      })
      .filter(Boolean);

    const depthLimit = MAX_SUBREDDITS_BY_DEPTH[miningDepth];
    const planLimit = entitlements.maxSubredditsPerSearch ?? depthLimit;

    if (rawSubreddits.length > planLimit) {
      return apiError(
        403,
        "PLAN_UPGRADE_REQUIRED",
        `Your ${plan} plan supports up to ${planLimit} subreddits per search. Upgrade to add more.`,
        {
          plan,
          maxSubredditsPerSearch: planLimit,
          requestedSubreddits: rawSubreddits.length,
        },
        correlationId,
      );
    }

    const maxSubredditsForDepth = Math.min(depthLimit, planLimit);
    const normalizedSubreddits = z
      .array(subredditTokenSchema)
      .max(
        maxSubredditsForDepth,
        `Too many subreddits (max ${maxSubredditsForDepth})`,
      )
      .safeParse(rawSubreddits);

    if (!normalizedSubreddits.success) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Invalid subreddits input",
        normalizedSubreddits.error.flatten(),
        correlationId,
      );
    }

    const preferences = await db.query.userPreferences.findFirst({
      where: eq(userPreferences.userId, userId),
      columns: {
        dashboardLayout: true,
      },
    });
    const parsedLayout = parseDashboardLayout(preferences?.dashboardLayout);
    const scanDefaults = parsedLayout.settings?.scanDefaults;
    const preferredSubredditCount = Math.min(
      Math.max(
        scanDefaults?.defaultSubredditCount ?? DEFAULT_SUBREDDIT_COUNT,
        1,
      ),
      maxSubredditsForDepth,
    );
    const preferredLocale =
      scanDefaults?.defaultLocale?.trim() || DEFAULT_LOCALE;

    const targetSubreddits =
      normalizedSubreddits.data.length > 0
        ? normalizedSubreddits.data
        : resolveFallbackSubreddits(preferredLocale, preferredSubredditCount);

    const patterns = customPatterns
      .map((pattern) => pattern.trim())
      .filter(Boolean);

    if (patterns.length > 0 && !entitlements.hasCustomPatterns) {
      return apiError(
        403,
        "PLAN_UPGRADE_REQUIRED",
        `Your ${plan} plan does not include custom intelligence patterns. Upgrade to Pro to unlock this feature.`,
        {
          plan,
          hasCustomPatterns: false,
        },
        correlationId,
      );
    }

    /**
     * Execute a search operation for scraping data.
     *
     * This function creates a Scraping Job record and checks for existing scrapers to avoid duplicates within a specified time window.
     * If a matching scraper is found, it verifies various parameters such as keywords, mining depth, subreddits, and patterns.
     * If no duplicates are found, it inserts a new scraper record and initiates a mining run, returning the results of the operation.
     *
     * @param {string} userId - The ID of the user initiating the search.
     * @param {string} workspaceId - The ID of the workspace associated with the search.
     * @param {string} keyword - The keyword to search for.
     * @param {string[]} targetSubreddits - The list of subreddits to target for scraping.
     * @param {string[]} patterns - The custom patterns to use for scraping.
     * @param {string} miningDepth - The depth of mining to perform (e.g., "deep" or "shallow").
     * @returns {Promise<{ success: true, duplicate: boolean, scraperId: string, runId: string | null, count: number }>} The result of the search operation.
     * @throws {Error} If an error occurs during the execution of the search.
     */
    const executeSearch = async () => {
      // 1. Create a Scraping Job record
      const scraperId = crypto.randomUUID();

      const latestMatchingScraper = await db.query.scraper.findFirst({
        where: and(
          eq(scraper.userId, userId),
          workspaceScope(scraper.workspaceId, workspaceId),
        ),
        orderBy: [desc(scraper.createdAt)],
        with: {
          scraperRuns: {
            orderBy: [desc(scraperRun.startedAt)],
            limit: 1,
          },
        },
      });

      if (latestMatchingScraper) {
        const isWithinDuplicateWindow =
          Date.now() - new Date(latestMatchingScraper.createdAt).getTime() <=
          DUPLICATE_SUBMISSION_WINDOW_MS;
        const isSameKeyword = latestMatchingScraper.keywords?.[0] === keyword;
        const isSameDepth = latestMatchingScraper.miningDepth === miningDepth;
        const isSameSubreddits = arraysEqual(
          latestMatchingScraper.subreddits,
          targetSubreddits,
        );
        const isSamePatterns = arraysEqual(
          latestMatchingScraper.customPatterns,
          patterns,
        );
        const isSameTimeWindow =
          normalizeTimeWindow(latestMatchingScraper.timeWindow) === timeWindow;
        const isSameFilters =
          arraysEqual(latestMatchingScraper.flairFilters, flairs) &&
          latestMatchingScraper.botAccountFilter === botAccountFilter &&
          latestMatchingScraper.includeSavedReplies === includeSavedReplies &&
          latestMatchingScraper.skipLinkOnlyPosts === skipLinkOnlyPosts;

        if (
          isWithinDuplicateWindow &&
          isSameKeyword &&
          isSameDepth &&
          isSameSubreddits &&
          isSamePatterns &&
          isSameTimeWindow &&
          isSameFilters
        ) {
          const latestRun = latestMatchingScraper.scraperRuns?.[0];
          return {
            success: true as const,
            duplicate: true,
            scraperId: latestMatchingScraper.id,
            runId: latestRun?.id ?? null,
            count: latestRun?.newPainPoints ?? 0,
            status: normalizeRunStatus(latestRun?.status),
          };
        }
      }

      // We'll create the scraper and first run metadata
      await db.insert(scraper).values({
        id: scraperId,
        keywords: [keyword],
        subreddits: targetSubreddits,
        customPatterns: patterns,
        miningDepth,
        timeWindow,
        flairFilters: flairs,
        botAccountFilter,
        includeSavedReplies,
        skipLinkOnlyPosts,
        userId,
        workspaceId,
        updatedAt: new Date(),
        cost: calculateMiningCost(miningDepth),
      });

      void executeMiningRun({
        scraperId,
        keyword,
        subreddits: targetSubreddits,
        customPatterns: patterns,
        miningDepth,
        timeWindow,
        userId,
        workspaceId,
        requestId: correlationId,
        flairs,
        botAccountFilter,
        includeSavedReplies,
        skipLinkOnlyPosts,
        maxPostsPerSubreddit:
          miningDepth === "advanced" ? 400 : miningDepth === "deep" ? 250 : 120, // Keep these high for actual results
        processingLimit:
          miningDepth === "advanced" ? 50 : miningDepth === "deep" ? 25 : 6,
      }).catch((error) => {
        logger.error(
          {
            event: "mining.async_run_failed",
            scraperId,
            requestId: correlationId,
            error: error instanceof Error ? error.message : String(error),
          },
          "Async mining run failed",
        );
      });

      return {
        success: true as const,
        duplicate: false,
        scraperId,
        runId: null,
        count: 0,
        status: "running" as const,
      };
    };

    const result = idempotencyKey
      ? await runWithIdempotency(
          `${userId}:${workspaceId ?? "personal"}:${idempotencyKey}`,
          executeSearch,
        )
      : { result: await executeSearch(), replayed: false };

    if (!result.result.duplicate && !result.replayed) {
      await recordBillingAuditEvent({
        event: BILLING_AUDIT_EVENTS.SCAN_STARTED,
        userId,
        actorId: userId,
        actorType:
          authContext.context.authType === "api_key" ? "api_key" : "user",
        workspaceId,
        requestId: correlationId,
        source:
          authContext.context.authType === "api_key" ? "api_key" : "session",
        resourceType: "scraper",
        resourceId: result.result.scraperId,
        credits: isByok ? 0 : calculateMiningCost(miningDepth),
        metadata: {
          keyword,
          miningDepth,
          timeWindow,
          subreddits: targetSubreddits.length,
          ...(flairs.length > 0 ? { flairs } : {}),
          botAccountFilter,
          includeSavedReplies,
          skipLinkOnlyPosts,
          plan,
          isByok,
        },
      });
      trackServerFunnelEvent(
        "scan_started",
        {
          userId,
          scraperId: result.result.scraperId,
          miningDepth,
          subreddits: targetSubreddits.length,
          plan,
          timeWindow,
        },
        { path: "/api/search", source: "api" },
      );
    }

    const response = apiJson(result.result, 200, correlationId);
    response.headers.set(
      "x-idempotency-replayed",
      result.replayed ? "true" : "false",
    );
    return response;
  } catch (error) {
    logger.error(
      {
        event: "search.api_error",
        requestId: correlationId,
        error: error instanceof Error ? error.message : String(error),
      },
      "Search API Error",
    );
    return apiError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Internal Server Error",
      undefined,
      correlationId,
    );
  }
}
