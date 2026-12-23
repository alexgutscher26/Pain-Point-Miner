"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Flame,
  Link2,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { trackFunnelEvent } from "@/lib/analytics";
import { GridSection, iconTile, secondaryBtn } from "./primitives";

const INDEX_ROWS = [
  {
    sub: "r/sales",
    niche: "HubSpot pricing tier jump",
    density: 94,
    growth: "+42%",
  },
  {
    sub: "r/SaaS",
    niche: "Stripe custom invoicing sync",
    density: 89,
    growth: "+28%",
  },
  {
    sub: "r/indiehackers",
    niche: "Ahrefs high base seat cost",
    density: 86,
    growth: "+19%",
  },
];

const FILTER_ROWS = [
  {
    sub: "r/SaaS",
    text: "\u201cCheck out my new tool \u2014 50% off for the first 100 users\u201d",
    status: "Filtered",
    reason: "Self-promotion",
    kept: false,
  },
  {
    sub: "r/startups",
    text: "Meme thread about founders waking up at 5 AM",
    status: "Filtered",
    reason: "Meme",
    kept: false,
  },
  {
    sub: "r/sales",
    text: "\u201cHubSpot just hiked our tier by $600/month\u201d",
    status: "Kept",
    reason: "Churn signal \u00b7 94%",
    kept: true,
  },
];

const NOTES = [
  {
    icon: Radar,
    tint: "bg-orange-400 text-neutral-900",
    link: "text-orange-700",
    title: "Thread clustering",
    desc: "Automated thread clustering across monitored subreddits.",
  },
  {
    icon: ShieldCheck,
    tint: "bg-blue-400 text-blue-900",
    link: "text-blue-700",
    title: "Noise filtering",
    desc: "Filters out bots, memes, and vendor self-promotions.",
  },
  {
    icon: Link2,
    tint: "bg-green-400 text-green-900",
    link: "text-green-700",
    title: "Verified permalinks",
    desc: "Verified permalinks to original discussions.",
  },
];

