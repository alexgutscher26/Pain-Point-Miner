import { apiJson } from "@/lib/api-error";
import { requireApiKeyContext } from "@/lib/api-auth";
import { API_V1_HEADERS, agentErrorResponse } from "@/lib/agent-http";
import { getAgentScanStatus } from "@/lib/agent-service";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authContext = await requireApiKeyContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId } = authContext.context;

  try {
    const { id } = await params;
    const data = await getAgentScanStatus(authContext.context, id);
    return apiJson(data, 200, correlationId, API_V1_HEADERS);
  } catch (error) {
    return agentErrorResponse(error, correlationId);
  }
}
