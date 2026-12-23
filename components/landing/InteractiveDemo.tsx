"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  DollarSign,
  Flame,
  Layers,
  Quote,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoIcon } from "@/components/Logo";

interface SignalPreset {
  id: string;
  name: string;
  dot: string;
  category: string;
  subreddit: string;
  author: string;
  upvotes: string;
  timeAgo: string;
  title: string;
  rawComment: string;
  highlightPhrase: string;
  insight: {
    opportunityTitle: string;
    opportunityScore: number;
    competitorFlaw: string;
    willingnessToPay: string;
    marketingHook: string;
    targetBuyer: string;
  };
}

const PRESETS: SignalPreset[] = [
  {
    id: "hubspot",
    name: "HubSpot",
    dot: "#c2410c",
    category: "CRM & Automation",
    subreddit: "r/sales",
    author: "u/growth_vp_dan",
    upvotes: "1.8k",
    timeAgo: "2 days ago",
    title:
      "HubSpot just hiked our tier by $600/month for 3 basic email sequences",
    rawComment:
      "We just crossed 2,000 contacts and HubSpot automatically kicked us into their Professional tier which is an extra $600/month. We literally only need 3 automated outbound sequences and pipeline stages. I would cancel today and pay $79/mo for a lightweight sales pipeline that connects to Google Workspace without enterprise bloat.",
    highlightPhrase:
      "I would cancel today and pay $79/mo for a lightweight sales pipeline",
    insight: {
      opportunityTitle: "Unbundled Lightweight Sales CRM",
      opportunityScore: 96,
      competitorFlaw:
        "Forced tier upgrades with 80% unused enterprise features",
      willingnessToPay: "$79 / month (Explicit budget committed)",
      marketingHook:
        '"The CRM for teams who refuse to pay $600/mo for 3 email workflows."',
      targetBuyer: "Early-stage B2B founders & outbound sales leads",
    },
  },
  {
    id: "stripe",
    name: "Stripe Billing",
    dot: "#155dfc",
    category: "Fintech & Billing",
    subreddit: "r/SaaS",
    author: "u/marcus_builder",
    upvotes: "1.4k",
    timeAgo: "4 days ago",
    title:
      "Tired of manual invoice reconciliation between custom enterprise deals & Stripe",
    rawComment:
      "We spend 8 hours every month reconciling bespoke annual contracts with Stripe Billing. Stripe doesn't handle custom payment milestones natively without heavy custom code. I would pay $99 monthly just to automate milestone contract invoices via webhook.",
    highlightPhrase:
      "I would pay $99 monthly just to automate milestone contract invoices",
    insight: {
      opportunityTitle: "Milestone Contract & Stripe Syncer",
      opportunityScore: 94,
      competitorFlaw:
        "Stripe Billing lacks out-of-the-box bespoke milestone contract schedules",
      willingnessToPay: "$99 / month (8 hours/mo saved)",
      marketingHook:
        '"Sync enterprise annual contracts to Stripe in 60 seconds without writing code."',
      targetBuyer: "B2B SaaS founders & finance operations",
    },
  },
  {
    id: "ahrefs",
    name: "Ahrefs",
    dot: "#7f22fe",
    category: "SEO & Growth",
    subreddit: "r/indiehackers",
    author: "u/elena_bootstraps",
    upvotes: "940",
    timeAgo: "1 week ago",
    title:
      "Why does basic rank tracking cost $129/mo across modern SEO suites?",
    rawComment:
      "Existing SEO tools charge enterprise rates just to monitor 15 keywords. I am bootstrapping 3 micro-tools and only need ranking volatility alerts on Telegram. I would gladly pay $19/mo for a clean, zero-bloat rank monitor.",
    highlightPhrase:
      "I would gladly pay $19/mo for a clean, zero-bloat rank monitor",
    insight: {
      opportunityTitle: "Micro Rank Monitor for Builders",
      opportunityScore: 89,
      competitorFlaw:
        "Extremely punitive credit limits and high base seat cost for solo builders",
      willingnessToPay: "$19 / month (High volume indie demand)",
      marketingHook:
        '"Track your 20 most important keywords without an expensive enterprise subscription."',
      targetBuyer: "Indie hackers, solo founders, and niche site builders",
    },
  },
  {
    id: "notion",
    name: "Notion",
    dot: "#171717",
    category: "Productivity",
    subreddit: "r/productivity",
    author: "u/sarah_agency_ops",
    upvotes: "2.3k",
    timeAgo: "3 days ago",
    title:
      "Notion databases take 5 seconds to load on mobile when meeting clients",
    rawComment:
      "Our team relies on Notion for client briefs, but when I open it on the go or offline, it takes ages to render. If there were a fast local-first client portal that syncs markdown seamlessly, I would switch our entire 12-person agency immediately at $10/user.",
    highlightPhrase:
      "I would switch our entire 12-person agency immediately at $10/user",
    insight: {
      opportunityTitle: "Fast Local-First Agency Client Portal",
      opportunityScore: 92,
      competitorFlaw:
        "Cloud latency and poor offline support on complex nested databases",
      willingnessToPay: "$120 / month ($10/seat across 12 team members)",
      marketingHook:
        '"Sub-millisecond client documentation that works offline and never buffers."',
      targetBuyer: "Design & marketing agency founders",
    },
  },
  {
    id: "loom",
    name: "Loom",
    dot: "#1c6b30",
    category: "Video & Remote",
    subreddit: "r/remote",
    author: "u/alex_productlead",
    upvotes: "1.1k",
    timeAgo: "5 days ago",
    title:
      "Loom's continuous audio drift and compression on design walkthroughs",
    rawComment:
      "Half of our async engineering review videos have audio sync drift after 10 minutes. If someone built a lightweight Mac menubar recorder that uploads native high-res MP4 directly to S3 or Cloudflare Stream, I'd pay $15/mo in a heartbeat.",
    highlightPhrase: "I'd pay $15/mo in a heartbeat",
    insight: {
      opportunityTitle: "Native High-Fidelity Async Screen Recorder",
      opportunityScore: 91,
      competitorFlaw:
        "Cloud transcoding degradation and audio-video desync on longer clips",
      willingnessToPay: "$15 / month (Direct credit card ready)",
      marketingHook:
        '"Lossless 4K screen recordings hosted on your own cloud storage with zero compression lag."',
      targetBuyer: "Product managers, engineers, and UX researchers",
    },
  },
];

