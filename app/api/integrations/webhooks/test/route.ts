import { apiError, apiJson } from "@/lib/api-error";
import { requireApiContext } from "@/lib/api-auth";
import { deliverUserOutboundWebhook } from "@/lib/outbound-webhooks";
import { getPlanEntitlements } from "@/lib/plan-gating";
import { resolvePlanContext } from "@/lib/plan-resolver";
import { getUserIntegrations } from "@/lib/user-integrations";

export async function POST(req: Request) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId, userId, userEmail } = authContext.context;

  const planContext = await resolvePlanContext({
    userId,
    email: userEmail,
    requestHeaders: req.headers,
  });
  if (!getPlanEntitlements(planContext.plan).hasOutboundWebhooks) {
    return apiError(
      403,
      "PLAN_UPGRADE_REQUIRED",
      "Outbound webhooks are a Studio Master (Pro) feature.",
      undefined,
      correlationId,
    );
  }

  const config = await getUserIntegrations(userId);
  if (!config.webhook) {
    return apiError(
      400,
      "WEBHOOK_NOT_CONFIGURED",
      "Save a webhook URL before you send a test event.",
      undefined,
      correlationId,
    );
  }
  if (!config.webhook.enabled) {
    return apiError(
      400,
      "WEBHOOK_DISABLED",
      "Enable the webhook before you send a test event.",
      undefined,
      correlationId,
    );
  }

  const result = await deliverUserOutboundWebhook({
    userId,
    plan: planContext.plan,
    event: "webhook.test",
    data: {
      message: "Test event from PainPoint Miner.",
      test: true,
    },
  });

  if (!result.ok) {
    const status = result.skipped ? 400 : 502;
    const code = result.skipped
      ? "WEBHOOK_NOT_CONFIGURED"
      : "WEBHOOK_DELIVERY_FAILED";
    return apiError(
      status,
      code,
      result.error ?? "Test delivery failed.",
      result.status ? { receiverStatus: result.status } : undefined,
      correlationId,
    );
  }

  return apiJson(
    {
      ok: true,
      status: result.status,
      deliveredAt: new Date().toISOString(),
    },
    200,
    correlationId,
  );
}
