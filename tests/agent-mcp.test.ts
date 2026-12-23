import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  class AgentServiceError extends Error {
    status: number;
    code: string;
    details?: unknown;

    constructor(
      status: number,
      code: string,
      message: string,
      details?: unknown,
    ) {
      super(message);
      this.name = "AgentServiceError";
      this.status = status;
      this.code = code;
      this.details = details;
    }
  }

  return {
    AgentServiceError,
    listAgentReports: vi.fn(),
    getAgentReport: vi.fn(),
    getAgentBuildSpec: vi.fn(),
    startAgentScan: vi.fn(),
    getAgentScanStatus: vi.fn(),
    getAgentAccount: vi.fn(),
    requireApiKeyContext: vi.fn(),
  };
});

vi.mock("@/lib/agent-service", () => ({
  AgentServiceError: mocks.AgentServiceError,
  listAgentReports: (...args: unknown[]) => mocks.listAgentReports(...args),
  getAgentReport: (...args: unknown[]) => mocks.getAgentReport(...args),
  getAgentBuildSpec: (...args: unknown[]) => mocks.getAgentBuildSpec(...args),
  startAgentScan: (...args: unknown[]) => mocks.startAgentScan(...args),
  getAgentScanStatus: (...args: unknown[]) => mocks.getAgentScanStatus(...args),
  getAgentAccount: (...args: unknown[]) => mocks.getAgentAccount(...args),
}));

vi.mock("@/lib/api-auth", () => ({
  requireApiKeyContext: (...args: unknown[]) =>
    mocks.requireApiKeyContext(...args),
}));

import {
  LATEST_MCP_PROTOCOL_VERSION,
  MCP_TOOLS,
  handleMcpPayload,
} from "@/lib/agent-mcp";
import { GET, POST } from "@/app/api/mcp/route";

const context = {
  correlationId: "corr-1",
  userId: "user-1",
  userEmail: "agent@example.com",
  workspaceId: null,
  role: "user",
  authType: "api_key" as const,
  apiKeyId: "key-1",
};

function rpc(method: string, params?: unknown, id: number | string = 1) {
  return {
    jsonrpc: "2.0",
    id,
    method,
    ...(params !== undefined ? { params } : {}),
  };
}

