import { NextResponse } from "next/server";
import { captureException } from "@/lib/error-tracker";

export type ApiErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "INVALID_JSON"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "TOO_MANY_REQUESTS"
  | "INTERNAL_SERVER_ERROR";

export interface ApiErrorBody {
  code: ApiErrorCode | (string & {});
  message: string;
  details?: unknown;
}

const CORRELATION_ID_HEADER = "x-correlation-id";
const REQUEST_ID_HEADER = "x-request-id";

function resolveCorrelationId(correlationId?: string) {
  if (correlationId && correlationId.trim().length > 0) {
    return correlationId.trim();
  }
  return crypto.randomUUID();
}

export function getCorrelationId(req: Request) {
  return resolveCorrelationId(
    req.headers.get(REQUEST_ID_HEADER) ??
      req.headers.get(CORRELATION_ID_HEADER) ??
      undefined,
  );
}

export function apiJson<T>(
  body: T,
  status = 200,
  correlationId?: string,
  extraHeaders?: Record<string, string>,
) {
  const id = resolveCorrelationId(correlationId);
  return NextResponse.json(body, {
    status,
    headers: {
      [CORRELATION_ID_HEADER]: id,
      [REQUEST_ID_HEADER]: id,
      ...extraHeaders,
    },
  });
}

export function apiError(
  status: number,
  code: ApiErrorBody["code"],
  message: string,
  details?: unknown,
  correlationId?: string,
  extraHeaders?: Record<string, string>,
) {
  const id = resolveCorrelationId(correlationId);
  if (status >= 500) {
    void captureException(new Error(message), {
      source: "api",
      requestId: id,
      extra: {
        status,
        code,
        ...(details !== undefined ? { details } : {}),
      },
    });
  }
  return apiJson(
    {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    } satisfies ApiErrorBody,
    status,
    id,
    extraHeaders,
  );
}
