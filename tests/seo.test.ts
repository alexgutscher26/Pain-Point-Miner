import type { Metadata } from "next";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import sitemap from "@/app/sitemap";
import { metadata as homeMetadata } from "@/app/page";
import { metadata as sampleReportMetadata } from "@/app/sample-report/page";
import { metadata as blogMetadata } from "@/app/blog/page";
import { metadata as blogPostMetadata } from "@/app/blog/desperation-score-explained/page";
import { metadata as pricingMetadata } from "@/app/pricing/page";
import { metadata as nichesMetadata } from "@/app/niches/page";
import { metadata as resourcesMetadata } from "@/app/resources/page";
import { metadata as caseStudiesMetadata } from "@/app/case-studies/page";
import { metadata as termsMetadata } from "@/app/terms/page";
import { metadata as privacyMetadata } from "@/app/privacy/page";
import { metadata as docsMetadata } from "@/app/docs/page";
import { generateMetadata as resourceMetadata } from "@/app/resources/[slug]/page";
import { generateMetadata as freeToolMetadata } from "@/app/free-tools/[slug]/page";
import { generateMetadata as nicheMetadata } from "@/app/niches/[slug]/page";
import { generateMetadata as featureMetadata } from "@/app/features/[slug]/page";
import robots from "@/app/robots";
import {
  constructMetadata,
  constructOgImageUrl,
  defaultMetadata,
  siteConfig,
  siteUrl,
} from "@/lib/seo";
import { OrganizationJsonLd, safeJsonLd } from "@/components/seo/json-ld";

function imageUrl(images: unknown): string {
  const first = Array.isArray(images) ? images[0] : images;
  if (!first) return "";
  if (typeof first === "string") return first;
  if (first instanceof URL) return first.toString();
  if (typeof first === "object" && "url" in first) {
    return String((first as { url?: unknown }).url ?? "");
  }
  return "";
}

function ogImage(meta: Metadata): string {
  return imageUrl(meta.openGraph?.images);
}

function twitterImage(meta: Metadata): string {
  const twitter = meta.twitter as { images?: unknown } | null | undefined;
  return imageUrl(twitter?.images);
}

function titleText(meta: Metadata): string {
  if (typeof meta.title === "string") return meta.title;
  if (meta.title && typeof meta.title === "object") {
    const title = meta.title as { absolute?: string | URL };
    return String(title.absolute ?? "");
  }
  return "";
}