function mcpRequest(body: unknown) {
  return new Request("http://localhost/api/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer thq_test-key-value-1234567890",
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function mockAuthorized() {
  mocks.requireApiKeyContext.mockResolvedValue({
    ok: true as const,
    context,
  });
}

describe("MCP payload handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listAgentReports.mockResolvedValue({
      reports: [{ id: "report-1", title: "Finance Ops", score: 84 }],
      count: 1,
      total: 1,
      limit: 20,
    });
    mocks.getAgentReport.mockResolvedValue({
      reportId: "report-1",
      title: "Finance Ops",
      topPainPoints: [{ id: "pp-1", title: "Manual reconciliation" }],
    });
    mocks.getAgentBuildSpec.mockResolvedValue({
      reportId: "report-1",
      painPointId: "pp-1",
      ideaTitle: "Automated Reconciliation",
      blueprintLabel: "Reconciliation Copilot",
      wordCount: 1200,
      markdown: "# BUILD SPEC\n\nAutomated Reconciliation",
    });
    mocks.startAgentScan.mockResolvedValue({
      success: true,
      duplicate: false,
      scraperId: "scan-1",
      runId: null,
      count: 0,
      status: "running",
    });
    mocks.getAgentScanStatus.mockResolvedValue({
      status: "running",
      painPointCount: 0,
    });
    mocks.getAgentAccount.mockResolvedValue({
      plan: "founder",
      credits: { totalRemaining: 12 },
    });
  });

  it("initializes with a supported protocol version", async () => {
    const result = await handleMcpPayload(
      rpc("initialize", {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "test-client", version: "1.0.0" },
      }),
      context,
    );

    expect(result.status).toBe(200);
    const body = result.body as {
      result: {
        protocolVersion: string;
        capabilities: { tools: { listChanged: boolean } };
        serverInfo: { name: string; version: string };
      };
    };
    expect(body.result.protocolVersion).toBe("2025-03-26");
    expect(body.result.capabilities.tools.listChanged).toBe(false);
    expect(body.result.serverInfo.name).toBe("threddiq");
  });

  it("falls back to the latest protocol version for unknown requests", async () => {
    const result = await handleMcpPayload(
      rpc("initialize", { protocolVersion: "2099-01-01" }),
      context,
    );
    const body = result.body as { result: { protocolVersion: string } };
    expect(body.result.protocolVersion).toBe(LATEST_MCP_PROTOCOL_VERSION);
  });

  it("answers ping and notices notifications", async () => {
    const ping = await handleMcpPayload(rpc("ping"), context);
    expect(ping).toEqual({
      status: 200,
      body: { jsonrpc: "2.0", id: 1, result: {} },
    });

    const notification = await handleMcpPayload(
      { jsonrpc: "2.0", method: "notifications/initialized" },
      context,
    );
    expect(notification).toEqual({ status: 202 });
  });

  it("handles batches by dropping notification responses", async () => {
    const result = await handleMcpPayload(
      [
        { jsonrpc: "2.0", method: "notifications/initialized" },
        rpc("ping", undefined, "two"),
      ],
      context,
    );

    expect(result.status).toBe(200);
    expect(result.body).toEqual([{ jsonrpc: "2.0", id: "two", result: {} }]);

    const notificationsOnly = await handleMcpPayload(
      [{ jsonrpc: "2.0", method: "notifications/initialized" }],
      context,
    );
    expect(notificationsOnly).toEqual({ status: 202 });
  });

  it("lists the six agent tools with JSON schemas", async () => {
    const result = await handleMcpPayload(rpc("tools/list"), context);
    const body = result.body as {
      result: { tools: Array<{ name: string; inputSchema: { type: string } }> };
    };

    expect(body.result.tools).toHaveLength(6);
    expect(MCP_TOOLS.map((tool) => tool.name)).toEqual([
      "list_reports",
      "get_report",
      "get_build_spec",
      "start_scan",
      "get_scan_status",
      "get_account",
    ]);
    for (const tool of body.result.tools) {
      expect(tool.inputSchema.type).toBe("object");
    }
  });

  it("calls list_reports with validated arguments", async () => {
    const result = await handleMcpPayload(
      rpc("tools/call", {
        name: "list_reports",
        arguments: { limit: 5, savedOnly: true },
      }),
      context,
    );
    const body = result.body as {
      result: {
        content: Array<{ type: string; text: string }>;
        structuredContent: { reports: unknown[] };
      };
    };

    expect(mocks.listAgentReports).toHaveBeenCalledWith(context, {
      limit: 5,
      savedOnly: true,
    });
    expect(body.result.structuredContent.reports).toHaveLength(1);
    expect(JSON.parse(body.result.content[0].text)).toEqual(
      body.result.structuredContent,
    );
  });

  it("returns report data and Markdown build specs", async () => {
    const reportResult = await handleMcpPayload(
      rpc("tools/call", {
        name: "get_report",
        arguments: { reportId: "report-1" },
      }),
      context,
    );
    const reportBody = reportResult.body as {
      result: { structuredContent: { reportId: string } };
    };
    expect(mocks.getAgentReport).toHaveBeenCalledWith(context, "report-1");
    expect(reportBody.result.structuredContent.reportId).toBe("report-1");

    const specResult = await handleMcpPayload(
      rpc("tools/call", {
        name: "get_build_spec",
        arguments: { reportId: "report-1", painPointId: "pp-1" },
      }),
      context,
    );
    const specBody = specResult.body as {
      result: {
        content: Array<{ type: string; text: string }>;
        structuredContent: { markdown: string; wordCount: number };
      };
    };
    expect(mocks.getAgentBuildSpec).toHaveBeenCalledWith(context, "report-1", {
      painPointId: "pp-1",
      painPointIndex: undefined,
    });
    expect(specBody.result.content[0].text).toBe(
      "# BUILD SPEC\n\nAutomated Reconciliation",
    );
    expect(specBody.result.structuredContent.markdown).toContain(
      "# BUILD SPEC",
    );
  });

  it("calls scan, scan-status, and account tools", async () => {
    await handleMcpPayload(
      rpc("tools/call", {
        name: "start_scan",
        arguments: {
          keyword: "invoice reconciliation",
          miningDepth: "basic",
          timeWindow: "30d",
        },
      }),
      context,
    );
    expect(mocks.startAgentScan).toHaveBeenCalledWith(context, {
      keyword: "invoice reconciliation",
      miningDepth: "basic",
      timeWindow: "30d",
    });

    await handleMcpPayload(
      rpc("tools/call", {
        name: "get_scan_status",
        arguments: { scanId: "scan-1" },
      }),
      context,
    );
    expect(mocks.getAgentScanStatus).toHaveBeenCalledWith(context, "scan-1");

    await handleMcpPayload(
      rpc("tools/call", { name: "get_account", arguments: {} }),
      context,
    );
    expect(mocks.getAgentAccount).toHaveBeenCalledWith(context);
  });

  it("returns tool errors for invalid arguments and service failures", async () => {
    const invalid = await handleMcpPayload(
      rpc("tools/call", { name: "start_scan", arguments: { keyword: "a" } }),
      context,
    );
    const invalidBody = invalid.body as {
      result: {
        isError: boolean;
        structuredContent: { error: { code: string } };
      };
    };
    expect(invalidBody.result.isError).toBe(true);
    expect(invalidBody.result.structuredContent.error.code).toBe(
      "VALIDATION_ERROR",
    );
    expect(mocks.startAgentScan).not.toHaveBeenCalled();

    mocks.getAgentReport.mockRejectedValueOnce(
      new mocks.AgentServiceError(404, "NOT_FOUND", "Report not found"),
    );
    const missing = await handleMcpPayload(
      rpc("tools/call", {
        name: "get_report",
        arguments: { reportId: "missing" },
      }),
      context,
    );
    const missingBody = missing.body as {
      result: {
        isError: boolean;
        content: Array<{ text: string }>;
        structuredContent: { error: { code: string } };
      };
    };
    expect(missingBody.result.isError).toBe(true);
    expect(missingBody.result.content[0].text).toBe("Report not found");
    expect(missingBody.result.structuredContent.error.code).toBe("NOT_FOUND");
  });

  it("returns JSON-RPC errors for unknown tools and methods", async () => {
    const unknownTool = await handleMcpPayload(
      rpc("tools/call", { name: "delete_everything", arguments: {} }),
      context,
    );
    expect(unknownTool.body).toMatchObject({
      error: { code: -32602 },
    });

    const unknownMethod = await handleMcpPayload(
      rpc("resources/list"),
      context,
    );
    expect(unknownMethod.body).toMatchObject({
      error: { code: -32601 },
    });

    const invalidRequest = await handleMcpPayload(
      { id: 1, method: "ping" },
      context,
    );
    expect(invalidRequest.body).toMatchObject({
      error: { code: -32600 },
    });

    const emptyBatch = await handleMcpPayload([], context);
    expect(emptyBatch.status).toBe(400);
    expect(emptyBatch.body).toMatchObject({ error: { code: -32600 } });
  });
});

