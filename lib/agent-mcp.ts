import { z } from "zod";
import type { ApiContext } from "@/lib/api-auth";
import {
  AgentServiceError,
  getAgentAccount,
  getAgentBuildSpec,
  getAgentReport,
  getAgentScanStatus,
  listAgentReports,
  startAgentScan,
} from "@/lib/agent-service";

export const MCP_SERVER_NAME = "threddiq";
export const MCP_SERVER_VERSION = "1.0.0";
export const LATEST_MCP_PROTOCOL_VERSION = "2025-06-18";
export const SUPPORTED_MCP_PROTOCOL_VERSIONS = [
  "2024-11-05",
  "2025-03-26",
  "2025-06-18",
] as const;

export type McpToolDefinition = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
};

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "list_reports",
    title: "List reports",
    description:
      "List your ThreddIQ reports with opportunity scores, status, and pain point counts. Use get_report to read a full report.",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 50,
          default: 20,
          description: "Maximum number of reports to return.",
        },
        savedOnly: {
          type: "boolean",
          description: "Only return reports saved to My Stuff.",
        },
        category: {
          type: "string",
          maxLength: 50,
          description: "Filter by saved report category.",
        },
        minScore: {
          type: "integer",
          minimum: 0,
          maximum: 100,
          description:
            "Only return reports with an opportunity score at or above this value.",
        },
        days: {
          anyOf: [
            { type: "integer", minimum: 1, maximum: 365 },
            { const: "all" },
          ],
          description:
            "Only return reports created in the last N days, or 'all'.",
        },
        status: {
          type: "string",
          enum: ["all", "completed", "running"],
          description: "Filter by latest scan status.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_report",
    title: "Get report",
    description:
      "Get one report with its pain points, validation scores, budget signals, quotes, and source links. Use get_build_spec to turn a pain point into a coding-agent build spec.",
    inputSchema: {
      type: "object",
      properties: {
        reportId: {
          type: "string",
          description:
            "Report or scan id returned by list_reports or start_scan.",
        },
      },
      required: ["reportId"],
      additionalProperties: false,
    },
  },
  {
    name: "get_build_spec",
    title: "Get build spec",
    description:
      "Generate a Markdown build spec for one pain point in a report, using the same generator as the dashboard. Omit painPointId and painPointIndex to use the top-ranked pain point.",
    inputSchema: {
      type: "object",
      properties: {
        reportId: {
          type: "string",
          description: "Report or scan id that contains the pain point.",
        },
        painPointId: {
          type: "string",
          description: "Specific pain point id from get_report.",
        },
        painPointIndex: {
          type: "integer",
          minimum: 0,
          description:
            "Zero-based index into the report's ranked pain points. Defaults to 0.",
        },
      },
      required: ["reportId"],
      additionalProperties: false,
    },
  },
  {
    name: "start_scan",
    title: "Start scan",
    description:
      "Start a new Reddit scan. This uses your plan's scan allowance/credits and runs asynchronously; poll get_scan_status with the returned scraperId. Plan limits on depth, subreddit count, and custom patterns are enforced.",
    inputSchema: {
      type: "object",
      properties: {
        keyword: {
          type: "string",
          minLength: 2,
          maxLength: 120,
          description: "Product or topic keyword to research on Reddit.",
        },
        subreddits: {
          type: "array",
          items: { type: "string" },
          maxItems: 20,
          description:
            "Optional subreddit names (for example ['saas', 'startups']). If omitted, defaults from your settings are used.",
        },
        customPatterns: {
          type: "array",
          items: { type: "string" },
          maxItems: 20,
          description:
            "Optional regex patterns to highlight. Requires a plan with custom patterns.",
        },
        miningDepth: {
          type: "string",
          enum: ["basic", "deep", "advanced", "ultra"],
          default: "basic",
          description: "Scan depth. Allowed values depend on your plan.",
        },
        timeWindow: {
          type: "string",
          enum: ["24h", "7d", "30d", "90d"],
          default: "30d",
          description: "How far back to look for Reddit posts.",
        },
        idempotencyKey: {
          type: "string",
          minLength: 8,
          maxLength: 128,
          pattern: "^[A-Za-z0-9._-]+$",
          description:
            "Optional key to make retries safe within the deduplication window.",
        },
      },
      required: ["keyword"],
      additionalProperties: false,
    },
  },
  {
    name: "get_scan_status",
    title: "Get scan status",
    description:
      "Check a scan's status, latest run, and pain point count. Poll this after start_scan until status is completed or failed, then call get_report with the same scan id.",
    inputSchema: {
      type: "object",
      properties: {
        scanId: {
          type: "string",
          description:
            "Scraper id returned by start_scan (also the report id).",
        },
      },
      required: ["scanId"],
      additionalProperties: false,
    },
  },
  {
    name: "get_account",
    title: "Get account",
    description:
      "Get your ThreddIQ plan, entitlements, and remaining monthly/purchased scan credits. Use this before start_scan to check available scans and allowed depths.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
];

