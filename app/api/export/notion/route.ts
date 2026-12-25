import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiContext } from "@/lib/api-auth";
import {
  hasWillingnessToPaySignals,
  normalizeBudgetSignals,
  pickPrimaryBudgetSignal,
  summarizeBudgetSignal,
} from "@/lib/budget-signals";
import { db } from "@/lib/db";
import { scraper } from "@/lib/db/schema";
import { toValidationScore } from "@/lib/dashboard-metrics";
import { isDemoReportId } from "@/lib/demo-data";
import { createNotionReportPage, NotionExportError } from "@/lib/notion-export";
import { getPlanEntitlements } from "@/lib/plan-gating";
import { resolvePlanContext } from "@/lib/plan-resolver";
import type { ReportExportInput } from "@/lib/report-export";
import { getTimeWindowLabel, normalizeTimeWindow } from "@/lib/time-window";
import { getUserIntegrations } from "@/lib/user-integrations";

const notionExportSchema = z
  .object({
    reportId: z.string().trim().min(1).max(120).optional(),
    reportIds: z
      .array(z.string().trim().min(1).max(120))
      .min(1)
      .max(2)
      .optional(),
  })
  .refine((data) => Boolean(data.reportId) || Boolean(data.reportIds), {
    message: "Report ID is required",
  });

async function loadScraperForExport(userId: string, reportId: string) {
  return db.query.scraper.findFirst({
    where: and(
      eq(scraper.id, reportId),
      eq(scraper.userId, userId),
      isNull(scraper.deletedAt),
    ),
    with: {
      painPoints: {
        with: {
          painPointCluster: true,
          painPointComments: true,
        },
      },
    },
  });
}

type ScraperForExport = NonNullable<
  Awaited<ReturnType<typeof loadScraperForExport>>
>;
type ExportPainPointRecord = ScraperForExport["painPoints"][number];

function toExportPainPoint(point: ExportPainPointRecord) {
  const budgetSignals = normalizeBudgetSignals(point.budget);
  const summarySignal = pickPrimaryBudgetSignal(budgetSignals);
  const commentScores = (point.painPointComments ?? [])
    .map((comment) => comment.score ?? 0)
    .slice(0, 3);
  const upvoteSignal =
    commentScores.length > 0
      ? Math.round(
          commentScores.reduce((sum, score) => sum + Math.max(0, score), 0) /
            commentScores.length,
        )
      : 0;
  const competitorIntel = Array.isArray(point.painPointCluster?.competitorIntel)
    ? (
        point.painPointCluster.competitorIntel as Array<{
          name?: string | null;
          mentionCount?: number | null;
        }>
      ).map((item) => ({
        name: item?.name ?? null,
        mentionCount: item?.mentionCount ?? null,
      }))
    : null;

  return {
    id: point.id,
    title: point.title,
    validationScore: toValidationScore({
      upvoteSignal,
      commentCount: point.commentCount,
      mentionCount: point.mentionCount,
    }),
    urgency: point.urgency,
    intensity: point.score,
    monetization: point.monetizationScore,
    maturity: point.marketMaturity,
    mentions: point.mentionCount,
    description: point.body,
    subreddits: point.subreddit ? [point.subreddit] : [],
    sentiment: point.sentiment,
    communityVoices: (point.painPointComments ?? [])
      .map((comment) => comment.body)
      .filter(Boolean)
      .slice(0, 5),
    budgetSignals: budgetSignals.map((signal) => ({
      quote: signal.quote,
      amountMinUsd: signal.amountMinUsd,
      amountMaxUsd: signal.amountMaxUsd,
      cadence: signal.cadence,
      annualizedMidpointUsd: signal.annualizedMidpointUsd,
      source: signal.source,
      kind: signal.kind,
    })),
    hasWillingnessToPay: hasWillingnessToPaySignals(budgetSignals),
    budgetSignalSummary: summarySignal
      ? summarizeBudgetSignal(summarySignal)
      : null,
    difficulty: point.difficulty,
    postUrl: point.postUrl,
    cluster: competitorIntel ? { competitorIntel } : null,
  };
}

