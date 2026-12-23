import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiContext } from "@/lib/api-auth";
import { normalizeNotionPageId } from "@/lib/notion-export";
import { getPlanEntitlements } from "@/lib/plan-gating";
import { resolvePlanContext } from "@/lib/plan-resolver";
import {
  getUserIntegrations,
  saveNotionIntegration,
  toPublicIntegrations,
} from "@/lib/user-integrations";

const notionSettingsSchema = z.object({
  notionToken: z.string().trim().max(500).optional(),
  notionParentPageId: z.string().trim().max(500).optional(),
  disconnect: z.boolean().optional(),
});

export async function GET(req: Request) {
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

  const config = await getUserIntegrations(userId);
  return apiJson(
    { notion: toPublicIntegrations(config).notion },
    200,
    correlationId,
  );
}

export async function PATCH(req: Request) {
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

  const parsed = notionSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Invalid Notion integration settings",
      parsed.error.flatten(),
      correlationId,
    );
  }

  if (parsed.data.disconnect) {
    const config = await saveNotionIntegration(userId, { disconnect: true });
    return apiJson(
      { notion: toPublicIntegrations(config).notion },
      200,
      correlationId,
    );
  }

  const current = await getUserIntegrations(userId);
  const token = parsed.data.notionToken?.trim();
  const rawParentPageId = parsed.data.notionParentPageId?.trim();

  if (token && token.length < 10) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Enter a valid Notion integration token.",
      undefined,
      correlationId,
    );
  }

  let parentPageId: string | undefined;
  if (rawParentPageId) {
    const normalized = normalizeNotionPageId(rawParentPageId);
    if (!normalized) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Enter a valid Notion page ID. Copy the 32-character ID from the Notion page URL.",
        undefined,
        correlationId,
      );
    }
    parentPageId = normalized;
  }

  const nextToken = token || current.notion?.token || "";
  const nextParentPageId = parentPageId || current.notion?.parentPageId || "";
  if (!nextToken || !nextParentPageId) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Enter both a Notion integration token and a parent page ID.",
      undefined,
      correlationId,
    );
  }

  const config = await saveNotionIntegration(userId, {
    token: token || undefined,
    parentPageId,
  });

  return apiJson(
    { notion: toPublicIntegrations(config).notion },
    200,
    correlationId,
  );
}
