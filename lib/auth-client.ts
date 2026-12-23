import { createAuthClient } from "better-auth/react";
import {
  lastLoginMethodClient,
  oneTimeTokenClient,
  usernameClient,
} from "better-auth/client/plugins";
import { sentinelClient } from "@better-auth/infra/client";
import { stripeClient } from "@better-auth/stripe/client";

// Sentinel is only enabled server-side when BETTER_AUTH_API_URL is set.
// Mirror that check on the client to avoid "Identify request failed" errors
// when the sentinel API is not configured.
const sentinelApiUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_API_URL;
const sentinelApiKey = process.env.NEXT_PUBLIC_BETTER_AUTH_API_KEY;
// Pass a project-scoped identifyUrl (e.g. https://kv.better-auth.com/api/v1/projects/{id})
// because @better-auth/infra cannot read BETTER_AUTH_KV_URL in browser bundles.
const sentinelIdentifyUrl = (
  process.env.NEXT_PUBLIC_BETTER_AUTH_IDENTIFY_URL ||
  process.env.NEXT_PUBLIC_BETTER_AUTH_KV_URL
)?.trim();
const hasValidIdentifyUrl = Boolean(
  sentinelIdentifyUrl && /^https?:\/\//i.test(sentinelIdentifyUrl),
);
const isLocalHost =
  process.env.NODE_ENV === "production" &&
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname);
const sentinelEnabled =
  !isLocalHost &&
  Boolean(sentinelApiUrl && /^https?:\/\//i.test(sentinelApiUrl)) &&
  Boolean(sentinelApiKey);

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [
    oneTimeTokenClient(),
    usernameClient(),
    lastLoginMethodClient(),
    ...(sentinelEnabled
      ? [
          sentinelClient(
            hasValidIdentifyUrl
              ? { identifyUrl: sentinelIdentifyUrl }
              : undefined,
          ),
        ]
      : []),
    stripeClient(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
