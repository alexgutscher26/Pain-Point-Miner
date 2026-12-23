"use client";

import { useState } from "react";
import { Info, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { GridSection, iconTile } from "./primitives";

interface ExampleBuyerSignal {
  title?: string;
  content: string;
  budgetSignal: string;
}

const exampleRedditPosts: ExampleBuyerSignal[] = [
  {
    title: "How do you automate enterprise custom billing?",
    content:
      "We spend 8 hours every month reconciling custom enterprise contracts that Stripe Billing does not handle natively. A simple contract sync tool would save us massive developer time. I would pay $99 monthly just to automate this.",
    budgetSignal: "Example: $99/mo",
  },
  {
    title: "HubSpot pricing jump for small outbound sequences is ridiculous",
    content:
      "Just got told we need the Pro tier ($600/mo) for basic email sequences. We just need a lightweight pipeline and 3 sequence steps. Would switch our 8-person team in a heartbeat.",
    budgetSignal: "Example: $79/mo",
  },
  {
    title:
      "Is there a tool to generate weekly client PDF metrics automatically?",
    content:
      "Every Friday I copy screenshots from five different platforms into slide decks for client deliverables. It takes 4 hours. If a tool compiled these metrics automatically and formatted a branded PDF, I would buy it today.",
    budgetSignal: "Example: $49/mo",
  },
];

const exampleXPosts: ExampleBuyerSignal[] = [
  {
    content:
      "I spend 4 hours every Friday manually pulling client analytics from Sheets to PDF. Someone build a tool to auto email PDF summaries directly to client lists. I will pay $49 monthly gladly.",
    budgetSignal: "Example: $49/mo",
  },
  {
    content:
      "Pricing tier changes at competitor suites is a massive bottleneck. Everyone in my community is complaining about custom contracts mapping. Huge opportunity for a specialized syncer.",
    budgetSignal: "Example: high urgency",
  },
  {
    content:
      "Cold outreach bounce lists are a nightmare to manage. We need automated list cleaning linked directly to custom SMTP providers. Ready to subscribe tomorrow.",
    budgetSignal: "Example: $39/mo",
  },
];

export function Opportunities({
  initialTab = "reddit",
}: {
  initialTab?: "reddit" | "x";
} = {}) {
  const [activeTab, setActiveTab] = useState<"reddit" | "x">(initialTab);
  const posts = activeTab === "reddit" ? exampleRedditPosts : exampleXPosts;
  const sourceLabel =
    activeTab === "reddit" ? "Example Reddit post" : "Example X post";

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
        <h2 className="font-display mt-3 max-w-lg text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
          See the buyer signals ThreddIQ looks for
        </h2>
        <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
          Examples of the pain points, workarounds, and budget signals ThreddIQ
          looks for in public Reddit and X posts. These cards are sample
          scenarios, not real people, posts, or customers.
        </p>
      </div>

      {/* Panel */}
      <div className="border-hairline mt-10 border-y bg-neutral-50 sm:mt-20">
        <p
          role="note"
          className="flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs font-medium text-amber-950 sm:px-8"
        >
          <Info className="size-3.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Illustrative example:</strong> these sample cards are not
            real posts, people, or customers.
          </span>
        </p>

        {/* Source tabs */}
        <div
          role="tablist"
          aria-label="Example discussion sources"
          className="flex flex-wrap items-center justify-center gap-2 border-b border-neutral-200 px-4 py-4"
        >
          <button
            type="button"
            id="opportunities-tab-reddit"
            role="tab"
            aria-selected={activeTab === "reddit"}
            aria-controls="opportunities-panel-reddit"
            onClick={() => setActiveTab("reddit")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
              activeTab === "reddit"
                ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
            )}
          >
            <span className="flex size-4 items-center justify-center rounded-sm border border-black/5 bg-orange-400 text-[9px] font-bold text-neutral-900 drop-shadow-sm">
              r/
            </span>
            Reddit examples
          </button>
          <button
            type="button"
            id="opportunities-tab-x"
            role="tab"
            aria-selected={activeTab === "x"}
            aria-controls="opportunities-panel-x"
            onClick={() => setActiveTab("x")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
              activeTab === "x"
                ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
            )}
          >
            <span className="flex size-4 items-center justify-center rounded-sm border border-black/5 bg-neutral-900 text-[10px] font-bold text-white drop-shadow-sm">
              𝕏
            </span>
            X examples
          </button>
        </div>

        {/* Cards */}
        <div
          id={`opportunities-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`opportunities-tab-${activeTab}`}
          className="grid grid-cols-1 gap-4 p-4 sm:p-8 md:grid-cols-3"
        >
          {posts.map((post, idx) => (
            <article
              key={`${activeTab}-${idx}`}
              className="flex flex-col rounded-xl border border-neutral-200 bg-white p-5"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-neutral-200 pb-3.5">
                <div className="flex flex-col gap-1">
                  <span className="w-fit rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-amber-950 uppercase">
                    Illustrative example
                  </span>
                  <span className="text-xs text-neutral-500">
                    {sourceLabel}
                  </span>
                </div>
                <span className="rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-[#1c6e30]">
                  {post.budgetSignal}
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
            </article>
          ))}
        </div>
      </div>
    </GridSection>
  );
}
