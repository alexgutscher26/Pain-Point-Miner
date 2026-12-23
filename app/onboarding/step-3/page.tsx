"use client";

import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  SkipForward,
  FileSearch,
  Brain,
  BarChart3,
  Rocket,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { getSafeNextPath, withNextParam } from "@/lib/auth-redirect";
import { ATTRIBUTION_SOURCE_OPTIONS } from "@/lib/attribution";
import { iconTile, primaryBtn } from "@/components/landing/primitives";
import {
  completeOnboardingAction,
  saveAttributionSourceAction,
} from "../actions";

const BENEFITS = [
  {
    icon: FileSearch,
    label: "We'll scan matching Reddit posts for you",
    tint: "bg-orange-400 text-neutral-900",
  },
  {
    icon: Brain,
    label: "AI identifies recurring pain points",
    tint: "bg-blue-400 text-blue-900",
  },
  {
    icon: BarChart3,
    label: "Get actionable insights to build better",
    tint: "bg-green-400 text-green-900",
  },
];

export default function OnboardingStep3() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const niche = searchParams.get("niche");
  const initialSubreddits = searchParams.get("subreddits");
  const rawNext = searchParams.get("next");
  const nextPath = getSafeNextPath(rawNext, "/dashboard");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attributionSource, setAttributionSource] = useState("");

  const persistAttribution = async () => {
    if (!attributionSource) return;
    try {
      await saveAttributionSourceAction(attributionSource);
    } catch (error) {
      console.error("Failed to save attribution source:", error);
    }
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    await persistAttribution();
    await completeOnboardingAction();
    router.push(nextPath);
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    await persistAttribution();
    router.push(
      withNextParam(
        `/onboarding/celebration?niche=${niche ?? ""}${initialSubreddits ? `&subreddits=${initialSubreddits}` : ""}`,
        rawNext,
      ),
    );
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className={cn(iconTile, "bg-purple-400 text-purple-900")}>
          <Rocket className="size-2.5" strokeWidth={2.5} />
        </span>
        <span className="text-xs font-medium text-neutral-600">
          Step 3 of 3 · First scan
        </span>
      </div>
      <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl">
        Run your first scan
      </h1>
      <p className="mt-3 text-base text-pretty text-neutral-500 sm:text-lg">
        Let us analyze conversations in your chosen subreddits to find real
        customer pain points.
      </p>

      {/* Benefits */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {BENEFITS.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <div
              key={benefit.label}
              className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4"
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg border border-black/5",
                  benefit.tint,
                )}
              >
                <Icon className="size-4" />
              </span>
              <p className="text-sm leading-relaxed font-medium text-neutral-700">
                {benefit.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Sample output preview */}
      <div className="mt-6 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-3">
          <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
            Sample Output Preview ({niche ? niche.toUpperCase() : "SAAS"})
          </span>
          <span className="rounded-md bg-[#e8f5ec] px-2 py-1 text-[11px] font-medium text-[#1c6e30]">
            ★ 8.8/10 Viability
          </span>
        </div>
        <div className="space-y-2 px-5 py-4">
          <p className="text-[15px] leading-snug font-medium text-neutral-900">
            &quot;Solo HVAC technicians and contractors losing thousands in lost
            high-ticket jobs due to missed after-hours calls.&quot;
          </p>
          <p className="text-sm leading-relaxed text-neutral-500 italic">
            &quot;I&apos;d easily pay $150 to $300/mo for an AI dispatcher that
            answered emergency calls and booked calendar slots.&quot;
          </p>
        </div>
      </div>

      {/* Scan card */}
      <div className="mt-6 rounded-xl border border-neutral-300 bg-white p-6 text-center shadow-xs sm:p-8">
        <div className="flex flex-col items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl border border-black/5 bg-orange-400 text-neutral-900">
            <Rocket className="size-5" />
          </div>
          <div>
            <h2 className="font-display text-xl leading-snug font-medium text-neutral-900">
              Activate Your AI Miner
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
              We&apos;ll start analyzing{" "}
              {niche ? `${niche} subreddits` : "your chosen communities"} and
              seed your workspace with validated pain points.
            </p>
          </div>
          <button
            type="button"
            onClick={handleContinue}
            disabled={isSubmitting}
            className={cn(
              primaryBtn,
              "h-10 disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            Launch Setup
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Optional attribution question */}
      <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 text-left shadow-xs">
        <label
          htmlFor="attribution-source"
          className="block text-sm font-medium text-neutral-900"
        >
          How did you hear about ThreddIQ?{" "}
          <span className="font-normal text-neutral-500">(optional)</span>
        </label>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">
          Helps us learn which channels reach founders like you.
        </p>
        <select
          id="attribution-source"
          name="attribution-source"
          value={attributionSource}
          onChange={(event) => setAttributionSource(event.target.value)}
          disabled={isSubmitting}
          className="mt-3 h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">Select one (optional)</option>
          {ATTRIBUTION_SOURCE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Bottom actions */}
      <div className="mt-10 flex flex-col-reverse items-stretch justify-between gap-4 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() =>
            router.push(
              withNextParam(
                `/onboarding/step-2?niche=${niche ?? ""}${initialSubreddits ? `&subreddits=${initialSubreddits}` : ""}`,
                rawNext,
              ),
            )
          }
          className="inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleFinish}
          className="inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SkipForward className="size-3.5" />
          {isSubmitting ? "Redirecting..." : "Skip to dashboard"}
        </button>
      </div>
    </div>
  );
}
