"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Search,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { withNextParam } from "@/lib/auth-redirect";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";

const NICHE_SUBREDDITS: Record<
  string,
  Array<{ name: string; subscribers: string; description: string }>
> = {
  saas: [
    {
      name: "SaaS",
      subscribers: "150k",
      description: "Software as a Service discussions",
    },
    {
      name: "Entrepreneur",
      subscribers: "3.2m",
      description: "Entrepreneurship & business",
    },
    {
      name: "startups",
      subscribers: "1.4m",
      description: "Startup culture & growth",
    },
    {
      name: "smallbusiness",
      subscribers: "1.1m",
      description: "Small business owners",
    },
    { name: "sales", subscribers: "600k", description: "Sales professionals" },
  ],
  ai: [
    {
      name: "artificialintelligence",
      subscribers: "2.8m",
      description: "AI research & discussions",
    },
    {
      name: "openai",
      subscribers: "1.9m",
      description: "OpenAI & GPT discussions",
    },
    {
      name: "automation",
      subscribers: "400k",
      description: "Automation technologies",
    },
    { name: "ChatGPT", subscribers: "4.5m", description: "ChatGPT use cases" },
    {
      name: "Futurology",
      subscribers: "19m",
      description: "Future of technology",
    },
  ],
  ecommerce: [
    {
      name: "ecommerce",
      subscribers: "900k",
      description: "E-commerce strategies",
    },
    { name: "shopify", subscribers: "400k", description: "Shopify ecosystem" },
    {
      name: "dropshipping",
      subscribers: "500k",
      description: "Dropshipping business",
    },
    {
      name: "AmazonFBA",
      subscribers: "300k",
      description: "Amazon FBA sellers",
    },
    {
      name: "marketing",
      subscribers: "1.1m",
      description: "Marketing professionals",
    },
  ],
  agency: [
    {
      name: "freelance",
      subscribers: "950k",
      description: "Freelance community",
    },
    {
      name: "marketing",
      subscribers: "1.1m",
      description: "Digital marketing",
    },
    {
      name: "digitalmarketing",
      subscribers: "600k",
      description: "Digital marketing strategies",
    },
    { name: "agency", subscribers: "150k", description: "Agency owners" },
    { name: "Upwork", subscribers: "350k", description: "Upwork freelancers" },
  ],
  finance: [
    {
      name: "personalfinance",
      subscribers: "19m",
      description: "Personal finance advice",
    },
    {
      name: "fintech",
      subscribers: "400k",
      description: "Financial technology",
    },
    {
      name: "investing",
      subscribers: "2.5m",
      description: "Investment strategies",
    },
    {
      name: "CryptoCurrency",
      subscribers: "6.5m",
      description: "Cryptocurrency discussions",
    },
    { name: "wealth", subscribers: "100k", description: "Wealth building" },
  ],
};

export default function OnboardingStep2() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const niche = searchParams.get("niche") || "saas";
  const rawNext = searchParams.get("next");
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const subreddits = NICHE_SUBREDDITS[niche] || NICHE_SUBREDDITS.saas;

  const filtered = subreddits.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()),
  );

  const toggle = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const selectAll = () => {
    if (selected.length === subreddits.length) {
      setSelected([]);
    } else {
      setSelected(subreddits.map((s) => s.name));
    }
  };

  const handleNext = () => {
    const params = new URLSearchParams();
    if (niche) params.set("niche", niche);
    if (selected.length > 0) {
      params.set("subreddits", selected.join(","));
    }
    router.push(
      withNextParam(`/onboarding/step-3?${params.toString()}`, rawNext),
    );
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
          <Users className="size-2.5" strokeWidth={2.5} />
        </span>
        <span className="text-xs font-medium text-neutral-600">
          Step 2 of 3 · Communities
        </span>
      </div>
      <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl">
        Pick your subreddits
      </h1>
      <p className="mt-3 text-base text-pretty text-neutral-500 sm:text-lg">
        We&apos;ll monitor these communities for pain points related to{" "}
        <span className="font-medium text-neutral-900 capitalize">{niche}</span>
        .
      </p>

      {/* Search */}
      <div className="relative mt-8">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          placeholder="Search subreddits..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 w-full rounded-lg border border-neutral-200 bg-white pr-4 pl-10 text-sm text-neutral-900 shadow-xs transition-all placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200 focus:outline-none"
        />
      </div>

      {/* Subreddit grid */}
      <div className="mt-6">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
            Recommended subreddits
          </p>
          <button
            type="button"
            onClick={selectAll}
            className="cursor-pointer text-xs font-medium text-neutral-700 underline decoration-dotted underline-offset-2 transition-colors hover:text-neutral-900"
          >
            {selected.length === subreddits.length
              ? "Deselect all"
              : "Select all"}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((sub) => {
            const isSelected = selected.includes(sub.name);
            return (
              <button
                key={sub.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggle(sub.name)}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-4 text-left transition-colors",
                  isSelected
                    ? "border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900"
                    : "border-neutral-200 hover:border-neutral-400",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                    isSelected
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-300 bg-white",
                  )}
                >
                  {isSelected && <Check className="size-3" strokeWidth={3} />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-neutral-900">
                    r/{sub.name}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-neutral-500">
                    {sub.description}
                  </span>
                  <span className="mt-1 block font-mono text-[10px] tracking-wide text-neutral-400 uppercase">
                    {sub.subscribers} members
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected pills */}
      {selected.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {selected.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => toggle(name)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              r/{name}
              <X className="size-3 text-neutral-400" />
            </button>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="mt-10 flex flex-col-reverse items-stretch justify-between gap-4 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() =>
            router.push(
              withNextParam(`/onboarding/step-1?niche=${niche}`, rawNext),
            )
          }
          className="inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </button>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => {
              const params = new URLSearchParams();
              if (niche) params.set("niche", niche);
              router.push(
                withNextParam(
                  `/onboarding/step-3?${params.toString()}`,
                  rawNext,
                ),
              );
            }}
            className={cn(secondaryBtn, "h-10")}
          >
            <Sparkles className="size-3.5 text-neutral-500" />
            Skip — use all
          </button>

          <button
            type="button"
            disabled={selected.length === 0}
            onClick={handleNext}
            className={cn(
              primaryBtn,
              "h-10 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:shadow-none disabled:hover:bg-neutral-100 disabled:hover:ring-0",
            )}
          >
            Monitor {selected.length > 0 ? selected.length : ""} subreddit
            {selected.length !== 1 ? "s" : ""}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
