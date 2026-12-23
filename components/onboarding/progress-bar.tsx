"use client";

import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Choose Niche", path: "/onboarding/step-1" },
  { id: 2, label: "Select Subreddits", path: "/onboarding/step-2" },
  { id: 3, label: "Run First Scan", path: "/onboarding/step-3" },
] as const;

export function OnboardingProgressBar({
  variant = "horizontal",
}: {
  variant?: "horizontal" | "vertical";
}) {
  const pathname = usePathname();
  const currentStep =
    pathname === "/onboarding/celebration"
      ? 3
      : (STEPS.find((s) => s.path === pathname)?.id ?? 1);

  if (variant === "vertical") {
    return (
      <ol aria-label="Onboarding progress" className="flex flex-col">
        {STEPS.map((step, idx) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;

          return (
            <li key={step.id} className="relative flex gap-3 pb-7 last:pb-0">
              {idx < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-7 bottom-1 left-[11px] w-px bg-neutral-200"
                />
              )}
              <span
                className={cn(
                  "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-medium transition-colors",
                  isCompleted
                    ? "border-black/5 bg-orange-400 text-neutral-900"
                    : isActive
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 bg-white text-neutral-400",
                )}
              >
                {isCompleted ? (
                  <Check className="size-3" strokeWidth={2.5} />
                ) : (
                  step.id
                )}
              </span>
              <div className="min-w-0 pt-0.5">
                <p
                  className={cn(
                    "text-sm leading-none font-medium",
                    isActive
                      ? "text-neutral-900"
                      : isCompleted
                        ? "text-neutral-700"
                        : "text-neutral-400",
                  )}
                >
                  {step.label}
                </p>
                {isActive && (
                  <p className="mt-1.5 text-xs text-neutral-500">
                    Step {step.id} of {STEPS.length}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol aria-label="Onboarding progress" className="flex w-full items-center">
      {STEPS.map((step, idx) => {
        const isCompleted = currentStep > step.id;
        const isActive = currentStep === step.id;

        return (
          <li
            key={step.id}
            className={cn(
              "flex items-center",
              idx < STEPS.length - 1 && "flex-1",
            )}
          >
            <span
              title={step.label}
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-medium transition-colors",
                isCompleted
                  ? "border-black/5 bg-orange-400 text-neutral-900"
                  : isActive
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-200 bg-white text-neutral-400",
              )}
            >
              {isCompleted ? (
                <Check className="size-3" strokeWidth={2.5} />
              ) : (
                step.id
              )}
              <span className="sr-only">{step.label}</span>
            </span>
            {idx < STEPS.length - 1 && (
              <span
                aria-hidden
                className="mx-2 h-px min-w-3 flex-1 bg-neutral-200"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
