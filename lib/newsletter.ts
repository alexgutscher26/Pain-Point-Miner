export const NEWSLETTER_SOURCES = [
  "blog",
  "niches",
  "resources",
  "free-tools",
] as const;

export type NewsletterSource = (typeof NEWSLETTER_SOURCES)[number];

export const NEWSLETTER_PROMISE =
  "One email each week with the top pain points from Reddit, new pre-mined niche ideas, and product updates.";

export const NEWSLETTER_CONSENT =
  "By subscribing, you agree to receive the weekly ThreddIQ digest and occasional product updates by email. You can unsubscribe at any time with the link in each email or by contacting support@threddiq.com.";

export const NEWSLETTER_SUCCESS_TITLE = "You're on the list.";

export const NEWSLETTER_SUCCESS_MESSAGE =
  "Watch your inbox for the next weekly ThreddIQ digest. You can unsubscribe at any time.";

export const NEWSLETTER_ERROR_DEFAULT =
  "Could not subscribe right now. Try again soon.";

export const NEWSLETTER_ERROR_NETWORK =
  "Could not subscribe right now. Check your connection and try again.";