describe("MCP route wrapper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthorized();
  });

  it("rejects unauthenticated requests", async () => {
    mocks.requireApiKeyContext.mockResolvedValueOnce({
      ok: false as const,
      response: Response.json(
        { code: "UNAUTHORIZED", message: "Missing or invalid API key" },
        {
          status: 401,
          headers: { "WWW-Authenticate": 'Bearer realm="threddiq"' },
        },
      ),
    });

    const response = await POST(mcpRequest(rpc("ping")));

    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toBe(
      'Bearer realm="threddiq"',
    );
  });

  it("handles JSON-RPC requests and parse errors", async () => {
    const ok = await POST(mcpRequest(rpc("ping")));
    expect(ok.status).toBe(200);
    expect(ok.headers.get("mcp-protocol-version")).toBe(
      LATEST_MCP_PROTOCOL_VERSION,
    );
    await expect(ok.json()).resolves.toMatchObject({
      jsonrpc: "2.0",
      id: 1,
      result: {},
    });

    const parseError = await POST(mcpRequest("{not-json"));
    expect(parseError.status).toBe(400);
    await expect(parseError.json()).resolves.toMatchObject({
      error: { code: -32700 },
    });

    const notification = await POST(
      mcpRequest({ jsonrpc: "2.0", method: "notifications/initialized" }),
    );
    expect(notification.status).toBe(202);
    expect(await notification.text()).toBe("");
  });

  it("answers GET with 405 Method Not Allowed", async () => {
    const response = GET();
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("POST");
  });
});
