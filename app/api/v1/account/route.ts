import { apiJson } from "@/lib/api-error";
import { requireApiKeyContext } from "@/lib/api-auth";
import { API_V1_HEADERS, agentErrorResponse } from "@/lib/agent-http";
import { getAgentAccount } from "@/lib/agent-service";

export async function GET(req: Request) {
  const authContext = await requireApiKeyContext(req);
  if (!authContext.ok) return authContext.response;
  const { correlationId } = authContext.context;

  try {
    const account = await getAgentAccount(authContext.context);
    return apiJson(account, 200, correlationId, API_V1_HEADERS);
  } catch (error) {
    return agentErrorResponse(error, correlationId);
  }
}
