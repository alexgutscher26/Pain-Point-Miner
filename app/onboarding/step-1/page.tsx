"use client";

import { useSearchParams, useRouter } from "next/navigation";
import {
  Briefcase,
  Cpu,
  ShoppingCart,
  Users,
  Banknote,
  ArrowRight,
  SkipForward,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getSafeNextPath, withNextParam } from "@/lib/auth-redirect";
import { iconTile, primaryBtn } from "@/components/landing/primitives";

export const ONBOARDING_NICHES = [
  {
    id: "saas",
    name: "SaaS & B2B",
    icon: Briefcase,
    description:
      "Software as a service, enterprise tools, and business solutions.",
    tint: "bg-orange-400 text-neutral-900",
    subreddits: ["saas", "entrepreneur", "startups", "smallbusiness", "sales"],
  },
  {
    id: "ai",
    name: "AI & Automation",
    icon: Cpu,
    description:
      "LLMs, AI agents, specialized automation, and productivity tools.",
    tint: "bg-blue-400 text-blue-900",
    subreddits: [
      "artificialintelligence",
      "openai",
      "automation",
      "chatgpt",
      "futureology",
    ],
  },
  {
    id: "ecommerce",
    name: "E-commerce",
    icon: ShoppingCart,
    description: "Online stores, supply chain, Shopify apps, and logistics.",
    tint: "bg-green-400 text-green-900",
    subreddits: [
      "ecommerce",
      "shopify",
      "dropshipping",
      "amazonfba",
      "marketing",
    ],
  },
  {
    id: "agency",
    name: "Agencies & Freelancing",
    icon: Users,
    description:
      "Service-based businesses, agency workflows, and client management.",
    tint: "bg-purple-400 text-purple-900",
    subreddits: [
      "freelance",
      "marketing",
      "digitalmarketing",
      "agency",
      "upwork",
    ],
  },
  {
    id: "finance",
    name: "FinTech & Money",
    icon: Banknote,
    description:
      "Personal finance tools, crypto, investing, and wealth management.",
    tint: "bg-teal-400 text-teal-900",
    subreddits: [
      "personalfinance",
      "fintech",
      "investing",
      "cryptocurrency",
      "wealth",
    ],
  },
];

export default function OnboardingStep1() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedNicheId = searchParams.get("niche");
  const rawNext = searchParams.get("next");
  const nextPath = getSafeNextPath(rawNext, "/dashboard");

  const handleNext = () => {
    if (selectedNicheId) {
      router.push(
        withNextParam(`/onboarding/step-2?niche=${selectedNicheId}`, rawNext),
      );
    }
  };

  const handleSkip = async () => {
    const { completeOnboardingAction } = await import("../actions");
    await completeOnboardingAction();
    router.push(nextPath);
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
          <Briefcase className="size-2.5" strokeWidth={2.5} />
        </span>
        <span className="text-xs font-medium text-neutral-600">
          Step 1 of 3 · Targeting
        </span>
      </div>
      <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl">
        What niche are you targeting?
      </h1>
      <p className="mt-3 text-base text-pretty text-neutral-500 sm:text-lg">
        We&apos;ll suggest the best subreddits where your audience is venting
        their pain points.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ONBOARDING_NICHES.map((niche) => {
          const Icon = niche.icon;
          const isSelected = selectedNicheId === niche.id;

          return (
            <button
              key={niche.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                router.push(
                  withNextParam(
                    `/onboarding/step-1?niche=${niche.id}`,
                    rawNext,
                  ),
                )
              }
              className={cn(
                "group relative flex cursor-pointer flex-col items-start gap-3 rounded-xl border bg-white p-5 text-left transition-colors",
                isSelected
                  ? "border-neutral-900 ring-1 ring-neutral-900"
                  : "border-neutral-200 hover:border-neutral-400",
              )}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg border border-black/5 transition-transform group-hover:scale-105",
                    niche.tint,
                  )}
                >
                  <Icon className="size-4" />
                </span>
                {isSelected && (
                  <span className="flex size-5 items-center justify-center rounded-md bg-neutral-900 text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-sm font-medium text-neutral-900">
                  {niche.name}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                  {niche.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-10 flex flex-col-reverse items-stretch justify-between gap-4 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
        >
          <SkipForward className="size-3.5" />
          Skip everything
        </button>

        <button
          type="button"
          disabled={!selectedNicheId}
          onClick={handleNext}
          className={cn(
            primaryBtn,
            "h-10 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:shadow-none disabled:hover:bg-neutral-100 disabled:hover:ring-0",
          )}
        >
          Continue
          <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