const NICHES = [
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

const TABS = [
  {
    id: "miner",
    label: "Pain Point Miner",
    tint: "bg-orange-400 text-neutral-900",
    icon: Flame,
    caption: {
      title: "Pain Point Miner",
      desc: "Mine unfiltered Reddit complaints into verified pain points and buyer budgets.",
      cta: "Explore the miner",
      href: "/#features",
    },
  },
  {
    id: "teardown",
    label: "Competitor Teardown",
    tint: "bg-blue-400 text-blue-900",
    icon: BarChart3,
    caption: {
      title: "Competitor Teardown",
      desc: "Track complaints about incumbents to uncover high-friction gaps and churn signals.",
      cta: "See the toolkit",
      href: "/#toolkit",
    },
  },
  {
    id: "niches",
    label: "Pre-Mined Niches",
    tint: "bg-purple-400 text-purple-900",
    icon: Layers,
    caption: {
      title: "Pre-Mined Niches",
      desc: "Browse validated opportunities scored on emotional urgency, workarounds, and budget mentions.",
      cta: "Browse niches",
      href: "/niches",
    },
  },
];

export function ProductShowcase() {
  const [tab, setTab] = useState(0);
  const [presetId, setPresetId] = useState("hubspot");

  const active = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const activeTab = TABS[tab];

  return (
    <div className="relative">
      {/* Notch cut into the top of the neutral band */}
      <div className="relative flex justify-center">
        <div className="relative z-10 flex min-h-16 w-full max-w-[min(700px,calc(100vw-2rem))] items-center justify-center rounded-b-2xl bg-white px-2 py-2.5 sm:py-0">
          <div
            role="tablist"
            aria-label="Product views"
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {TABS.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === idx}
                onClick={() => setTab(idx)}
                className={cn(
                  "group flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                  tab === idx
                    ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                    : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                )}
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-sm border border-black/5 drop-shadow-sm transition-transform group-hover:scale-110",
                    t.tint,
                  )}
                >
                  <t.icon className="size-2.5" strokeWidth={2.5} />
                </span>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Framed product window */}
      <div className="relative mx-auto mt-6 max-w-[940px] px-4">
        <div className="relative h-[420px] sm:h-[560px]">
          <div
            className="size-full rounded-t-xl border-x border-t border-neutral-200 px-1.5 pt-1.5 sm:rounded-t-[1.25rem] sm:px-3 sm:pt-3"
            style={{
              WebkitMaskImage: "linear-gradient(black 55%, transparent 97%)",
              maskImage: "linear-gradient(black 55%, transparent 97%)",
            }}
          >
            <div className="relative size-full overflow-hidden rounded-t-lg border-x border-t border-neutral-300 bg-white drop-shadow-xs sm:rounded-t-xl">
              {/* App chrome */}
              <div className="flex h-11 shrink-0 items-center justify-between border-b border-neutral-200 px-4">
                <div className="flex min-w-0 items-center gap-2 text-xs">
                  <span className="bg-brand flex size-5 shrink-0 items-center justify-center rounded-md text-white">
                    <LogoIcon className="size-2.5" />
                  </span>
                  <span className="font-medium whitespace-nowrap text-neutral-900">
                    ThreddIQ
                  </span>
                  <span className="text-neutral-300">/</span>
                  <span className="truncate text-neutral-500">
                    {activeTab.label}
                  </span>
                </div>
                <span className="hidden rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-500 sm:inline">
                  {active.subreddit}
                </span>
              </div>

              {tab === 0 && (
                <MinerView active={active} onSelect={setPresetId} />
              )}
              {tab === 1 && (
                <TeardownView
                  activeId={active.id}
                  onOpenMiner={(id) => {
                    setPresetId(id);
                    setTab(0);
                  }}
                />
              )}
              {tab === 2 && <NichesView />}
            </div>
          </div>

          {/* Dark caption bar */}
          <div className="pointer-events-none absolute inset-x-4 bottom-6 z-20 flex justify-center">
            <div className="pointer-events-auto flex w-full max-w-[800px] flex-col items-center gap-3 rounded-xl bg-neutral-800 p-4 text-center shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)] md:flex-row md:p-5 md:text-left">
              <div className="hidden size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-600 bg-neutral-700 text-white md:flex">
                <activeTab.icon className="size-4" />
              </div>
              <div className="min-w-0 grow">
                <span className="text-sm font-medium text-white">
                  {activeTab.caption.title}
                </span>
                <p className="mt-1 text-xs leading-relaxed text-neutral-400 md:mt-0">
                  {activeTab.caption.desc}
                </p>
              </div>
              <Link
                href={activeTab.caption.href}
                className="w-full shrink-0 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium whitespace-nowrap text-neutral-900 ring-white/20 transition-all hover:bg-neutral-50 hover:ring-3 md:w-auto"
              >
                {activeTab.caption.cta}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MinerView({
  active,
  onSelect,
}: {
  active: SignalPreset;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Competitor chips */}
      <div className="flex shrink-0 flex-wrap gap-1.5 border-b border-neutral-200 bg-neutral-50 px-4 py-2.5">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelect(preset.id)}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
              preset.id === active.id
                ? "border-neutral-300 bg-white text-neutral-900 shadow-xs"
                : "border-transparent text-neutral-500 hover:bg-white hover:text-neutral-800",
            )}
          >
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: preset.dot }}
            />
            {preset.name}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 grow grid-cols-1 md:grid-cols-2">
        {/* Raw Reddit thread */}
        <div className="flex flex-col border-b border-neutral-200 p-4 sm:p-5 md:border-r md:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="bg-brand flex size-6 items-center justify-center rounded-full text-[10px] font-bold text-white">
                r/
              </span>
              <div className="text-[11px] leading-tight">
                <div className="font-medium text-neutral-900">
                  {active.subreddit}
                </div>
                <div className="text-neutral-500">
                  {active.author} · {active.timeAgo}
                </div>
              </div>
            </div>
            <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600">
              ▲ {active.upvotes}
            </span>
          </div>

          <h3 className="mt-3 text-sm leading-snug font-medium text-neutral-900">
            {active.title}
          </h3>
          <div className="mt-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-600">
            {active.rawComment
              .split(active.highlightPhrase)
              .map((part, i, arr) => (
                <span key={i}>
                  {part}
                  {i < arr.length - 1 && (
                    <mark className="rounded bg-orange-100 px-1 py-0.5 font-medium text-neutral-900">
                      {active.highlightPhrase}
                    </mark>
                  )}
                </span>
              ))}
          </div>
          <div className="mt-auto flex items-center justify-between pt-3 text-[10px] text-neutral-500">
            <span>Raw Reddit complaint</span>
            <span className="font-mono tracking-wide uppercase">
              Unfiltered
            </span>
          </div>
        </div>

        {/* AI teardown */}
        <div className="min-h-0 overflow-hidden bg-neutral-900 p-4 text-white sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-[#5cff80]" />
              <span className="font-mono text-[10px] tracking-[0.12em] text-neutral-400 uppercase">
                AI signal teardown
              </span>
            </div>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] font-medium text-orange-300">
              Score {active.insight.opportunityScore}/100
            </span>
          </div>

          <div className="mt-3">
            <span className="font-mono text-[10px] tracking-[0.12em] text-neutral-500 uppercase">
              Validated concept
            </span>
            <h4 className="mt-0.5 text-base font-medium text-white">
              {active.insight.opportunityTitle}
            </h4>
          </div>

          <div className="mt-3 space-y-1.5">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5cff80]">
                <DollarSign className="size-3" />
                Buyer willingness-to-pay
              </div>
              <p className="mt-0.5 text-xs font-medium text-white">
                {active.insight.willingnessToPay}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#ff8a7a]">
                <TrendingDown className="size-3" />
                Competitor vulnerability
              </div>
              <p className="mt-0.5 text-xs text-neutral-300">
                {active.insight.competitorFlaw}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-orange-300">
                <Quote className="size-3" />
                Customer voice copy hook
              </div>
              <p className="mt-0.5 text-xs text-neutral-300 italic">
                {active.insight.marketingHook}
              </p>
            </div>
          </div>

          <p className="mt-2.5 flex items-center gap-1.5 text-[10px] text-neutral-500">
            <CheckCircle2 className="size-3 text-[#5cff80]" />
            Verified public discussion permalink
          </p>
        </div>
      </div>
    </div>
  );
}

