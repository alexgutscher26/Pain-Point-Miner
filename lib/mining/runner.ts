import pMap from "p-map";
import { eq, sql, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  keywordStat,
  painPoint,
  scraper,
  scraperRun,
  scraperPost,
  savedReply,
  user,
  userPreferences,
} from "@/lib/db/schema";
import { num } from "@/lib/env";
import {
  fetchComments,
  fetchSubredditPostsMultiSort,
  rankRedditPosts,
  resolveProblemPatterns,
  validateSubredditsBulk,
  checkSubredditsHealth,
  getMinPostsPerDay,
  type RedditPost,
} from "@/lib/reddit";
import {
  extractTopVotedReplies,
  shouldCollectSavedReplies,
} from "@/lib/reddit/saved-replies";
import { MINING_PRESETS, type MiningDepth } from "@/lib/mining-presets";
import {
  getRedditTimeRangeForWindow,
  type TimeWindow,
} from "@/lib/time-window";
import {
  getErrorMessage,
  dedupePosts,
  calculatePostQualityScore,
  filterPostsByTimeAndQuality,
} from "./discovery";
import { processPostBatch } from "./extraction";
import { createChildLogger } from "@/lib/logger";
import { resolveByokApiKey } from "@/lib/plan-gating";
import { resolveBackgroundPlan } from "@/lib/plan-resolver";
import { getCompletedScanCreditCost } from "@/lib/empty-scan-recovery";
import { deliverUserOutboundWebhook } from "@/lib/outbound-webhooks";
import { trackServerFunnelEvent } from "@/lib/funnel";
import { withSpan } from "@/lib/telemetry";
import { runWithRequestContext } from "@/lib/request-context";

export type ExecuteMiningRunInput = {
  scraperId: string;
  keyword: string;
  subreddits: string[];
  customPatterns: string[];
  miningDepth: MiningDepth;
  timeWindow: TimeWindow;
  userId: string;
  workspaceId: string | null;
  maxSubreddits?: number;
  maxPostsPerSubreddit?: number;
  processingLimit?: number;
  requestId?: string;
  /** Only scrape posts whose flair matches one of these values. */
  flairs?: string[];
  /** Exclude posts from known bot accounts. Defaults to true. */
  botAccountFilter?: boolean;
  botAccountAllowlist?: string[];
  /** Skip link posts with no body text. Defaults to true. */
  skipLinkOnlyPosts?: boolean;
  /** Collect top-voted comment threads as saved_reply rows. Defaults to true. */
  includeSavedReplies?: boolean;
};

export type ExecuteMiningRunResult = {
  runId: string;
  postsFetched: number;
  postsMatched: number;
  commentsFetched: number;
  newPainPoints: number;
};

/**
 * Execute a mining run to fetch and analyze posts from specified subreddits.
 */
