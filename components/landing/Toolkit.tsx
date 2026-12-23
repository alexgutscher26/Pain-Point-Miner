"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BellRing, Sparkles, TrendingUp, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LandingStats } from "@/lib/landing-stats";
import { GridSection, iconTile } from "./primitives";

interface FeatureSuite {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  tint: string;
  icon: typeof Zap;
  benefits: { title: string; desc: string }[];
}

const FEATURES: FeatureSuite[] = [
  {
    id: "mining",
    badge: "Competitor & Pain Mining",
    title: "Semantic Pain & Churn Miner",
    subtitle:
      "Turn noisy Reddit discussions into structured customer dossiers and actionable product briefs.",
    tint: "bg-orange-400 text-orange-900",
    icon: Zap,
    benefits: [
      {
        title: "Intent and Sentiment Filters",
        desc: "Filters out jokes, memes, and spam to extract verified struggles and repeated manual workarounds.",
      },
      {
        title: "Competitor Churn Intelligence",
        desc: "Tracks complaints about incumbents like HubSpot, Jira, and Stripe to uncover high-friction gaps.",
      },
      {
        title: "One-Click Data Export",
        desc: "Export opportunity dossiers and direct user permalinks to CSV, JSON, and Notion with complete metadata.",
      },
    ],
  },
  {
    id: "velocity",
    badge: "Demand Velocity",
    title: "Trend Velocity & Growth Tracking",
    subtitle:
      "Verify whether market frustration is accelerating before investing months into building software.",
    tint: "bg-blue-400 text-blue-900",
    icon: TrendingUp,
    benefits: [
      {
        title: "Volume Growth Analysis",
        desc: "Measures complaint frequency trends across months to confirm durable market demand.",
      },
      {
        title: "Opportunity Score Index",
        desc: "Weights upvotes, comment density, and emotional urgency to grade validation potential from 0 to 100.",
      },
      {
        title: "Emerging Topic Detection",
        desc: "Identifies early spikes in discussions when new pricing hikes or platform policy changes trigger user churn.",
      },
    ],
  },
  {
    id: "alerts",
    badge: "Continuous Radar",
    title: "Automated Webhooks & Instant Alerts",
    subtitle:
      "Receive real-time notifications the moment target buyers complain about an incumbent or request an alternative.",
    tint: "bg-purple-400 text-purple-900",
    icon: BellRing,
    benefits: [
      {
        title: "Real-Time Webhooks",
        desc: "Dispatch custom JSON payloads to Make, Zapier, or your API server as fresh complaints emerge.",
      },
      {
        title: "Team Notifications",
        desc: "Deliver formatted pain point summaries directly to Slack or Discord channels.",
      },
      {
        title: "Custom Keyword Triggers",
        desc: "Track bespoke competitor mentions and niche keywords across multiple communities simultaneously.",
      },
    ],
  },
];

export function Toolkit({ stats }: { stats: LandingStats }) {
  const [activeTab, setActiveTab] = useState<number>(0);
  const activeFeature = FEATURES[activeTab];

  const previews = [
    {
      statTitle: "Pain Points Classified",
      statValue: stats.painPoints.toLocaleString("en-US"),
      statSubtitle: "Real pain points mined from public Reddit threads",
      highlights: [
        "Unfiltered customer pain points",
        "Willingness to pay dollar estimates",
        "Direct permalink verification",
      ],
    },
    {
      statTitle: "Subreddits Monitored",
      statValue: stats.subreddits.toLocaleString("en-US"),
      statSubtitle: "Communities with mined pain points and active scanners",
      highlights: [
        "Historical 12-month trendlines",
        "Engagement velocity scoring",
        "Automated niche clustering",
      ],
    },
    {
      statTitle: "Pre-Mined Niches",
      statValue: stats.niches.toLocaleString("en-US"),
      statSubtitle: "Validated opportunities in the pre-mined niche library",
      highlights: [
        "Granular threshold controls",
        "Digest summary frequencies",
        "Direct outreach permalinks",
      ],
    },
  ];
  const preview = previews[activeTab] ?? previews[0];

  return (
    <GridSection id="features" innerClassName="pt-10 pb-10 sm:pt-20">
      {/* Chapter header */}
      <div className="flex flex-col px-4 sm:px-10">
        <div className="flex items-center gap-2">
          <span className={cn(iconTile, "bg-purple-400 text-purple-900")}>
            <Sparkles className="size-2.5" strokeWidth={2.5} />
          </span>
          <span className="text-xs font-medium text-neutral-600">
            ThreddIQ Toolkit
          </span>
        </div>
        <h2 className="mt-3 max-w-lg font-display text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
          Everything you need to outposition competitors
        </h2>
        <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
          Replace subjective assumptions with verified customer feedback mined
          directly from authentic community discussions.
        </p>
      </div>

      {/* Panel */}
      <div
        id="toolkit"
        className="mt-10 scroll-mt-20 border-y border-hairline bg-neutral-50 sm:mt-20"
      >
        {/* Suite tabs */}
        <div
          role="tablist"
          aria-label="Toolkit suites"
          className="flex flex-wrap items-center justify-center gap-2 border-b border-neutral-200 px-4 py-4"
        >
          {FEATURES.map((feat, idx) => (
            <button
              key={feat.id}
              type="button"
              role="tab"
              aria-selected={activeTab === idx}
              onClick={() => setActiveTab(idx)}
              className={cn(
                "group flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                activeTab === idx
                  ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                  : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
              )}
            >
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-sm border border-black/5 drop-shadow-sm transition-transform group-hover:scale-110",
                  feat.tint,
                )}
              >
                <feat.icon className="size-2.5" strokeWidth={2.5} />
              </span>
              {feat.badge}
            </button>
          ))}
        </div>

        {/* Active suite */}
        <div className="grid grid-cols-1 items-center gap-8 px-4 py-10 sm:px-10 lg:grid-cols-2 lg:gap-12">
          {/* Metric card */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-7">
            <div className="border-b border-neutral-200 pb-5">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                {preview.statTitle}
              </span>
              <div className="mt-2 font-mono text-[40px] leading-none font-medium tracking-[-0.03em] text-[#f54a00] sm:text-[48px]">
                {preview.statValue}
              </div>
              <p className="mt-2.5 text-sm text-neutral-500">
                {preview.statSubtitle}
              </p>
            </div>

            <div className="mt-5 space-y-2">
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                Core capabilities
              </span>
              {preview.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-700"
                >
                  <span className="size-1.5 shrink-0 rounded-full bg-[#f54a00]" />
                  {h}
                </div>
              ))}
            </div>
          </div>

          {/* Suite detail */}
          <div>
            <span className="font-mono text-[11px] tracking-[0.12em] text-[#f54a00] uppercase">
              {activeFeature.badge}
            </span>
            <h3 className="mt-2 font-display text-2xl leading-[1.15] font-medium text-neutral-900 sm:text-3xl">
              {activeFeature.title}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-neutral-500">
              {activeFeature.subtitle}
            </p>

            <div className="mt-6 border-t border-neutral-200">
              {activeFeature.benefits.map((b) => (
                <div
                  key={b.title}
                  className="border-b border-neutral-200 py-4"
                >
                  <h4 className="text-[15px] font-medium text-neutral-900">
                    {b.title}
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                    {b.desc}
                  </p>
                </div>
              ))}
            </div>

            <Link
              href="/dashboard/search"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors hover:text-[#f54a00]"
            >
              Test this scanner live
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </GridSection>
  );
}
