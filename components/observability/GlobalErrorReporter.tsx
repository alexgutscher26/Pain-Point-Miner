"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/client-error-reporter";

/**
 * Captures uncaught browser errors and unhandled promise rejections and sends
 * them to `/api/errors` (structured logs + configured error tracker).
 * Mount once in the root layout.
 */
export function GlobalErrorReporter() {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      const error =
        event.error instanceof Error
          ? event.error
          : new Error(event.message || "Unhandled window error");
      reportClientError(error, {
        source: "window_error",
        context: {
          filename: event.filename ? event.filename.slice(0, 200) : null,
          lineno: event.lineno ?? null,
          colno: event.colno ?? null,
        },
      });
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const error =
        reason instanceof Error
          ? reason
          : new Error(
              typeof reason === "string" && reason
                ? reason
                : "Unhandled promise rejection",
            );
      reportClientError(error, { source: "unhandled_rejection" });
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);

    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  return null;
}
