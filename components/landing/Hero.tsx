"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, Search } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { trackFunnelEvent } from "@/lib/analytics";
import { GridSection } from "./primitives";
import { ProductShowcase } from "./InteractiveDemo";
import { TrackedLink } from "@/components/observability/TrackedLink";

const SEARCH_DRAFT_STORAGE_KEY = "threddiq-search-draft-v1";

const QUICK_TAGS = [
  { label: "HubSpot Churn", query: "hubspot alternative pricing" },
  {
    label: "Stripe Billing Gaps",
    query: "stripe invoice reconciliation custom",
  },
  { label: "Ahrefs Price Jump", query: "ahrefs too expensive rank tracker" },
  { label: "Notion Lag", query: "notion slow database offline" },
];

const REASSURANCE = [
  "1 free sample scan (no credit card)",
  "14-day 100% money-back guarantee",
  "Direct Reddit thread permalinks",
  "Build spec with every idea",
];

const PROOF_BADGES = [
  {
    href: "https://www.producthunt.com/products/threddiq?embed=true",
    src: "https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1108630&theme=light",
    alt: "ThreddIQ | Product Hunt",
    width: 130,
  },
  {
    href: "https://startupdirectory.net",
    src: "https://startupdirectory.net/badge/featured-light.svg",
    alt: "Featured on Startup Directory",
    width: 100,
  },
  {
    href: "https://findly.tools/threddiq",
    src: "https://findly.tools/badges/findly-tools-badge-light.svg",
    alt: "Featured on Findly",
    width: 90,
  },
];

export function Hero({ painPointCount }: { painPointCount: number }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [keyword, setKeyword] = useState("");

  const executeSearch = (queryText: string) => {
    const query = queryText.trim();
    if (!query) return;

    trackFunnelEvent("cta_clicked", {
      location: "hero_scan",
      query: query.slice(0, 80),
    });

    try {
      localStorage.setItem(
        SEARCH_DRAFT_STORAGE_KEY,
        JSON.stringify({
          keyword: query,
          subreddits: "",
          customPatterns: "",
          miningDepth: "basic",
          savedAt: new Date().toISOString(),
        }),
      );
    } catch {
      // Continue without draft persistence
    }

    if (session) {
      router.push("/dashboard/search");
    } else {
      router.push("/sign-up?next=%2Fdashboard%2Fsearch");
    }
  };

  const handleHeroSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    executeSearch(keyword);
  };

  return (
    <>
      {/* Hero */}
      <GridSection
        className="border-b-0"
        overlay={
          <div
            aria-hidden
            className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[620px]"
          />
        }
      >
        <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-16 pb-20 text-center sm:px-12">
          <Link
            href="/#build-spec"
            className="group animate-slide-up-fade mb-3 flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50/70 px-2 py-1.5 pr-3 text-xs font-medium text-neutral-800 transition-colors hover:bg-orange-50"
          >
            <span className="rounded-full bg-[#c2410c] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-white uppercase">
              New
            </span>
            <span>ThreddIQ 2.0 · Build specs for your AI coding agent</span>
            <ArrowUpRight className="size-3 text-neutral-600" />
          </Link>
          <a
            href="/pricing"
            className="group animate-slide-up-fade flex divide-x divide-neutral-300 rounded-full border border-neutral-300 bg-white text-xs font-medium drop-shadow-xs transition-colors duration-75 hover:bg-neutral-50"
          >
            <span className="py-1.5 pr-2.5 pl-4 text-neutral-800">
              <strong className="font-semibold">
                {painPointCount.toLocaleString("en-US")}
              </strong>{" "}
              pain points mined
            </span>
            <span className="flex items-center gap-1.5 p-1.5 pl-2.5 text-neutral-500">
              <span className="hidden sm:block">Learn more</span>
              <span className="rounded-full bg-neutral-100 p-0.5">
                <ArrowUpRight className="size-3 text-neutral-700" />
              </span>
            </span>
          </a>

          <h1
            className="animate-slide-up-fade font-display mt-5 max-w-[840px] text-center text-4xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-5xl"
            style={{ animationDelay: "100ms" }}
          >
            Find what your competitors&apos; customers hate—and build what
            they&apos;ll pay for.
          </h1>

          <p
            className="animate-slide-up-fade mt-5 max-w-2xl text-base text-pretty text-neutral-600 sm:text-xl"
            style={{ animationDelay: "200ms" }}
          >
            Stop guessing your next roadmap item or marketing angle. ThreddIQ
            mines unfiltered Reddit complaints to surface verified churn
            signals, pricing willingness, and exact customer words. New in 2.0:
            turn any validated idea into a build spec for your AI coding agent.
          </p>

          {/* Search */}
          <form
            onSubmit={handleHeroSubmit}
            className="mt-8 flex w-full max-w-[560px] flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="Search competitor, niche, or pain point..."
                aria-label="Search competitor, niche, or pain point"
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white pr-4 pl-10 text-sm text-neutral-900 shadow-xs transition-all placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200 focus:outline-none"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="h-10 shrink-0 cursor-pointer rounded-lg border border-black bg-black px-5 text-sm font-medium whitespace-nowrap text-white shadow-xs transition-all hover:bg-neutral-800 hover:ring-4 hover:ring-neutral-200"
            >
              Scan live signals
            </button>
          </form>

          {/* Trending scans */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs">
            <span className="text-neutral-500">Trending scans:</span>
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => {
                  setKeyword(tag.query);
                  executeSearch(tag.query);
                }}
                className="cursor-pointer rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-50"
              >
                {tag.label}
              </button>
            ))}
          </div>

          <TrackedLink
            href="/sample-report"
            event="cta_clicked"
            properties={{ location: "hero", target: "sample_report" }}
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-[#c2410c]"
          >
            Not ready to scan? See a sample report
            <ArrowUpRight className="size-3" />
          </TrackedLink>

          {/* Reassurance */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-500">
            {REASSURANCE.map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-[#1c6b30]" strokeWidth={2.5} />
                {item}
              </span>
            ))}
          </div>
        </div>
      </GridSection>

      {/* Product band with notch tabs and framed window */}
      <GridSection className="bg-neutral-100">
        <ProductShowcase />
      </GridSection>

      {/* Proof strip */}
      <GridSection>
        <p className="border-b border-[#e5e5e5] px-4 py-4 text-center text-sm leading-5 font-medium text-balance text-neutral-700">
          Trusted by founders and product leaders on
        </p>
        <div className="grid grid-cols-1 divide-y divide-[#e5e5e5] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {PROOF_BADGES.map((badge) => (
            <a
              key={badge.alt}
              href={badge.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-20 items-center justify-center px-4"
            >
              <img
                suppressHydrationWarning
                alt={badge.alt}
                width={badge.width}
                height={28}
                src={badge.src}
                loading="lazy"
                decoding="async"
                className="h-7 w-auto opacity-90 transition-opacity group-hover:opacity-100"
              />
            </a>
          ))}
        </div>
      </GridSection>
    </>
  );
}
