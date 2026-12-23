import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiKeyContext } from "@/lib/api-auth";
import { API_V1_HEADERS, agentErrorResponse } from "@/lib/agent-http";
import { startAgentScan } from "@/lib/agent-service";

const startScanSchema = z
  .object({
    keyword: z.string().trim().min(2).max(120),
    subreddits: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
    customPatterns: z
      .array(z.string().trim().min(1).max(120))
      .max(20)
      .optional(),
    miningDepth: z.enum(["basic", "deep", "advanced", "ultra"]).optional(),
    timeWindow: z.enum(["24h", "7d", "30d", "90d"]).optional(),
    idempotencyKey: z
      .string()
      .trim()
      .min(8)
      .max(128)
      .regex(/^[A-Za-z0-9._-]+$/)
      .optional(),
  })
  .strict();

export async function POST(req: Request) {
  const authContext = await requireApiKeyContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId } = authContext.context;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError(
      400,
      "INVALID_JSON",
      "Invalid JSON payload",
      undefined,
      correlationId,
      API_V1_HEADERS,
    );
  }

  const parsedBody = startScanSchema.safeParse(body);
  if (!parsedBody.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Invalid request body",
      parsedBody.error.flatten(),
      correlationId,
      API_V1_HEADERS,
    );
  }

  try {
    const data = await startAgentScan(authContext.context, parsedBody.data);
    return apiJson(data, 200, correlationId, API_V1_HEADERS);
  } catch (error) {
    return agentErrorResponse(error, correlationId);
  }
}
