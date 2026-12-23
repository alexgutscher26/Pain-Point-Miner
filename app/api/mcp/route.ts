import { requireApiKeyContext } from "@/lib/api-auth";
import { LATEST_MCP_PROTOCOL_VERSION, handleMcpPayload } from "@/lib/agent-mcp";

const MCP_HEADERS = {
  "Cache-Control": "no-store",
  "MCP-Protocol-Version": LATEST_MCP_PROTOCOL_VERSION,
};

export async function POST(req: Request) {
  const authContext = await requireApiKeyContext(req);
  if (!authContext.ok) return authContext.response;

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return Response.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      },
      { status: 400, headers: MCP_HEADERS },
    );
  }

  try {
    const result = await handleMcpPayload(payload, authContext.context);
    if (result.status === 202 || result.body === undefined) {
      return new Response(null, { status: 202, headers: MCP_HEADERS });
    }
    return Response.json(result.body, {
      status: result.status,
      headers: {
        ...MCP_HEADERS,
        "x-correlation-id": authContext.context.correlationId,
      },
    });
  } catch (error) {
    console.error("MCP handler error:", error);
    return Response.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32603, message: "Internal error" },
      },
      { status: 500, headers: MCP_HEADERS },
    );
  }
}

export function GET() {
  return Response.json(
    {
      jsonrpc: "2.0",
      id: null,
      error: {
        code: -32000,
        message:
          "Method not allowed. Use POST with an MCP JSON-RPC request and Authorization: Bearer <api-key>.",
      },
    },
    {
      status: 405,
      headers: { ...MCP_HEADERS, Allow: "POST" },
    },
  );
}
