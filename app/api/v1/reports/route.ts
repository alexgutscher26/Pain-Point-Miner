import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiKeyContext } from "@/lib/api-auth";
import { API_V1_HEADERS, agentErrorResponse } from "@/lib/agent-http";
import { listAgentReports } from "@/lib/agent-service";

const listReportsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional(),
  savedOnly: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  category: z.string().trim().min(1).max(50).optional(),
  minScore: z.coerce.number().int().min(0).max(100).optional(),
  days: z
    .union([z.literal("all"), z.coerce.number().int().min(1).max(365)])
    .optional(),
  status: z.enum(["all", "completed", "running"]).optional(),
});

export async function GET(req: Request) {
  const authContext = await requireApiKeyContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId } = authContext.context;

  const { searchParams } = new URL(req.url);
  const parsedQuery = listReportsQuerySchema.safeParse(
    Object.fromEntries(searchParams.entries()),
  );
  if (!parsedQuery.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Invalid query parameters",
      parsedQuery.error.flatten(),
      correlationId,
      API_V1_HEADERS,
    );
  }

  try {
    const data = await listAgentReports(authContext.context, parsedQuery.data);
    return apiJson(data, 200, correlationId, API_V1_HEADERS);
  } catch (error) {
    return agentErrorResponse(error, correlationId);
  }
}
