import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiKeyContext } from "@/lib/api-auth";
import { API_V1_HEADERS, agentErrorResponse } from "@/lib/agent-http";
import { getAgentBuildSpec } from "@/lib/agent-service";

const buildSpecQuerySchema = z.object({
  painPointId: z.string().trim().min(1).max(200).optional(),
  painPointIndex: z.coerce.number().int().min(0).optional(),
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authContext = await requireApiKeyContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId } = authContext.context;

  const { searchParams } = new URL(req.url);
  const parsedQuery = buildSpecQuerySchema.safeParse({
    painPointId: searchParams.get("painPointId") ?? undefined,
    painPointIndex: searchParams.get("painPointIndex") ?? undefined,
  });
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
    const { id } = await params;
    const spec = await getAgentBuildSpec(authContext.context, id, {
      painPointId: parsedQuery.data.painPointId,
      painPointIndex: parsedQuery.data.painPointIndex,
    });
    return apiJson(
      {
        reportId: spec.reportId,
        painPointId: spec.painPointId,
        ideaTitle: spec.ideaTitle,
        blueprintLabel: spec.blueprintLabel,
        wordCount: spec.wordCount,
        markdown: spec.markdown,
      },
      200,
      correlationId,
      API_V1_HEADERS,
    );
  } catch (error) {
    return agentErrorResponse(error, correlationId);
  }
}