const listReportsArgsSchema = z
  .object({
    limit: z.number().int().min(1).max(50).optional(),
    savedOnly: z.boolean().optional(),
    category: z.string().trim().min(1).max(50).optional(),
    minScore: z.number().int().min(0).max(100).optional(),
    days: z
      .union([z.number().int().min(1).max(365), z.literal("all")])
      .optional(),
    status: z.enum(["all", "completed", "running"]).optional(),
  })
  .strict();

const reportIdArgsSchema = z
  .object({ reportId: z.string().trim().min(1).max(200) })
  .strict();

const buildSpecArgsSchema = z
  .object({
    reportId: z.string().trim().min(1).max(200),
    painPointId: z.string().trim().min(1).max(200).optional(),
    painPointIndex: z.number().int().min(0).optional(),
  })
  .strict();

const startScanArgsSchema = z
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

const scanIdArgsSchema = z
  .object({ scanId: z.string().trim().min(1).max(200) })
  .strict();

const accountArgsSchema = z.object({}).strict();

type JsonRpcId = string | number | null;

type JsonRpcResponse = {
  jsonrpc: "2.0";
  id: JsonRpcId;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
};

export type McpHttpResult = {
  status: number;
  body?: unknown;
};

function jsonRpcError(
  id: JsonRpcId,
  code: number,
  message: string,
  data?: unknown,
): JsonRpcResponse {
  return {
    jsonrpc: "2.0",
    id,
    error: { code, message, ...(data !== undefined ? { data } : {}) },
  };
}

function jsonRpcResult(id: JsonRpcId, result: unknown): JsonRpcResponse {
  return { jsonrpc: "2.0", id, result };
}

function toolSuccess(
  structuredContent: Record<string, unknown>,
  text?: string,
) {
  return {
    content: [
      {
        type: "text",
        text: text ?? JSON.stringify(structuredContent, null, 2),
      },
    ],
    structuredContent,
  };
}

