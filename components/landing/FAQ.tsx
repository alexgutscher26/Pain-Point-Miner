"use client";

import { useState } from "react";
import { HelpCircle, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LTD_PRICING,
  getMonthlyScanSummary,
  getScanCreditCostSummary,
} from "@/lib/ltd-pricing";
import { GridSection, iconTile } from "./primitives";

const FAQS = [
  {
    q: "How does the Lifetime Deal (LTD) work?",
    a: `You pay once and receive recurring monthly scan credits that automatically refresh every month forever with zero recurring subscription fees. No separate monthly plan is offered. ${LTD_PRICING.founder.name} includes ${LTD_PRICING.founder.monthlyCredits} scan credits per month (up to ${getMonthlyScanSummary("founder")} scans). ${LTD_PRICING.professional.name} includes ${LTD_PRICING.professional.monthlyCredits} credits per month (up to ${getMonthlyScanSummary("professional")} scans). Scan credit costs: ${getScanCreditCostSummary()} per scan. You also receive lifetime access to platform updates and a 14-day 100% money-back guarantee.`,
  },
  {
    q: "Can I test the platform before purchasing an LTD?",
    a: "Yes! You can run an instant sample scan completely free without entering any credit card or billing details to preview extracted pain points and buyer intent.",
  },
  {
    q: "How does ThreddIQ source Reddit discussions compliantly?",
    a: "We use official authenticated endpoints and rate-limited worker queues to parse public discussions compliantly and reliably without scraping or violating platform policies.",
  },
  {
    q: "How does the AI differentiate noise and spam from real pain points?",
    a: "Our classification pipeline filters out self-promotion, memes, and automated bot discussions, scoring only repeated workflow friction, workarounds, and explicit user struggles.",
  },
  {
    q: "What is the 'Build this with your agent' build spec in ThreddIQ 2.0?",
    a: "Every idea includes a tailored 16-section build spec with its own core object, workflow, feature set, data model, routes, templates, AI prompts, tests, and acceptance criteria. Copy it into Cursor, Claude, ChatGPT, Codex, or Gemini, or download it as a Markdown file. It is included on the free starter scan and both Lifetime Deals.",
  },
  {
    q: "Can I export my extracted research data?",
    a: "Yes. CSV and JSON export are included on every plan. Founder Pass and Studio Master also export reports to a structured Notion page, and Studio Master adds signed outbound webhooks on scan completion.",
  },
  {
    q: "Can I use my own OpenRouter API key (BYOK)?",
    a: "Yes. BYOK is included with Founder Pass and Studio Master. Add your OpenRouter API key in Settings > BYOK. AI usage is billed to your OpenRouter account, and your monthly scan credit limit is waived while a key is saved.",
  },
  {
    q: "How fresh is the Reddit discussion data?",
    a: "Scans pull fresh discussions from the last 24 hours while also indexing historical deep scans across 12 months of community archives.",
  },
  {
    q: "What if my target market or niche is very specific?",
    a: "You can analyze any public subreddit, combine multiple subreddits into custom clusters, or run targeted keyword queries across the entire platform.",
  },
  {
    q: "What is your refund policy?",
    a: "We offer a 14-day 100% money-back guarantee on all Lifetime Deals. If you don't find high-value, actionable customer pain points, simply reach out within 14 days for a full refund.",
  },
];

export function FAQ() {
  return (
    <GridSection
      id="faq"
      innerClassName="scroll-mt-20 px-4 py-20 sm:px-10 sm:py-28"
    >
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left */}
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <HelpCircle className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Frequently asked questions
            </span>
          </div>
          <h2 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl">
            Everything you need to know about ThreddIQ
          </h2>
          <p className="mt-3 text-base text-pretty text-neutral-500 sm:text-lg">
            Have questions about compliance, data freshness, or our Lifetime
            Deal allocation? Here is how ThreddIQ empowers founders and
            marketers.
          </p>
        </div>

        {/* Right: accordion */}
        <div className="border-t border-neutral-200 lg:col-span-7">
          {FAQS.map((faq, idx) => (
            <FAQItem
              key={faq.q}
              question={faq.q}
              answer={faq.a}
              defaultOpen={idx === 0}
            />
          ))}
        </div>
      </div>
    </GridSection>
  );
}

function FAQItem({
  question,
  answer,
  defaultOpen = false,
}: {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const slug = question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return (
    <div className="border-b border-neutral-200">
      <button
        type="button"
        id={`faq-button-${slug}`}
        aria-expanded={open}
        aria-controls={`faq-panel-${slug}`}
        onClick={() => setOpen(!open)}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-[15px] font-medium text-neutral-900 transition-colors hover:text-neutral-600 sm:text-base"
      >
        <span className="leading-snug">{question}</span>
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-md border transition-all duration-200",
            open
              ? "rotate-45 border-neutral-900 bg-neutral-900 text-white"
              : "border-neutral-200 bg-white text-neutral-600",
          )}
        >
          <Plus className="size-3.5" />
        </span>
      </button>
      <div
        id={`faq-panel-${slug}`}
        role="region"
        aria-labelledby={`faq-button-${slug}`}
        aria-hidden={!open}
        className={cn(
          "grid transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
          open
            ? "grid-rows-[1fr] pb-5 opacity-100"
            : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <p className="max-w-[560px] text-sm leading-relaxed text-neutral-500">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}
