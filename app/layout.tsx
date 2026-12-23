import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { defaultMetadata } from "@/lib/seo";

import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/next";
import { CookieConsentBanner } from "@/components/ui/cookie-consent-banner";
import { GlobalErrorReporter } from "@/components/observability/GlobalErrorReporter";
import { AttributionCapture } from "@/components/observability/AttributionCapture";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = defaultMetadata;

// Vercel Web Analytics script is served only on Vercel. Local production
// servers skip it to avoid a 404 console error during Lighthouse runs.
const shouldLoadVercelAnalytics = Boolean(
  process.env.VERCEL || process.env.NEXT_PUBLIC_VERCEL_ENV,
);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable)}>
      <head>
        {/* Preload the display font used by hero headings to improve LCP. */}
        <link
          rel="preload"
          href="/fonts/satoshi-500.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {/* Automatically clean up any stale development service workers */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(registrations) {
                  for(let registration of registrations) {
                    registration.unregister();
                  }
                });
                if (window.caches) {
                  caches.keys().then(function(names) {
                    for (let name of names) caches.delete(name);
                  });
                }
              }
            `,
          }}
        />
      </head>
      <body className={`${geistMono.variable} antialiased`}>
        <GlobalErrorReporter />
        <AttributionCapture />
        <Toaster />
        {shouldLoadVercelAnalytics ? <Analytics /> : null}
        <CookieConsentBanner />
        {children}
      </body>
    </html>
  );
}
