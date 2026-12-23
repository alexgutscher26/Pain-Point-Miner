import { apiError } from "@/lib/api-error";
import { AgentServiceError } from "@/lib/agent-service";

export const API_V1_HEADERS = { "X-API-Version": "v1" };

export function agentErrorResponse(error: unknown, correlationId: string) {
  if (error instanceof AgentServiceError) {
    return apiError(
      error.status,
      error.code,
      error.message,
      error.details,
      correlationId,
      API_V1_HEADERS,
    );
  }
  console.error("Agent API Error:", error);
  return apiError(
    500,
    "INTERNAL_SERVER_ERROR",
    "Internal Server Error",
    undefined,
    correlationId,
    API_V1_HEADERS,
  );
}
