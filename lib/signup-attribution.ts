import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import {
  attributionEventProperties,
  attributionToUserFields,
  parseAttributionCookieHeader,
  type SignupAttribution,
} from "@/lib/attribution";
import { trackServerFunnelEvent } from "@/lib/funnel";

/**
 * Persist first-touch UTM/referrer data from the attribution cookie on the
 * newly created user record. Never throws so signup is not blocked.
 */
export async function recordSignupAttribution(
  userId: string,
  cookieHeader: string | null | undefined,
): Promise<SignupAttribution | null> {
  const attribution = parseAttributionCookieHeader(cookieHeader);
  if (!attribution) return null;

  try {
    await db
      .update(user)
      .set({
        ...attributionToUserFields(attribution),
        updatedAt: new Date(),
      })
      .where(eq(user.id, userId));
  } catch (error) {
    console.error("[Attribution] Failed to store signup attribution:", error);
  }

  return attribution;
}

/**
 * Email signups emit signup_completed in the browser. OAuth signups redirect
 * away from the app, so emit their completion event after the callback creates
 * the user.
 */
export function trackOAuthSignupCompleted(
  path: string | null | undefined,
  attribution: SignupAttribution | null,
  providerId?: string | null,
): void {
  if (!path?.startsWith("/callback/")) return;

  const explicitProvider = providerId?.trim();
  const pathSegment = path.split("/").filter(Boolean).pop();
  const provider =
    explicitProvider ||
    (pathSegment && !pathSegment.startsWith(":") ? pathSegment : "social");
  trackServerFunnelEvent(
    "signup_completed",
    {
      method: provider,
      ...attributionEventProperties(attribution),
    },
    { path, source: "auth" },
  );
}
