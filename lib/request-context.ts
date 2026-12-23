import { AsyncLocalStorage } from "node:async_hooks";

export type RequestContext = {
  /** Correlation id shared by every log line and audit event in the request/run. */
  requestId: string;
  runId?: string;
  userId?: string;
  scraperId?: string;
  workspaceId?: string;
};

const storage = new AsyncLocalStorage<RequestContext>();

/**
 * Run a function with a request-scoped correlation context. The context is
 * available to every async call inside `fn`, including pino log lines (via
 * the logger mixin) and error capture.
 */
export function runWithRequestContext<T>(
  context: RequestContext,
  fn: () => T,
): T {
  const parent = storage.getStore();
  return storage.run({ ...parent, ...context }, fn);
}

export function getRequestContext(): RequestContext | undefined {
  return storage.getStore();
}

export function getActiveRequestId(): string | undefined {
  return storage.getStore()?.requestId;
}
