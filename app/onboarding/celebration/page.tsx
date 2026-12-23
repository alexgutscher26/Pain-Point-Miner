"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Sparkles,
  Target,
  Lightbulb,
  TrendingUp,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { primaryBtn } from "@/components/landing/primitives";
import { completeOnboardingAction } from "../actions";
import { getSafeNextPath } from "@/lib/auth-redirect";

const BENEFITS = [
  {
    icon: Target,
    label: "Your subreddits are being monitored for pain points",
    tint: "bg-orange-400 text-neutral-900",
  },
  {
    icon: Lightbulb,
    label: "AI will surface the most common frustrations and needs",
    tint: "bg-blue-400 text-blue-900",
  },
  {
    icon: TrendingUp,
    label: "Get weekly digests with actionable product insights",
    tint: "bg-green-400 text-green-900",
  },
  {
    icon: Zap,
    label: "Build what your audience actually wants — no more guessing",
    tint: "bg-purple-400 text-purple-900",
  },
];

export default function OnboardingCelebration() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const niche = searchParams.get("niche");
  const nextPath = getSafeNextPath(searchParams.get("next"), "/dashboard");
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      completeOnboardingAction().then(() => {
        router.push(nextPath);
      });
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, nextPath, router]);

  const handleDashNow = async () => {
    await completeOnboardingAction();
    router.push(nextPath);
  };

  return (
    <div>
      {/* Hero */}
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-black/5 bg-orange-400 text-neutral-900">
          <Sparkles className="size-6" />
        </div>

        <div>
          <span className="text-xs font-medium text-neutral-600">
            Onboarding complete
          </span>
          <h1 className="font-display mt-3 text-4xl leading-[1.15] font-medium text-balance text-neutral-900 sm:text-5xl">
            You&apos;re all set{niche ? ` for ${niche}` : ""}!
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base text-pretty text-neutral-500 sm:text-lg">
            We&apos;re already scanning Reddit for pain points your future
            customers are sharing right now.
          </p>
        </div>
      </div>

      {/* Benefits */}
      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {BENEFITS.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <div
              key={benefit.label}
              className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-5"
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

      {/* CTA */}
      <div className="mt-10 flex flex-col items-center gap-4 border-t border-neutral-200 pt-8">
        <button
          type="button"
          onClick={handleDashNow}
          className={cn(primaryBtn, "h-10")}
        >
          Go to dashboard
          <ArrowRight className="size-4" />
        </button>

        <p className="text-xs text-neutral-500">Redirecting in {countdown}s</p>
      </div>
    </div>
  );
}
