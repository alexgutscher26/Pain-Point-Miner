import { z } from "zod";
import { logger } from "@/lib/logger";
import {
  FUNNEL_EVENTS,
  sanitizeFunnelProperties,
  type FunnelEventName,
  type FunnelProperties,
  type SanitizedFunnelProperties,
} from "@/lib/analytics";

const propertyKeySchema = z
  .string()
  .min(1)
  .max(40)
  .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/);

const propertyValueSchema = z.union([
  z.string().max(200),
  z.number().finite(),
  z.boolean(),
  z.null(),
]);

export const funnelEventPayloadSchema = z
  .object({
    name: z.enum(FUNNEL_EVENTS),
    properties: z
      .record(propertyKeySchema, propertyValueSchema)
      .optional()
      .default({}),
    path: z.string().max(500).optional(),
    timestamp: z.number().int().nonnegative().optional(),
  })
  .strict();

export type FunnelEventPayload = z.infer<typeof funnelEventPayloadSchema>;

export type ParseFunnelEventResult =
  | {
      success: true;
      data: {
        name: FunnelEventName;
        properties: SanitizedFunnelProperties;
        path?: string;
        timestamp?: number;
      };
    }
  | { success: false; error: string };

/** Validate and normalize an untrusted event payload (API beacon or tests). */
export function parseFunnelEventPayload(raw: unknown): ParseFunnelEventResult {
  const parsed = funnelEventPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path?.length ? `${issue.path.join(".")}: ` : "";
    return {
      success: false,
      error: `${path}${issue?.message ?? "Invalid funnel event payload"}`,
    };
  }

  return {
    success: true,
    data: {
      name: parsed.data.name,
      properties: sanitizeFunnelProperties(parsed.data.properties),
      ...(parsed.data.path ? { path: parsed.data.path } : {}),
      ...(parsed.data.timestamp ? { timestamp: parsed.data.timestamp } : {}),
    },
  };
}

type ServerEventMeta = {
  path?: string;
  source?: string;
};

/**
 * Write a structured server-side funnel event through pino. Use this in API
 * routes, webhooks and server actions; browser components should call
 * `trackFunnelEvent` from `lib/analytics.ts`.
 */
export function trackServerFunnelEvent(
  name: FunnelEventName,
  properties?: FunnelProperties,
  meta: ServerEventMeta = {},
): void {
  try {
    const safeProperties = sanitizeFunnelProperties(properties);
    logger.info(
      {
        event: "funnel_event",
        funnelEvent: name,
        source: meta.source ?? "server",
        path: meta.path,
        properties: safeProperties,
        occurredAt: new Date().toISOString(),
      },
      `funnel event: ${name}`,
    );
  } catch {
    // Logging must never break the request path.
  }
}