function TeardownView({
  activeId,
  onOpenMiner,
}: {
  activeId: string;
  onOpenMiner: (id: string) => void;
}) {
  return (
    <div className="h-full overflow-hidden">
      <div className="hidden grid-cols-[1fr_1.6fr_1.2fr_auto] gap-3 border-b border-neutral-200 bg-neutral-50 px-4 py-2 font-mono text-[10px] tracking-[0.1em] text-neutral-500 uppercase sm:grid">
        <span>Competitor</span>
        <span>Top vulnerability</span>
        <span>Willingness to pay</span>
        <span className="text-right">Score</span>
      </div>
      {PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onOpenMiner(preset.id)}
          className={cn(
            "grid w-full cursor-pointer grid-cols-1 items-start gap-1.5 border-b border-neutral-200 px-4 py-3 text-left transition-colors hover:bg-neutral-50 sm:grid-cols-[1fr_1.6fr_1.2fr_auto] sm:items-center sm:gap-3",
            preset.id === activeId && "bg-orange-50/50",
          )}
        >
          <span className="flex items-center gap-2 text-xs font-medium text-neutral-900">
            <span
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: preset.dot }}
            />
            {preset.name}
          </span>
          <span className="text-xs leading-snug text-neutral-600">
            {preset.insight.competitorFlaw}
          </span>
          <span className="hidden text-xs text-neutral-600 sm:block">
            {preset.insight.willingnessToPay}
          </span>
          <span className="flex items-center gap-1 font-mono text-xs font-medium text-[#c2410c] sm:justify-end">
            {preset.insight.opportunityScore}
            <TrendingUp className="size-3" />
          </span>
        </button>
      ))}
      <p className="px-4 py-3 text-[11px] text-neutral-500">
        Click a row to open its full Reddit teardown.
      </p>
    </div>
  );
}