export function GoldMine() {
  const [activeCol, setActiveCol] = useState(0);

  return (
    <GridSection id="mining" innerClassName="scroll-mt-14 pt-10 pb-10 sm:pt-20">
      {/* Chapter header */}
      <div className="flex flex-col px-4 sm:px-10">
        <div className="flex items-center gap-2">
          <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
            <Flame className="size-2.5" strokeWidth={2.5} />
          </span>
          <span className="text-xs font-medium text-neutral-600">
            ThreddIQ Mining
          </span>
        </div>
        <h2 className="font-display mt-3 max-w-lg text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
          Where real buyers explain why they&apos;re leaving competitors
        </h2>
        <p className="mt-3 max-w-xl text-base text-pretty text-neutral-600 sm:text-lg">
          Reddit isn&apos;t just forum discussions—it is the world&apos;s most
          candid repository of user frustration, workarounds, and unfulfilled
          software requests.
        </p>
        <div className="mt-8">
          <Link
            href="/sign-up?next=%2Fdashboard%2Fsearch"
            onClick={() =>
              trackFunnelEvent("cta_clicked", {
                location: "goldmine",
                target: "sign_up",
              })
            }
            className={secondaryBtn}
          >
            Test this scanner live
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Visual + feature tabs */}
      <div className="border-hairline mt-10 border-y bg-neutral-50 sm:mt-20">
        <div className="flex min-h-[320px] items-center justify-center overflow-hidden px-4 py-8 sm:px-8">
          <div className="w-full max-w-[760px]">
            {activeCol === 0 && <ClusterPanel />}
            {activeCol === 1 && <FilterPanel />}
            {activeCol === 2 && <PermalinkPanel />}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Mining features"
          className="mx-auto grid w-full max-w-[800px] grid-cols-1 gap-x-10 gap-y-8 px-8 py-8 sm:grid-cols-3 sm:px-4"
        >
          {NOTES.map((note, idx) => (
            <button
              key={note.title}
              type="button"
              role="tab"
              aria-selected={activeCol === idx}
              onClick={() => setActiveCol(idx)}
              className={cn(
                "group relative flex cursor-pointer flex-col pr-2 pl-6 text-left text-sm transition-colors duration-300",
                activeCol === idx
                  ? "text-neutral-900"
                  : "text-neutral-600 hover:text-neutral-900",
              )}
            >
              <span
                className={cn(
                  "absolute top-0 -left-px h-full w-px",
                  activeCol === idx ? "bg-[#c2410c]" : "bg-neutral-200",
                )}
              />
              <span className={cn(iconTile, note.tint)}>
                <note.icon className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="mt-2 font-medium">{note.title}</span>
              <span className="mt-2.5 text-neutral-600">{note.desc}</span>
              <span
                className={cn(
                  "mt-3.5 inline-flex items-center gap-1 font-medium",
                  note.link,
                )}
              >
                Learn more
                <ArrowRight className="size-3.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </GridSection>
  );
}

function ClusterPanel() {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <span className="text-sm font-medium text-neutral-900">
          Live community frustration index
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-600">
          <span className="size-1.5 animate-pulse rounded-full bg-[#1c6b30]" />
          Real-time scan
        </span>
      </div>

      <div className="space-y-3">
        {INDEX_ROWS.map((row) => (
          <div
            key={row.niche}
            className="rounded-lg border border-neutral-200 bg-neutral-50 p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-neutral-600">
                  {row.sub}
                </span>
                <span className="truncate text-sm font-medium text-neutral-900">
                  {row.niche}
                </span>
              </div>
              <div className="flex shrink-0 items-baseline gap-2 font-mono">
                <span className="text-sm font-medium text-[#c2410c]">
                  {row.density}%
                </span>
                <span className="text-xs text-[#1c6b30]">{row.growth}</span>
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-neutral-200 ring-inset">
              <div
                className="h-full rounded-full bg-[#c2410c]"
                style={{ width: `${row.density}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-neutral-600">
        Frustration density scored on emotional urgency, workaround frequency,
        and budget mentions.
      </p>
    </div>
  );
}

function FilterPanel() {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <span className="text-sm font-medium text-neutral-900">
          Noise filter
        </span>
        <span className="font-mono text-[11px] tracking-[0.1em] text-neutral-600 uppercase">
          Raw thread → classified
        </span>
      </div>
      <div className="space-y-2.5">
        {FILTER_ROWS.map((row) => (
          <div
            key={row.text}
            className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3.5"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="shrink-0 rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-neutral-600">
                {row.sub}
              </span>
              <span className="truncate text-sm text-neutral-700">
                {row.text}
              </span>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap",
                row.kept
                  ? "bg-[#e8f5ec] text-[#1c6e30]"
                  : "bg-neutral-200/70 text-neutral-600",
              )}
            >
              {row.status} · {row.reason}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-neutral-600">
        Classification models remove self-promotion and memes before scoring.
      </p>
    </div>
  );
}

function PermalinkPanel() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col">
      <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
        <div className="mb-2 font-mono text-[11px] tracking-[0.12em] text-neutral-600 uppercase">
          Raw user quote
        </div>
        <p className="text-sm leading-relaxed text-neutral-600 italic">
          &ldquo;I waste 4 hours every Friday copying screenshots across 5
          dashboards for client decks.&rdquo;
        </p>
      </div>

      <div className="relative z-10 mx-auto -my-2.5 flex size-7 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-xs">
        <ArrowDown className="size-3.5" />
      </div>

      <div className="rounded-xl bg-neutral-900 p-5 text-white shadow-xs">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] tracking-[0.12em] text-orange-300 uppercase">
            Extracted landing page headline
          </span>
          <span className="rounded-full bg-[#5cff80]/10 px-2 py-0.5 text-[11px] font-medium text-[#5cff80]">
            High conversion
          </span>
        </div>
        <p className="text-[15px] leading-snug font-medium text-white">
          &ldquo;Automated agency KPI slides delivered to your inbox before
          Friday 5 PM.&rdquo;
        </p>
        <p className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-3 font-mono text-[11px] text-neutral-400">
          <Link2 className="size-3" />
          reddit.com/r/productivity/comments/…
        </p>
      </div>
    </div>
  );
}