describe("SEO System", () => {
  it("generates a comprehensive dynamic sitemap covering all core public sections", () => {
    const map = sitemap();

    expect(Array.isArray(map)).toBe(true);
    expect(map.length).toBeGreaterThanOrEqual(35);

    const urls = map.map((entry) => entry.url);

    // Core static pages
    expect(urls).toContain(siteUrl);
    expect(urls).toContain(`${siteUrl}/blog`);
    expect(urls).toContain(`${siteUrl}/docs`);
    expect(urls).toContain(`${siteUrl}/case-studies`);
    expect(urls).toContain(`${siteUrl}/niches`);
    expect(urls).toContain(`${siteUrl}/free-tools`);
    expect(urls).toContain(`${siteUrl}/resources`);
    expect(urls).toContain(`${siteUrl}/privacy`);
    expect(urls).toContain(`${siteUrl}/terms`);

    // Features
    expect(urls).toContain(`${siteUrl}/features/pain-point-mining`);
    expect(urls).toContain(`${siteUrl}/features/idea-validation`);
    expect(urls).toContain(`${siteUrl}/features/sentiment-analysis`);

    // Niches
    expect(urls).toContain(`${siteUrl}/niches/shopify-stores`);

    // Blog
    expect(urls).toContain(`${siteUrl}/blog/how-to-validate-saas-idea-reddit`);
    expect(urls).toContain(`${siteUrl}/blog/reddit-vs-interviews-vs-surveys`);

    // Free tools & resources
    expect(urls).toContain(`${siteUrl}/free-tools/pain-point-miner`);
    expect(urls).toContain(`${siteUrl}/resources/best-subreddits-by-industry`);
  });

  it("configures robots.txt with correct allow and disallow directives", () => {
    const robotRules = robots();

    expect(robotRules.sitemap).toBe(`${siteUrl}/sitemap.xml`);
    const rules = Array.isArray(robotRules.rules)
      ? robotRules.rules[0]
      : robotRules.rules;

    expect(rules?.allow).toEqual(["/", "/og", "/api/og"]);
    expect(rules?.disallow).toContain("/dashboard/");
    expect(rules?.disallow).toContain("/api/");
    expect(rules?.disallow).toContain("/onboarding/");
  });

  it("constructs accurate OpenGraph URLs with query parameters", () => {
    const ogUrl = constructOgImageUrl({
      title: "Test Feature",
      description: "Test Description",
      badge: "Feature",
      category: "Intelligence",
    });

    expect(ogUrl).toContain("/og?");
    expect(new URL(ogUrl).pathname).toBe("/og");
    expect(ogUrl).toContain("title=Test+Feature");
    expect(ogUrl).toContain("description=Test+Description");
    expect(ogUrl).toContain("badge=Feature");
    expect(ogUrl).toContain("category=Intelligence");
  });

  it("constructs canonical metadata and social openGraph tags", () => {
    const meta = constructMetadata({
      title: "AI Pain Point Mining",
      description: "Scan thousands of communities",
      path: "/features/pain-point-mining",
    });

    expect(meta.title).toBe("AI Pain Point Mining");
    expect(meta.description).toBe("Scan thousands of communities");
    expect(meta.alternates?.canonical).toBe(
      `${siteUrl}/features/pain-point-mining`,
    );
    expect(meta.openGraph?.title).toBe(
      `AI Pain Point Mining | ${siteConfig.name}`,
    );
    expect(meta.openGraph?.url).toBe(`${siteUrl}/features/pain-point-mining`);
    expect((meta.twitter as { card?: string })?.card).toBe(
      "summary_large_image",
    );
  });

  it("uses the dynamic /og card and 2.0 build-spec copy for the homepage and sample report", () => {
    for (const meta of [homeMetadata, sampleReportMetadata]) {
      expect(new URL(ogImage(meta)).pathname).toBe("/og");
      expect(ogImage(meta)).not.toContain("og-image.png");
    }

    expect(titleText(homeMetadata)).toContain("ThreddIQ 2.0");
    expect(titleText(homeMetadata)).toMatch(/build spec/i);
    expect(homeMetadata.description).toContain("ThreddIQ 2.0");
    expect(homeMetadata.description).toMatch(/build spec/i);
    expect(titleText(sampleReportMetadata)).toBe(
      "Sample Report | ThreddIQ 2.0",
    );
  });

  it("gives shared links a preview image across public pages", async () => {
    const publicPages: Array<[string, Metadata, string]> = [
      ["default", defaultMetadata, "/"],
      ["home", homeMetadata, "/"],
      ["sample report", sampleReportMetadata, "/sample-report"],
      ["pricing", pricingMetadata, "/pricing"],
      ["blog index", blogMetadata, "/blog"],
      ["blog post", blogPostMetadata, "/blog/desperation-score-explained"],
      ["docs", docsMetadata, "/docs"],
      ["niches", nichesMetadata, "/niches"],
      ["resources", resourcesMetadata, "/resources"],
      ["case studies", caseStudiesMetadata, "/case-studies"],
      ["terms", termsMetadata, "/terms"],
      ["privacy", privacyMetadata, "/privacy"],
      [
        "resource detail",
        await resourceMetadata({
          params: { slug: "best-subreddits-by-industry" },
        }),
        "/resources/best-subreddits-by-industry",
      ],
      [
        "free tool",
        await freeToolMetadata({ params: { slug: "pain-point-miner" } }),
        "/free-tools/pain-point-miner",
      ],
      [
        "niche detail",
        await nicheMetadata({
          params: Promise.resolve({ slug: "shopify-stores" }),
        }),
        "/niches/shopify-stores",
      ],
      [
        "feature detail",
        await featureMetadata({ params: { slug: "pain-point-mining" } }),
        "/features/pain-point-mining",
      ],
    ];

    for (const [name, meta, path] of publicPages) {
      const image = ogImage(meta);
      const parsed = new URL(image);
      expect(parsed.origin, `${name} og:image origin`).toBe(siteUrl);
      expect(parsed.pathname, `${name} og:image path`).toBe("/og");
      expect(
        parsed.searchParams.get("title"),
        `${name} og:image title`,
      ).toBeTruthy();
      expect(twitterImage(meta), `${name} twitter:image`).toBe(image);
      expect(image, `${name} legacy og-image.png`).not.toContain(
        "og-image.png",
      );
      if (name !== "default") {
        expect(meta.openGraph?.url, `${name} og:url`).toBe(
          `${siteUrl}${path === "/" ? "" : path}`,
        );
      }
    }

    expect(ogImage(pricingMetadata)).toContain("title=ThreddIQ");
  });

  it("uses one support email and social profile list in config and JSON-LD", () => {
    expect(siteConfig.supportEmail).toBe("support@threddiq.com");
    expect(siteConfig.socialLinks.map((link) => link.href)).toEqual([
      "https://x.com/snackforcode",
      "https://www.linkedin.com/in/alex-gutscher-590384208/",
      "https://github.com/alexgutscher26/Pain-Point-Miner",
    ]);

    const html = renderToStaticMarkup(createElement(OrganizationJsonLd));
    const match = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    );
    expect(match).not.toBeNull();
    const schema = JSON.parse(match?.[1] ?? "{}");
    expect(schema.contactPoint.email).toBe(siteConfig.supportEmail);
    expect(schema.sameAs).toEqual(
      siteConfig.socialLinks.map((link) => link.href),
    );
    expect(homeMetadata.twitter).toEqual(
      expect.objectContaining({
        site: "@snackforcode",
        creator: "@snackforcode",
      }),
    );
  });

  it("sanitizes JSON-LD script content against HTML injection", () => {
    const payload = {
      title: "</script><script>alert('xss')</script>",
      html: "<b>Bold & Strong</b>",
    };

    const sanitized = safeJsonLd(payload);
    expect(sanitized).not.toContain("</script>");
    expect(sanitized).toContain("\\u003c/script\\u003e");
    expect(sanitized).toContain("\\u0026");
  });
});
