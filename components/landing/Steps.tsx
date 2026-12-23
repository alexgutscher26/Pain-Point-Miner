import { Route } from "lucide-react";
import type { LandingStats } from "@/lib/landing-stats";
import { cn } from "@/lib/utils";
import { GridSection, iconTile } from "./primitives";

const STEPS = [
  {
    num: "01",
    badge: "Targeting",
    title: "Select niche or target competitor",
    description:
      "Enter a product category, specific incumbent (e.g. HubSpot, Notion, Stripe), or subreddits like r/SaaS and r/marketing.",
  },
  {
    num: "02",
    badge: "Extraction",
    title: "AI isolates verified friction & budgets",
    description:
      "Our semantic pipeline filters out spam and noise, extracting verbatim complaints, competitor vulnerabilities, and willingness to pay.",
  },
  {
    num: "03",
    badge: "Execution",
    title: "Build and market with unfair clarity",
    description:
      "Export opportunity dossiers as CSV or JSON, send full reports to Notion on paid plans, copy a tailored build spec for your AI coding agent, grab authentic copy hooks, and build features users have already committed budget for.",
  },
];

export function Steps({ stats }: { stats: LandingStats }) {
  const details = [
    `${stats.subreddits.toLocaleString("en-US")} subreddits monitored`,
    "Noise, spam, and memes filtered",
    "CSV / JSON export, Notion on paid plans + AI build spec",
  ];

  return (
    <GridSection id="steps" innerClassName="scroll-mt-14 pt-10 pb-10 sm:pt-20">
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 text-center">
        <div className="flex items-center gap-2">
          <span className={cn(iconTile, "bg-green-400 text-green-900")}>
            <Route className="size-2.5" strokeWidth={2.5} />
          </span>
          <span className="text-xs font-medium text-neutral-600">
            Execution pipeline
          </span>
        </div>
        <h2 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-balance text-neutral-900 sm:text-4xl md:text-5xl">
          From raw Reddit thread to validated roadmap in 3 steps
        </h2>
        <p className="mt-3 text-base text-pretty text-neutral-500 sm:text-lg">
          Replace weeks of inconclusive customer interviews with hundreds of
          unprompted, authentic buyer discussions.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 divide-y divide-[#e5e5e5] border-t border-[#e5e5e5] md:grid-cols-3 md:divide-x md:divide-y-0">
        {STEPS.map((step, idx) => (
          <div
            key={step.num}
            className="flex flex-col px-6 py-8 sm:px-8 sm:py-10"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-medium text-[#c2410c]">
                {step.num}
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                {step.badge}
              </span>
            </div>

            <h3 className="font-display mt-8 text-xl leading-[1.2] font-medium text-neutral-900 sm:text-2xl">
              {step.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              {step.description}
            </p>

            <div className="mt-8 border-t border-neutral-200 pt-4 font-mono text-xs text-neutral-600">
              {details[idx]}
            </div>
          </div>
        ))}
      </div>
    </GridSection>
  );
}