function toReportExportInput(record: ScraperForExport): ReportExportInput {
  return {
    reportId: record.id,
    title: record.keywords?.[0]?.trim() || "Untitled Pain Point Report",
    date: record.createdAt.toISOString().slice(0, 10),
    category: record.reportCategory || null,
    miningDepth: record.miningDepth || null,
    timeWindowLabel: getTimeWindowLabel(normalizeTimeWindow(record.timeWindow)),
    painPoints: record.painPoints
      .slice()
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .map(toExportPainPoint),
  };
}

export async function POST(req: Request) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId, userId, userEmail } = authContext.context;

  const planContext = await resolvePlanContext({
    userId,
    email: userEmail,
    requestHeaders: req.headers,
  });
  if (!getPlanEntitlements(planContext.plan).hasNotionExport) {
    return apiError(
      403,
      "PLAN_UPGRADE_REQUIRED",
      "Notion export is available on Founder Pass and Studio Master.",
      undefined,
      correlationId,
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Request body must be valid JSON",
      undefined,
      correlationId,
    );
  }

  const parsed = notionExportSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Report ID is required",
      parsed.error.flatten(),
      correlationId,
    );
  }

  const integrations = await getUserIntegrations(userId);
  if (!integrations.notion) {
    return apiError(
      400,
      "NOTION_NOT_CONFIGURED",
      "Connect Notion in Settings → Integrations before you export a report.",
      undefined,
      correlationId,
    );
  }

  const requestedIds =
    parsed.data.reportIds ??
    (parsed.data.reportId ? [parsed.data.reportId] : []);
  const records: ScraperForExport[] = [];
  for (const reportId of requestedIds) {
    if (isDemoReportId(reportId)) {
      return apiError(
        400,
        "DEMO_REPORT_NOT_EXPORTABLE",
        "Demo reports cannot be exported to Notion. Open one of your own scans to export it.",
        undefined,
        correlationId,
      );
    }
    const record = await loadScraperForExport(userId, reportId);
    if (!record) {
      return apiError(
        404,
        "REPORT_NOT_FOUND",
        "Report not found.",
        undefined,
        correlationId,
      );
    }
    records.push(record);
  }

  const inputs = records.map(toReportExportInput);
  let exportInput: ReportExportInput;
  if (inputs.length === 1) {
    exportInput = inputs[0];
  } else {
    exportInput = {
      reportId: inputs.map((input) => input.reportId).join("__vs__"),
      title: inputs.map((input) => input.title).join(" vs "),
      date: new Date().toISOString().slice(0, 10),
      category: "Comparison",
      miningDepth: null,
      timeWindowLabel: null,
      painPoints: inputs.flatMap((input) =>
        input.painPoints.map((point, index) => ({
          ...point,
          id: `${input.reportId}:${point.id ?? index}`,
          title: `${input.title} — ${point.title}`,
        })),
      ),
    };
  }

  try {
    const page = await createNotionReportPage({
      token: integrations.notion.token,
      parentPageId: integrations.notion.parentPageId,
      report: exportInput,
    });
    return apiJson(
      {
        ok: true,
        pageId: page.id,
        url: page.url,
        blockCount: page.blockCount,
      },
      200,
      correlationId,
    );
  } catch (error) {
    if (error instanceof NotionExportError) {
      if (error.status === 401 || error.status === 403) {
        return apiError(
          400,
          "NOTION_AUTH_FAILED",
          "Notion rejected the integration token. Reconnect Notion in Settings → Integrations.",
          undefined,
          correlationId,
        );
      }
      if (error.status === 404) {
        return apiError(
          400,
          "NOTION_PAGE_NOT_FOUND",
          "Notion could not access the parent page. Share the page with your integration and check its ID in Settings → Integrations.",
          undefined,
          correlationId,
        );
      }
      if (error.status === 400) {
        return apiError(
          400,
          "NOTION_EXPORT_FAILED",
          `Notion export failed: ${error.message}`,
          undefined,
          correlationId,
        );
      }
      return apiError(
        502,
        "NOTION_EXPORT_FAILED",
        `Notion export failed: ${error.message}`,
        undefined,
        correlationId,
      );
    }
    return apiError(
      502,
      "NOTION_EXPORT_FAILED",
      "Notion export failed. Check your Notion connection and try again.",
      undefined,
      correlationId,
    );
  }
}
