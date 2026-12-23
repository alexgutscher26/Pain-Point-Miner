"use client";

import { ArrowRight, Check, Copy, Download, FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { GridSection, iconTile, secondaryBtn } from "./primitives";
import { TrackedLink } from "@/components/observability/TrackedLink";

const SPEC_SECTIONS = [
  "Project brief",
  "Core object",
  "Primary workflow",
  "Feature set",
  "Data model",
  "Routes & pages",
  "Templates",
  "AI prompts",
  "Test plan",
  "Acceptance criteria",
];

const HIGHLIGHTS = [
  {
    icon: FileCode2,
    title: "Tailored to the exact idea",
    desc: "The spec is generated from that pain point, buyer, market, and pricing evidence. No generic starter prompt.",
  },
  {
    icon: Copy,
    title: "Copy into any coding agent",
    desc: "Paste it into Cursor, Claude, ChatGPT, Codex, or Gemini and start building the workflow, schema, and UI.",
  },
  {
    icon: Download,
    title: "Download as Markdown",
    desc: "Save the full spec as an .md file for your repo, a spec folder, or a shareable build ticket.",
  },
];

export function BuildSpec() {
  return (
    <GridSection
      id="build-spec"
      innerClassName="scroll-mt-14 px-4 py-16 sm:px-10 sm:py-24"
    >
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Copy side */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c2410c] px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.08em] text-white uppercase">
              New in 2.0
            </span>
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              ThreddIQ 2.0
            </span>
          </div>

          <h2 className="font-display mt-4 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
            Turn any validated idea into a build spec for your AI coding agent
          </h2>

          <p className="mt-4 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
            Open any idea in a report and click{" "}
            <span className="font-medium text-neutral-800">
              Build this with your agent
            </span>
            . ThreddIQ turns that specific pain point, buyer, and pricing
            evidence into a tailored 16-section build spec you can paste into
            Cursor, Claude, ChatGPT, Codex, or Gemini.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <TrackedLink
              href="/sample-report"
              event="cta_clicked"
              properties={{ location: "build_spec", target: "sample_report" }}
              className={cn(secondaryBtn, "h-10")}
            >
              See a sample report
              <ArrowRight className="size-4" />
            </TrackedLink>
            <TrackedLink
              href="/pricing"
              event="cta_clicked"
              properties={{ location: "build_spec", target: "pricing" }}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-medium text-neutral-800 transition-colors hover:text-[#c2410c]"
            >
              Compare lifetime plans
              <ArrowRight className="size-3.5" />
            </TrackedLink>
          </div>

          <div className="mt-9 space-y-5 border-t border-neutral-200 pt-7">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="flex items-start gap-3.5">
                <span
                  className={cn(
                    iconTile,
                    "mt-0.5 size-8 rounded-lg bg-orange-400 text-neutral-900",
                  )}
                >
                  <item.icon className="size-4" strokeWidth={2.25} />
                </span>
                <div>
                  <h3 className="text-[15px] font-medium text-neutral-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Spec preview */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#c2410c]" />
                <span className="font-mono text-xs font-medium text-neutral-700">
                  build-spec.md
                </span>
              </div>
              <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-neutral-500 uppercase">
                16 sections
              </span>
            </div>

            <div className="px-5 py-5 sm:px-6">
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#c2410c] uppercase">
                  Build this with your agent
                </span>
                <h3 className="font-display mt-1.5 text-xl leading-snug font-medium text-neutral-900">
                  AI Voice &amp; Workflow Dispatcher for Solo Field Service Pros
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                  A build-ready brief for an AI dispatcher that answers missed
                  calls, triages emergencies, and books jobs while the owner is
                  on site.
                </p>
              </div>

              <div className="mt-4">
                <span className="font-mono text-[10px] tracking-[0.12em] text-neutral-500 uppercase">
                  Included sections
                </span>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SPEC_SECTIONS.map((section) => (
                    <span
                      key={section}
                      className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-700"
                    >
                      {section}
                    </span>
                  ))}
                  <span className="rounded-md border border-neutral-200 bg-white px-2 py-1 font-mono text-xs text-neutral-500">
                    +6 more
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-xs font-medium text-neutral-800">
                  <Copy className="size-3.5 text-neutral-500" />
                  Copy build spec
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-xs font-medium text-neutral-800">
                  <Download className="size-3.5 text-neutral-500" />
                  Download .md
                </div>
              </div>

              <ul className="mt-5 space-y-2 border-t border-neutral-200 pt-4">
                {[
                  "Idea-specific entity, workflow, and feature list",
                  "Domain blueprint, routes, schema, and UI templates",
                  "Prompts, tests, and acceptance criteria included",
                ].map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2 text-sm text-neutral-600"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-[#1c6b30]"
                      strokeWidth={2.5}
                    />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-neutral-500">
            Included with every idea on the free starter scan and both Lifetime
            Deals.
          </p>
        </div>
      </div>
    </GridSection>
  );
}
