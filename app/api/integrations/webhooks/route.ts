import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiContext } from "@/lib/api-auth";
import { validateWebhookUrl } from "@/lib/outbound-webhooks";
import { getPlanEntitlements } from "@/lib/plan-gating";
import { resolvePlanContext } from "@/lib/plan-resolver";
import {
  getUserIntegrations,
  saveWebhookIntegration,
  toPublicIntegrations,
} from "@/lib/user-integrations";

const webhookSettingsSchema = z.object({
  url: z.string().trim().max(2048).optional().nullable(),
  secret: z.string().trim().max(256).optional().nullable(),
  enabled: z.boolean().optional(),
  disconnect: z.boolean().optional(),
});

async function requireWebhookPlan(
  req: Request,
  correlationId: string,
  userId: string,
  userEmail: string,
) {
  const planContext = await resolvePlanContext({
    userId,
    email: userEmail,
    requestHeaders: req.headers,
  });
  if (!getPlanEntitlements(planContext.plan).hasOutboundWebhooks) {
    return {
      ok: false as const,
      response: apiError(
        403,
        "PLAN_UPGRADE_REQUIRED",
        "Outbound webhooks are a Studio Master (Pro) feature.",
        undefined,
        correlationId,
      ),
    };
  }
  return { ok: true as const, plan: planContext.plan };
}

export async function GET(req: Request) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId, userId, userEmail } = authContext.context;

  const plan = await requireWebhookPlan(req, correlationId, userId, userEmail);
  if (!plan.ok) return plan.response;

  const config = await getUserIntegrations(userId);
  return apiJson(
    { webhook: toPublicIntegrations(config).webhook },
    200,
    correlationId,
  );
}

export async function PATCH(req: Request) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId, userId, userEmail } = authContext.context;

  const plan = await requireWebhookPlan(req, correlationId, userId, userEmail);
  if (!plan.ok) return plan.response;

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

  const parsed = webhookSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Invalid webhook settings",
      parsed.error.flatten(),
      correlationId,
    );
  }

  if (parsed.data.disconnect) {
    const result = await saveWebhookIntegration(userId, { disconnect: true });
    return apiJson(
      { webhook: toPublicIntegrations(result.config).webhook },
      200,
      correlationId,
    );
  }

  const current = await getUserIntegrations(userId);
  const rawUrl = parsed.data.url?.trim();
  const providedSecret = parsed.data.secret?.trim();

  if (providedSecret && providedSecret.length < 8) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Signing secret must be at least 8 characters.",
      undefined,
      correlationId,
    );
  }

  const existingUrl = current.webhook?.url ?? "";
  const nextUrl = rawUrl || existingUrl;
  if (!nextUrl) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Enter a webhook URL.",
      undefined,
      correlationId,
    );
  }

  const validation = validateWebhookUrl(nextUrl);
  if (!validation.ok) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      validation.error,
      undefined,
      correlationId,
    );
  }

  const { config, generatedSecret } = await saveWebhookIntegration(userId, {
    url: validation.url,
    secret: providedSecret || undefined,
    enabled: parsed.data.enabled,
  });

  return apiJson(
    {
      webhook: toPublicIntegrations(config).webhook,
      ...(generatedSecret ? { generatedSecret } : {}),
    },
    200,
    correlationId,
  );
}
