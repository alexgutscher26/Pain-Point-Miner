import type { Metadata } from "next";
import { GoldMine } from "@/components/landing/GoldMine";
import { Steps } from "@/components/landing/Steps";
import { Toolkit } from "@/components/landing/Toolkit";
import { BuildSpec } from "@/components/landing/BuildSpec";
import { Opportunities } from "@/components/landing/Opportunities";
import { Stats } from "@/components/landing/Stats";
import { Pricing } from "@/components/landing/Pricing";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { TaglineReveal } from "@/components/landing/TaglineReveal";
import { FinalCTA } from "@/components/landing/FinalCTA";
import {
  constructOgImageUrl,
  siteConfig,
  siteTwitterHandle,
  siteUrl,
} from "@/lib/seo";
import { getLandingStats } from "@/lib/landing-stats";
import { FunnelPageView } from "@/components/observability/FunnelPageView";
import { OrganizationJsonLd, safeJsonLd } from "@/components/seo/json-ld";

const softwareApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: siteConfig.name,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description: siteConfig.description,
  url: siteUrl,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How does ThreddIQ source Reddit discussions without getting blocked?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We use official authenticated endpoints and rate-limited worker queues to parse public discussions compliantly and reliably without violating platform policies.",
      },
    },
    {
      "@type": "Question",
      name: "How does the AI differentiate noise and spam from real pain points?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our classification models filter out self promotion, bots, and memes, scoring only repeated workflow friction, workarounds, and explicit user struggles.",
      },
    },
    {
      "@type": "Question",
      name: "Can I export my extracted research data?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. CSV and JSON export are included on every plan. Founder Pass and Studio Master also export reports to a structured Notion page, and Studio Master adds signed outbound webhooks on scan completion.",
      },
    },
    {
      "@type": "Question",
      name: "What is the 'Build this with your agent' build spec?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "ThreddIQ 2.0 adds a tailored 16-section build spec to every idea. It includes the idea-specific entity, workflow, feature set, data model, routes, templates, AI prompts, tests, and acceptance criteria. Copy it into Cursor, Claude, ChatGPT, Codex, or Gemini, or download it as a Markdown file.",
      },
    },
    {
      "@type": "Question",
      name: "Do I need a credit card to start scanning?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. You can test your initial subreddit scans completely free without entering any billing details.",
      },
    },
  ],
};

const HOME_TITLE = "ThreddIQ 2.0 | Reddit Pain Points to AI Build Spec";
const HOME_DESCRIPTION =
  "ThreddIQ 2.0 mines Reddit for real customer pain points and buyer demand, then turns any validated idea into a tailored 16-section build spec for Cursor, Claude, or ChatGPT.";
const HOME_OG_IMAGE = constructOgImageUrl({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  badge: "2.0 · Build Spec",
  category: "Reddit Research + Build Specs",
});

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  keywords: [
    ...siteConfig.keywords,
    "software validation",
    "reddit market research",
    "founder tools 2026",
    "saas marketing reddit",
    "pain point mining",
  ],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: siteUrl,
    images: [
      {
        url: HOME_OG_IMAGE,
        type: "image/png",
        width: 1200,
        height: 630,
        alt: "ThreddIQ 2.0 — Reddit pain points to AI build spec",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [HOME_OG_IMAGE],
    site: siteTwitterHandle,
    creator: siteTwitterHandle,
  },
};

export default async function Home() {
  const stats = await getLandingStats();

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <OrganizationJsonLd />
      <script type="application/ld+json">
        {safeJsonLd(softwareApplicationJsonLd)}
      </script>
      <script type="application/ld+json">{safeJsonLd(faqJsonLd)}</script>
      <FunnelPageView event="landing_view" />
      <Header />
      <main className="flex w-full flex-col">
        <Hero painPointCount={stats.painPoints} />
        <TaglineReveal />
        <GoldMine />
        <Toolkit stats={stats} />
        <BuildSpec />
        <Opportunities />
        <Steps stats={stats} />
        <Stats stats={stats} />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
