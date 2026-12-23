import type { Instrumentation } from "next";
import { captureException } from "@/lib/error-tracker";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { logger } = await import("@/lib/logger");
    logger.info(
      { event: "server_started", runtime: process.env.NEXT_RUNTIME },
      "ThreddIQ instrumentation registered",
    );
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  await captureException(error, {
    source: "request",
    route: context.routePath,
    method: request.method,
    extra: {
      path: request.path,
      routerKind: context.routerKind,
      routeType: context.routeType,
      renderSource: context.renderSource,
    },
  });
};
