"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { GridSection, iconTile } from "./primitives";

interface SocialMockPost {
  platform: "reddit" | "twitter";
  source: string;
  user: string;
  handle: string;
  time: string;
  title?: string;
  content: string;
  budget: string;
  stats: string;
}

const redditPosts: SocialMockPost[] = [
  {
    platform: "reddit",
    source: "r/SaaS",
    user: "Marcus Vance",
    handle: "u/marcus_vance",
    time: "3 hours ago",
    title: "How do you automate enterprise custom billing?",
    content:
      "We spend 8 hours every month reconciling custom enterprise contracts that Stripe Billing does not handle natively. A simple contract sync tool would save us massive developer time. I would pay $99 monthly just to automate this.",
    budget: "$99/mo committed",
    stats: "48 upvotes · 22 comments",
  },
  {
    platform: "reddit",
    source: "r/sales",
    user: "Dan Miller",
    handle: "u/dan_sales_ops",
    time: "5 hours ago",
    title:
      "HubSpot pricing jump for small outbound sequences is ridiculous",
    content:
      "Just got told we need the Pro tier ($600/mo) for basic email sequences. We just need a lightweight pipeline and 3 sequence steps. Would switch our 8-person team in a heartbeat.",
    budget: "$79/mo ready",
    stats: "112 upvotes · 45 comments",
  },
  {
    platform: "reddit",
    source: "r/productivity",
    user: "Elena Rostova",
    handle: "u/elena_ops",
    time: "1 day ago",
    title:
      "Is there a tool to generate weekly client PDF metrics automatically?",
    content:
      "Every Friday I copy screenshots from five different platforms into slide decks for client deliverables. It takes 4 hours. If a tool compiled these metrics automatically and formatted a branded PDF, I would buy it today.",
    budget: "$49/mo ready",
    stats: "76 upvotes · 31 comments",
  },
];

const twitterPosts: SocialMockPost[] = [
  {
    platform: "twitter",
    source: "Twitter (X)",
    user: "Alex Rivera",
    handle: "@alex_rivera",
    time: "4 hours ago",
    content:
      "I spend 4 hours every Friday manually pulling client analytics from Sheets to PDF. Someone build a tool to auto email PDF summaries directly to client lists. I will pay $49 monthly gladly.",
    budget: "$49/mo committed",
    stats: "142 likes · 18 reposts",
  },
  {
    platform: "twitter",
    source: "Twitter (X)",
    user: "Devon Bailey",
    handle: "@devon_saas",
    time: "7 hours ago",
    content:
      "Pricing tier changes at competitor suites is a massive bottleneck. Everyone in my community is complaining about custom contracts mapping. Huge opportunity for a specialized syncer.",
    budget: "High urgency",
    stats: "94 likes · 12 reposts",
  },
  {
    platform: "twitter",
    source: "Twitter (X)",
    user: "Maya Patel",
    handle: "@maya_outreach",
    time: "1 day ago",
    content:
      "Cold outreach bounce lists are a nightmare to manage. We need automated list cleaning linked directly to custom SMTP providers. Ready to subscribe tomorrow.",
    budget: "$39/mo ready",
    stats: "68 likes · 9 reposts",
  },
];

export function Opportunities() {
  const [activeTab, setActiveTab] = useState<"reddit" | "twitter">("reddit");
  const posts = activeTab === "reddit" ? redditPosts : twitterPosts;

  return (
    <GridSection
      id="opportunities"
      innerClassName="scroll-mt-20 pt-10 pb-10 sm:pt-20"
    >
      {/* Chapter header */}
      <div className="flex flex-col px-4 sm:px-10">
        <div className="flex items-center gap-2">
          <span className={cn(iconTile, "bg-green-400 text-green-900")}>
            <MessageCircle className="size-2.5" strokeWidth={2.5} />
          </span>
          <span className="text-xs font-medium text-neutral-600">
            ThreddIQ Buyer Intent
          </span>
        </div>
        <h2 className="mt-3 max-w-lg font-display text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
          Real buyers asking for solutions right now
        </h2>
        <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
          See live quotes from founders, operators, and marketing teams publicly
          declaring what software they want and how much they are ready to pay.
        </p>
      </div>

      {/* Panel */}
      <div className="mt-10 border-y border-hairline bg-neutral-50 sm:mt-20">
        {/* Source tabs */}
        <div
          role="tablist"
          aria-label="Discussion sources"
          className="flex flex-wrap items-center justify-center gap-2 border-b border-neutral-200 px-4 py-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "reddit"}
            onClick={() => setActiveTab("reddit")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
              activeTab === "reddit"
                ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
            )}
          >
            <span className="flex size-4 items-center justify-center rounded-sm border border-black/5 bg-orange-400 text-[9px] font-bold text-orange-900 drop-shadow-sm">
              r/
            </span>
            Reddit discussions
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "twitter"}
            onClick={() => setActiveTab("twitter")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
              activeTab === "twitter"
                ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
            )}
          >
            <span className="flex size-4 items-center justify-center rounded-sm border border-black/5 bg-neutral-900 text-[10px] font-bold text-white drop-shadow-sm">
              𝕏
            </span>
            Twitter (X) posts
          </button>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 gap-4 p-4 sm:p-8 md:grid-cols-3">
          {posts.map((post, idx) => (
            <article
              key={`${activeTab}-${idx}`}
              className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-neutral-200 pb-3.5">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-medium text-neutral-900">
                      {post.source}
                    </span>
                    <span className="text-neutral-300">·</span>
                    <span className="text-neutral-500">{post.time}</span>
                  </div>
                  <span className="rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-[#1c6e30]">
                    {post.budget}
                  </span>
                </div>

                {post.title && (
                  <h3 className="mb-2 text-[15px] leading-snug font-medium text-neutral-900">
                    {post.title}
                  </h3>
                )}

                <p className="text-sm leading-relaxed text-neutral-600">
                  &ldquo;{post.content}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-3.5 text-xs text-neutral-500">
                <span className="font-mono">{post.handle}</span>
                <span>{post.stats}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </GridSection>
  );
}