function toolError(code: string, message: string, details?: unknown) {
  return {
    isError: true,
    content: [{ type: "text", text: message }],
    structuredContent: {
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
  };
}

async function callTool(
  name: string,
  rawArgs: unknown,
  context: ApiContext,
): Promise<ReturnType<typeof toolSuccess> | ReturnType<typeof toolError>> {
  try {
    switch (name) {
      case "list_reports": {
        const args = listReportsArgsSchema.parse(rawArgs ?? {});
        const data = await listAgentReports(context, args);
        return toolSuccess(data);
      }
      case "get_report": {
        const args = reportIdArgsSchema.parse(rawArgs ?? {});
        const report = await getAgentReport(context, args.reportId);
        return toolSuccess(report as unknown as Record<string, unknown>);
      }
      case "get_build_spec": {
        const args = buildSpecArgsSchema.parse(rawArgs ?? {});
        const spec = await getAgentBuildSpec(context, args.reportId, {
          painPointId: args.painPointId,
          painPointIndex: args.painPointIndex,
        });
        return toolSuccess(
          {
            reportId: spec.reportId,
            painPointId: spec.painPointId,
            ideaTitle: spec.ideaTitle,
            blueprintLabel: spec.blueprintLabel,
            wordCount: spec.wordCount,
            markdown: spec.markdown,
          },
          spec.markdown,
        );
      }
      case "start_scan": {
        const args = startScanArgsSchema.parse(rawArgs ?? {});
        const data = await startAgentScan(context, args);
        return toolSuccess(data);
      }
      case "get_scan_status": {
        const args = scanIdArgsSchema.parse(rawArgs ?? {});
        const data = await getAgentScanStatus(context, args.scanId);
        return toolSuccess(data);
      }
      case "get_account": {
        accountArgsSchema.parse(rawArgs ?? {});
        const data = await getAgentAccount(context);
        return toolSuccess(data);
      }
      default:
        return toolError("UNKNOWN_TOOL", `Unknown tool: ${name}`);
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return toolError(
        "VALIDATION_ERROR",
        "Invalid tool arguments",
        error.flatten(),
      );
    }
    if (error instanceof AgentServiceError) {
      return toolError(error.code, error.message, error.details);
    }
    console.error(`MCP tool ${name} error:`, error);
    return toolError("INTERNAL_SERVER_ERROR", "Internal Server Error");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

async function processSingleMessage(
  rawMessage: unknown,
  context: ApiContext,
): Promise<JsonRpcResponse | null> {
  if (!isRecord(rawMessage)) {
    return jsonRpcError(null, -32600, "Invalid Request");
  }

  const hasId = Object.prototype.hasOwnProperty.call(rawMessage, "id");
  const rawId = rawMessage.id;
  if (
    hasId &&
    rawId !== null &&
    typeof rawId !== "string" &&
    typeof rawId !== "number"
  ) {
    return jsonRpcError(
      null,
      -32600,
      "Invalid Request: id must be a string, number, or null",
    );
  }
  const id: JsonRpcId = hasId ? (rawId as JsonRpcId) : null;

  if (rawMessage.jsonrpc !== "2.0" || typeof rawMessage.method !== "string") {
    return jsonRpcError(hasId ? id : null, -32600, "Invalid Request");
  }

  const method = rawMessage.method;
  const params = rawMessage.params;

  // JSON-RPC notifications get no response body (HTTP 202).
  if (!hasId) {
    if (method.startsWith("notifications/")) {
      return null;
    }
    // Unknown notification is ignored per JSON-RPC 2.0.
    return null;
  }

  if (method === "initialize") {
    const requestedVersion =
      isRecord(params) && typeof params.protocolVersion === "string"
        ? params.protocolVersion
        : null;
    const protocolVersion =
      requestedVersion &&
      (SUPPORTED_MCP_PROTOCOL_VERSIONS as readonly string[]).includes(
        requestedVersion,
      )
        ? requestedVersion
        : LATEST_MCP_PROTOCOL_VERSION;

    return jsonRpcResult(id, {
      protocolVersion,
      capabilities: {
        tools: { listChanged: false },
      },
      serverInfo: {
        name: MCP_SERVER_NAME,
        version: MCP_SERVER_VERSION,
      },
      instructions:
        "ThreddIQ exposes Reddit pain-point research reports. Call get_account to check plan credits, list_reports/get_report to read existing research, get_build_spec to turn a pain point into a coding-agent build spec, and start_scan then get_scan_status to run a new scan. Scan results and limits follow the account plan.",
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "notifications/initialized") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: MCP_TOOLS });
  }

  if (method === "tools/call") {
    if (!isRecord(params) || typeof params.name !== "string") {
      return jsonRpcError(id, -32602, "Invalid params: tool name is required");
    }
    const toolName = params.name;
    const knownTool = MCP_TOOLS.some((tool) => tool.name === toolName);
    if (!knownTool) {
      return jsonRpcError(id, -32602, `Unknown tool: ${toolName}`);
    }
    const toolResult = await callTool(toolName, params.arguments, context);
    return jsonRpcResult(id, toolResult);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}

export async function handleMcpPayload(
  payload: unknown,
  context: ApiContext,
): Promise<McpHttpResult> {
  if (Array.isArray(payload)) {
    if (payload.length === 0) {
      return {
        status: 400,
        body: jsonRpcError(null, -32600, "Invalid Request: empty batch"),
      };
    }
    const responses: JsonRpcResponse[] = [];
    for (const message of payload) {
      const response = await processSingleMessage(message, context);
      if (response) responses.push(response);
    }
    if (responses.length === 0) {
      return { status: 202 };
    }
    return { status: 200, body: responses };
  }

  const response = await processSingleMessage(payload, context);
  if (!response) {
    return { status: 202 };
  }
  return { status: 200, body: response };
}