export async function executeMiningRun({
  scraperId,
  keyword,
  subreddits,
  customPatterns,
  miningDepth,
  timeWindow,
  userId,
  workspaceId,
  maxSubreddits,
  maxPostsPerSubreddit,
  processingLimit,
  requestId,
  flairs = [],
  botAccountFilter = true,
  botAccountAllowlist,
  skipLinkOnlyPosts = true,
  includeSavedReplies = true,
}: ExecuteMiningRunInput): Promise<ExecuteMiningRunResult> {
  const runId = crypto.randomUUID();
  const correlationId = requestId ?? runId;
  const startTime = new Date();
  const preset = MINING_PRESETS[miningDepth];

  const subLimit = maxSubreddits ?? preset.subreddits;
  const postsPerSub = maxPostsPerSubreddit ?? preset.postsPerSub;
  const analyzeLimit = processingLimit ?? preset.analyzeLimit;

  const commentOptions = {
    maxDepth: preset.maxDepth,
    maxComments: preset.maxComments,
  };

  const runLog = createChildLogger({
    module: "mining-runner",
    runId,
    scraperId,
    keyword,
    miningDepth,
    requestId: correlationId,
  });

  return runWithRequestContext(
    {
      requestId: correlationId,
      runId,
      userId,
      scraperId,
      workspaceId: workspaceId ?? undefined,
    },
    () =>
      withSpan(
        "mining.pipeline",
        {
          runId,
          scraperId,
          keyword,
          miningDepth,
          userId,
          requestId: correlationId,
        },
        async (pipelineSpan) => {
          try {
            runLog.info("Starting mining pipeline execution");
            const userRecord = await db.query.user.findFirst({
              where: eq(user.id, userId),
            });
            const prefsRecord = db.query.userPreferences
              ? await db.query.userPreferences.findFirst({
                  where: eq(userPreferences.userId, userId),
                  columns: { customApiKey: true },
                })
              : null;
            const anonymize = userRecord?.anonymizeRedditUsernames ?? false;
            const byokPlan = await resolveBackgroundPlan({
              userId,
              email: userRecord?.email,
              ltdTier: userRecord?.ltdTier,
            });
            const customApiKey = resolveByokApiKey(
              byokPlan,
              prefsRecord?.customApiKey,
            );

            // Insert a scraperRun record upfront so SSE can track progress
            await db.insert(scraperRun).values({
              id: runId,
              scraperId,
              status: "scanning",
              startedAt: startTime,
              finishedAt: null,
              postsFetched: 0,
              postsMatched: 0,
              commentsFetched: 0,
              newPainPoints: 0,
              cost: preset.estimatedCredits,
            });

            let allPosts: RedditPost[] = [];
            const throttleWarnings: string[] = [];

            const candidateSubreddits = subreddits.slice(
              0,
              Math.max(1, subLimit),
            );

            // Phase 1: SCANNING
            const { fetchedPosts, filteredPosts, postsSkipped } =
              await withSpan(
                "mining.phase.scanning",
                {
                  runId,
                  scraperId,
                  subredditsCount: candidateSubreddits.length,
                },
                async (scanSpan) => {
                  // Validate subreddit existence and minimum subscriber threshold prior to scanning
                  const minSubscribers = num("MIN_SUBREDDIT_SUBSCRIBERS", 1000);
                  const validationResult = await validateSubredditsBulk(
                    candidateSubreddits,
                    {
                      minSubscribers,
                    },
                  );
                  for (const invalidSub of validationResult.invalid) {
                    if (invalidSub.reason === "low_subscribers") {
                      throttleWarnings.push(
                        `⚠️ r/${invalidSub.name} has only ${invalidSub.subscribers ?? 0} subscribers (< ${minSubscribers} min threshold), skipping due to low signal`,
                      );
                    } else if (
                      invalidSub.reason === "banned" ||
                      invalidSub.reason === "not_found"
                    ) {
                      throttleWarnings.push(
                        `⚠️ r/${invalidSub.name} does not exist or is banned (${invalidSub.reason}), skipping`,
                      );
                    }
                  }
                  const targetSubreddits = validationResult.valid;
                  scanSpan.setAttribute(
                    "validSubredditsCount",
                    targetSubreddits.length,
                  );

                  // Warn before fetching when a community has low daily activity.
                  const minPostsPerDay = getMinPostsPerDay();
                  try {
                    const healthResults = await checkSubredditsHealth(
                      targetSubreddits,
                      { minPostsPerDay },
                    );
                    for (const health of healthResults) {
                      if (!health.lowActivity) continue;
                      throttleWarnings.push(
                        `⚠️ r/${health.subreddit} has low activity (~${health.postsPerDay} posts/day, below ${minPostsPerDay}/day), results may be sparse`,
                      );
                      runLog.warn(
                        {
                          subreddit: health.subreddit,
                          postsPerDay: health.postsPerDay,
                          minPostsPerDay,
                        },
                        "Subreddit has low daily activity",
                      );
                    }
                  } catch (healthError) {
                    runLog.warn(
                      {
                        event: "mining.health_check_failed",
                        error: getErrorMessage(healthError),
                      },
                      "Subreddit health check failed",
                    );
                  }

                  runLog.debug(
                    { targetSubreddits },
                    "Fetching posts across target subreddits",
                  );

                  const subredditFetchResults = await Promise.all(
                    targetSubreddits.map(async (sub) => {
                      try {
                        const res = await fetchSubredditPostsMultiSort(
                          sub,
                          keyword,
                          miningDepth,
                          {
                            maxPosts: postsPerSub,
                            time: getRedditTimeRangeForWindow(timeWindow),
                            flairs,
                            botAccountFilter,
                            botAccountAllowlist,
                            skipEmptyLinkPosts: skipLinkOnlyPosts,
                          },
                        );
                        return { status: "fulfilled" as const, value: res };
                      } catch (err) {
                        return { status: "rejected" as const, reason: err };
                      }
                    }),
                  );

                  for (let i = 0; i < subredditFetchResults.length; i++) {
                    const result = subredditFetchResults[i]!;
                    const sub = targetSubreddits[i]!;
                    if (result.status === "fulfilled") {
                      allPosts.push(...result.value);
                    } else {
                      const errorMsg = getErrorMessage(result.reason);
                      if (
                        errorMsg.toLowerCase().includes("rate-limited") ||
                        errorMsg.includes("429") ||
                        errorMsg.includes("403")
                      ) {
                        throttleWarnings.push(
                          `⚠️ r/${sub} returned rate-limit, skipping...`,
                        );
                      }
                      runLog.error(
                        { subreddit: sub, error: errorMsg },
                        "Subreddit fetch failed",
                      );
                    }
                  }

                  const problemPatterns =
                    resolveProblemPatterns(customPatterns);
                  const rawFetchedPosts = dedupePosts(allPosts);
                  const rankedPosts = rankRedditPosts(
                    rawFetchedPosts,
                    keyword,
                    problemPatterns,
                  );

                  // Apply time window, ingest, and post quality filters
                  const qualityFiltered = filterPostsByTimeAndQuality(
                    rankedPosts,
                    timeWindow,
                    {
                      flairs,
                      botAccountFilter,
                      botAccountAllowlist,
                      skipLinkOnlyPosts,
                    },
                  );
                  const finalRanked = rankRedditPosts(
                    qualityFiltered.filteredPosts,
                    keyword,
                    problemPatterns,
                  );

                  scanSpan.setAttribute("postsFetched", rawFetchedPosts.length);
                  scanSpan.setAttribute("postsMatched", finalRanked.length);

                  return {
                    fetchedPosts: rawFetchedPosts,
                    filteredPosts: finalRanked,
                    postsSkipped: qualityFiltered.postsSkipped,
                  };
                },
              );

            allPosts = filteredPosts;

            // Update phase: scanning → extracting
            await db
              .update(scraperRun)
              .set({
                status: "extracting",
                postsFetched: fetchedPosts.length,
                postsMatched: allPosts.length,
                postsSkipped,
                throttleWarnings,
              })
              .where(eq(scraperRun.id, runId));

            let commentsFetched = 0;
            let newPainPoints = 0;
            const patterns = customPatterns
              .map((pattern) => pattern.trim())
              .filter(Boolean);
            const postsToAnalyze = allPosts.slice(0, Math.max(1, analyzeLimit));

            // Phase 2: EXTRACTING
            await withSpan(
              "mining.phase.extracting",
              {
                runId,
                scraperId,
                postsToAnalyzeCount: postsToAnalyze.length,
              },
              async (extractSpan) => {
                const maxAiExtractions = num(
                  "MAX_CONCURRENT_AI_EXTRACTIONS",
                  5,
                );

                const commentsByPostId = new Map<
                  string,
                  Awaited<ReturnType<typeof fetchComments>>
                >();

                runLog.debug(
                  { postsCount: postsToAnalyze.length },
                  "Fetching comments for candidate posts",
                );

                const commentFetchResults = await pMap(
                  postsToAnalyze,
                  async (post) => {
                    try {
                      const comments = await fetchComments(
                        post.id,
                        post.subreddit,
                        commentOptions,
                      );
                      return {
                        status: "fulfilled" as const,
                        value: { postId: post.id, comments },
                      };
                    } catch (error) {
                      return { status: "rejected" as const, reason: error };
                    }
                  },
                  { concurrency: maxAiExtractions },
                );

                // Track every post analyzed in this run
                if (postsToAnalyze.length > 0) {
                  const scraperPostsBatch = commentFetchResults
                    .filter((r) => r.status === "fulfilled")
                    .map((r) => {
                      const post = postsToAnalyze.find(
                        (p) => p.id === r.value.postId,
                      );
                      const qScore = post ? calculatePostQualityScore(post) : 0;
                      return {
                        id: crypto.randomUUID(),
                        runId,
                        postId: r.value.postId,
                        subreddit: post?.subreddit ?? null,
                        commentCount: r.value.comments.length,
                        qualityScore: qScore,
                        flair: post?.flair ?? null,
                        awards: post?.awards ?? 0,
                        crosspostSubreddits: post?.crosspostSubreddits ?? [],
                        isCrosspost: Boolean(
                          post?.isCrosspost ||
                          (post?.crosspostSubreddits?.length ?? 0) > 1,
                        ),
                      };
                    });

                  if (scraperPostsBatch.length > 0) {
                    await db.insert(scraperPost).values(scraperPostsBatch);
                  }
                }

                // Collect top-voted comment threads as first-class saved replies.
                if (shouldCollectSavedReplies(includeSavedReplies)) {
                  const savedReplyRows: Array<typeof savedReply.$inferInsert> =
                    [];
                  for (const result of commentFetchResults) {
                    if (result.status !== "fulfilled") continue;
                    const post = postsToAnalyze.find(
                      (candidate) => candidate.id === result.value.postId,
                    );
                    const candidates = extractTopVotedReplies(
                      result.value.postId,
                      post?.subreddit ?? "",
                      result.value.comments,
                      { botAccountFilter, botAccountAllowlist },
                    );
                    for (const reply of candidates) {
                      savedReplyRows.push({
                        id: crypto.randomUUID(),
                        runId,
                        userId,
                        workspaceId,
                        ...reply,
                      });
                    }
                  }
                  if (savedReplyRows.length > 0) {
                    await db.insert(savedReply).values(savedReplyRows);
                  }
                  runLog.info(
                    { savedReplies: savedReplyRows.length },
                    "Collected top-voted reply threads",
                  );
                }

                for (const result of commentFetchResults) {
                  if (result.status !== "fulfilled") {
                    runLog.error(
                      { error: result.reason },
                      "Comment scrape failed for one analyzed post",
                    );
                    continue;
                  }

                  commentsByPostId.set(
                    result.value.postId,
                    result.value.comments,
                  );
                  commentsFetched += result.value.comments.length;
                }

                runLog.info(
                  { postsCount: postsToAnalyze.length, commentsFetched },
                  "Extracting pain points via AI",
                );

                const AI_BATCH_SIZE = 4;
                for (let i = 0; i < postsToAnalyze.length; i += AI_BATCH_SIZE) {
                  const batchPosts = postsToAnalyze.slice(i, i + AI_BATCH_SIZE);
                  const items = batchPosts.map((post) => ({
                    post,
                    comments: commentsByPostId.get(post.id) ?? [],
                  }));

                  const count = await processPostBatch({
                    items,
                    scraperId,
                    userId,
                    workspaceId,
                    anonymize,
                    customPatterns: patterns,
                    miningDepth,
                    customApiKey,
                    runId,
                    requestId: correlationId,
                  });
                  newPainPoints += count;
                }

                extractSpan.setAttribute("commentsFetched", commentsFetched);
                extractSpan.setAttribute("newPainPoints", newPainPoints);
              },
            );

            // Update phase: extracting → clustering
            await db
              .update(scraperRun)
              .set({
                status: "clustering",
                commentsFetched,
                newPainPoints,
              })
              .where(eq(scraperRun.id, runId));

            // Phase 3: CLUSTERING
            await withSpan(
              "mining.phase.clustering",
              {
                runId,
                scraperId,
                newPainPoints,
              },
              async () => {
                runLog.debug("Finalizing clustering & summary metrics");
              },
            );

            // Update phase: clustering → completed
            await db
              .update(scraperRun)
              .set({
                status: "completed",
                finishedAt: new Date(),
                postsFetched: fetchedPosts.length,
                postsMatched: allPosts.length,
                commentsFetched,
                newPainPoints,
                cost: getCompletedScanCreditCost(
                  preset.estimatedCredits,
                  newPainPoints,
                ),
              })
              .where(eq(scraperRun.id, runId));

            trackServerFunnelEvent(
              "scan_completed",
              {
                userId,
                scraperId,
                runId,
                painPoints: newPainPoints,
                postsFetched: fetchedPosts.length,
                postsMatched: allPosts.length,
                commentsFetched,
                miningDepth,
                timeWindow,
              },
              { source: "worker" },
            );

            const reportUrl = process.env.NEXT_PUBLIC_APP_URL
              ? `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/reports/${scraperId}`
              : `https://threddiq.com/dashboard/reports/${scraperId}`;

            try {
              const webhookResult = await deliverUserOutboundWebhook({
                userId,
                plan: byokPlan,
                event: "scan.completed",
                data: {
                  reportId: scraperId,
                  runId,
                  keyword,
                  miningDepth,
                  postsFetched: fetchedPosts.length,
                  postsMatched: allPosts.length,
                  commentsFetched,
                  newPainPoints,
                  reportUrl,
                },
              });
              if (!webhookResult.skipped) {
                runLog.info(
                  {
                    webhookOk: webhookResult.ok,
                    webhookStatus: webhookResult.status,
                    webhookError: webhookResult.error,
                  },
                  "Outbound webhook processed",
                );
              }
            } catch (webhookError) {
              runLog.error({ error: webhookError }, "Outbound webhook error");
            }

            if (userRecord?.email) {
              runLog.info(
                { email: userRecord.email },
                "Sending report_ready email notification",
              );
              try {
                const { sendReportReadyEmailProgrammatically } =
                  await import("../loops/service");

                // Fetch top 3 pain points for this report to include in email
                const topPts = await db.query.painPoint.findMany({
                  where: eq(painPoint.scraperId, scraperId),
                  orderBy: [desc(painPoint.score)],
                  limit: 3,
                });

                const topPainPoints = topPts.map((pt) => ({
                  title: pt.title,
                  excerpt: pt.body,
                  score: Number(pt.score || 0),
                }));

                await sendReportReadyEmailProgrammatically(
                  userRecord.email,
                  keyword,
                  newPainPoints,
                  reportUrl,
                  topPainPoints,
                );
              } catch (e) {
                runLog.error({ error: e }, "Failed to send report ready email");
              }
            } else {
              runLog.debug("Skipping Loops: No user email found");
            }

            await db
              .insert(keywordStat)
              .values({
                id: crypto.randomUUID(),
                keyword: keyword.toLowerCase(),
                painPointsFound: newPainPoints,
                lastMatchedAt: newPainPoints > 0 ? new Date() : null,
                scraperId,
                userId,
                updatedAt: new Date(),
              })
              .onConflictDoUpdate({
                target: [keywordStat.scraperId, keywordStat.keyword],
                set: {
                  painPointsFound: newPainPoints,
                  lastMatchedAt: newPainPoints > 0 ? new Date() : null,
                  updatedAt: new Date(),
                },
              });

            await db
              .update(scraper)
              .set({
                lastRunAt: new Date(),
                updatedAt: new Date(),
                postsScanned: sql`${scraper.postsScanned} + ${fetchedPosts.length}`,
                painPointsFound: sql`${scraper.painPointsFound} + ${newPainPoints}`,
                errorCount: 0,
                lastError: null,
              })
              .where(eq(scraper.id, scraperId));

            pipelineSpan.setAttribute("status", "completed");
            pipelineSpan.setAttribute("newPainPoints", newPainPoints);

            return {
              runId,
              postsFetched: fetchedPosts.length,
              postsMatched: allPosts.length,
              commentsFetched,
              newPainPoints,
            };
          } catch (error) {
            const errorMessage = getErrorMessage(error).slice(0, 2_000);
            runLog.error({ error: errorMessage }, "Mining pipeline failed");
            pipelineSpan.recordException(
              error instanceof Error ? error : new Error(errorMessage),
            );

            // Upsert: update if the scanning row already exists, insert otherwise
            await db
              .insert(scraperRun)
              .values({
                id: runId,
                scraperId,
                status: "failed",
                startedAt: startTime,
                finishedAt: new Date(),
                postsFetched: 0,
                postsMatched: 0,
                commentsFetched: 0,
                newPainPoints: 0,
                cost: 0,
                error: errorMessage,
              })
              .onConflictDoUpdate({
                target: scraperRun.id,
                set: {
                  status: "failed",
                  finishedAt: new Date(),
                  error: errorMessage,
                  cost: 0,
                },
              });

            await db
              .update(scraper)
              .set({
                updatedAt: new Date(),
                errorCount: sql`${scraper.errorCount} + 1`,
                lastError: errorMessage,
              })
              .where(eq(scraper.id, scraperId));

            // Trigger Loops scan_failed notification if we have an email
            const userOnErr = await db.query.user.findFirst({
              where: eq(user.id, userId),
            });
            if (userOnErr?.email) {
              const { sendScanFailedNotification } =
                await import("@/lib/loops/service");
              await sendScanFailedNotification(
                userOnErr.email,
                keyword,
                errorMessage,
              );
            }

            throw error;
          }
        },
      ),
  );
}
