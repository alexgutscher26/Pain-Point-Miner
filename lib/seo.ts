import type { Metadata } from "next";

const DEFAULT_SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

function toAbsoluteUrl(rawUrl: string | undefined): string {
  if (!rawUrl) {
    return DEFAULT_SITE_URL;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return DEFAULT_SITE_URL;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed.replace(/\/+$/, "");
  }

  return `https://${trimmed}`.replace(/\/+$/, "");
}

export const siteConfig = {
  name: "ThreddIQ",
  description:
    "Mine real customer frustrations from Reddit to find validated SaaS ideas, then turn any idea into a tailored 16-section build spec for Cursor, Claude, or ChatGPT.",
  supportEmail: "support@threddiq.com",
  socialLinks: [
    {
      name: "X",
      handle: "@snackforcode",
      label: "ThreddIQ on X (@snackforcode)",
      href: "https://x.com/snackforcode",
    },
    {
      name: "LinkedIn",
      handle: "Alex Gutscher",
      label: "Founder Alex Gutscher on LinkedIn",
      href: "https://www.linkedin.com/in/alex-gutscher-590384208/",
    },
    {
      name: "GitHub",
      handle: "alexgutscher26/Pain-Point-Miner",
      label: "ThreddIQ source repository on GitHub",
      href: "https://github.com/alexgutscher26/Pain-Point-Miner",
    },
  ] as const,
  locale: "en_US",
  keywords: [
    "reddit pain point analysis",
    "saas idea validation",
    "market research tool",
    "customer pain points",
    "startup research",
    "reddit monitoring",
    "business idea validation",
    "market sentiment analysis",
    "reddit keyword research",
    "customer discovery tool",
    "reddit for marketers",
    "find business ideas on reddit",
    "saas idea generator",
    "saas opportunity analysis",
    "saas market research",
    "ai build spec",
    "build spec for coding agent",
    "cursor claude chatgpt prompt",
  ],
} as const;

export const siteTwitterHandle = siteConfig.socialLinks.find(
  (link) => link.name === "X",
)?.handle;

export const siteUrl = toAbsoluteUrl(
  process.env.NEXT_PUBLIC_APP_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL ??
    "https://threddiq.com",
);

// Dynamic default share card. public/og-image.png is a static copy for links
// shared while the old /og-image.png metadata was live.
const defaultShareImageUrl = constructOgImageUrl({
  title: "ThreddIQ 2.0 — Reddit Pain Points to Build Spec",
  description: siteConfig.description,
  badge: "ThreddIQ 2.0",
});

export const defaultMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteConfig.name,
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    url: siteUrl,
    images: [
      {
        url: defaultShareImageUrl,
        type: "image/png",
        width: 1200,
        height: 630,
        alt: "ThreddIQ — Reddit pain points to AI build spec",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: [defaultShareImageUrl],
    site: siteTwitterHandle,
    creator: siteTwitterHandle,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
};

export function constructOgImageUrl(options?: {
  title?: string;
  description?: string;
  badge?: string;
  category?: string;
}): string {
  const url = new URL(`${siteUrl}/og`);
  if (options?.title) url.searchParams.set("title", options.title);
  if (options?.description)
    url.searchParams.set("description", options.description);
  if (options?.badge) url.searchParams.set("badge", options.badge);
  if (options?.category) url.searchParams.set("category", options.category);
  return url.toString();
}

export function constructMetadata({
  title,
  description = siteConfig.description,
  path = "",
  ogImage,
  noIndex = false,
}: {
  title: string;
  description?: string;
  path?: string;
  ogImage?: string;
  noIndex?: boolean;
}): Metadata {
  const formattedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${siteUrl}${formattedPath === "/" ? "" : formattedPath}`;
  const resolvedOgImage =
    ogImage ||
    constructOgImageUrl({
      title,
      description,
    });

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [
        {
          url: resolvedOgImage,
          type: "image/png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteConfig.name}`,
      description,
      images: [resolvedOgImage],
      site: siteTwitterHandle,
      creator: siteTwitterHandle,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
        },
  };
}