function NichesView() {
  return (
    <div className="h-full overflow-hidden p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] tracking-[0.12em] text-neutral-500 uppercase">
            Live community frustration index
          </span>
          <h3 className="mt-0.5 text-base font-medium text-neutral-900">
            Pre-mined niche opportunities
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px] font-medium text-neutral-600">
          <span className="size-1.5 animate-pulse rounded-full bg-[#1c6b30]" />
          Real-time scan
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        {NICHES.map((row) => (
          <div
            key={row.niche}
            className="rounded-lg border border-neutral-200 bg-neutral-50 p-3.5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-neutral-600">
                  {row.sub}
                </span>
                <span className="truncate text-xs font-medium text-neutral-900">
                  {row.niche}
                </span>
              </div>
              <div className="flex shrink-0 items-baseline gap-2 font-mono">
                <span className="text-xs font-medium text-[#c2410c]">
                  {row.density}%
                </span>
                <span className="text-[10px] text-[#1c6b30]">{row.growth}</span>
              </div>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-neutral-200 ring-inset">
              <div
                className="h-full rounded-full bg-[#c2410c]"
                style={{ width: `${row.density}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-neutral-500">
        Frustration density scored on emotional urgency, workaround frequency,
        and budget mentions.
      </p>

      <Link
        href="/niches"
        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-neutral-900 hover:text-[#c2410c]"
      >
        Explore pre-mined niches
        <ArrowRight className="size-3" />
      </Link>
    </div>
  );
}
