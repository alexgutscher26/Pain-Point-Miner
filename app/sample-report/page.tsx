import type { Metadata } from "next";
import {
  ArrowRight,
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  Flame,
  Quote,
} from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import {
  GridSection,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { TrackedLink } from "@/components/observability/TrackedLink";
import { DEMO_REPORT, type DemoPainPoint } from "@/lib/demo-data";
import {
  constructOgImageUrl,
  siteConfig,
  siteTwitterHandle,
  siteUrl,
} from "@/lib/seo";
import { cn } from "@/lib/utils";

const SAMPLE_REPORT_TITLE = "Sample Report | ThreddIQ 2.0";
const SAMPLE_REPORT_DESCRIPTION =
  "Scored Reddit pain points, buyer quotes, budget signals, and a tailored AI build spec. Preview the report before you sign up.";
const SAMPLE_REPORT_OG_IMAGE = constructOgImageUrl({
  title: SAMPLE_REPORT_TITLE,
  description: SAMPLE_REPORT_DESCRIPTION,
  badge: "Sample Report",
  category: "ThreddIQ 2.0",
});

export const metadata: Metadata = {
  title: { absolute: SAMPLE_REPORT_TITLE },
  description:
    "See what a ThreddIQ 2.0 report gives you: scored Reddit pain points, buyer quotes, willingness-to-pay signals, and a tailored build spec for your AI coding agent.",
  alternates: {
    canonical: "/sample-report",
  },
  openGraph: {
    type: "website",
    title: SAMPLE_REPORT_TITLE,
    description: SAMPLE_REPORT_DESCRIPTION,
    url: `${siteUrl}/sample-report`,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    images: [
      {
        url: SAMPLE_REPORT_OG_IMAGE,
        type: "image/png",
        width: 1200,
        height: 630,
        alt: "ThreddIQ 2.0 sample report preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SAMPLE_REPORT_TITLE,
    description: SAMPLE_REPORT_DESCRIPTION,
    images: [SAMPLE_REPORT_OG_IMAGE],
    site: siteTwitterHandle,
    creator: siteTwitterHandle,
  },
};

const REPORT_INCLUDES = [
  "Semantic pain-point clusters scored 0–100",
  "Buyer quotes with thread provenance",
  "Willingness-to-pay ranges with quoted evidence",
  "Subreddit heatmaps and competitor weak spots",
  "Tailored 16-section build spec for any idea",
  "Copy build spec or download as Markdown",
  "CSV and JSON export with full metadata",
];

const SPEC_CONTENTS = [
  "Project brief and core object",
  "Primary workflow and feature set",
  "Data model, routes, and templates",
  "AI prompts, tests, and acceptance criteria",
];

function formatBudgetRange(point: DemoPainPoint): string | null {
  const signal = point.budgetSignals?.[0];
  if (!signal) return null;
  if (
    typeof signal.amountMinUsd === "number" &&
    typeof signal.amountMaxUsd === "number"
  ) {
    return `$${signal.amountMinUsd}–$${signal.amountMaxUsd}/mo`;
  }
  return signal.quote;
}

function difficultyLabel(difficulty: DemoPainPoint["difficulty"]): string {
  switch (difficulty) {
    case "weekend_project":
      return "Weekend project";
    case "side_project":
      return "Side project";
    case "startup_mvp":
      return "Startup MVP";
    case "vc_scale_moat":
      return "VC-scale moat";
  }
}

function PainPointCard({
  point,
  index,
}: {
  point: DemoPainPoint;
  index: number;
}) {
  const budgetRange = formatBudgetRange(point);
  const paragraphs = point.description
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article
      id={point.id}
      className="scroll-mt-20 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs font-medium text-[#c2410c]">
          Idea {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-medium text-neutral-800">
            <Flame className="size-3.5 text-[#c2410c]" />
            Score {point.validationScore}/100
          </span>
          <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-600">
            {point.mentions} mentions
          </span>
        </div>
      </div>

      <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
        {point.title}
      </h2>

      <div className="mt-4 flex flex-wrap gap-2">
        {point.subreddits.map((sub) => (
          <span
            key={sub}
            className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-xs text-neutral-600"
          >
            r/{sub}
          </span>
        ))}
        <span className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-600">
          {difficultyLabel(point.difficulty)}
        </span>
        {point.hasWillingnessToPay ? (
          <span className="rounded-md border border-green-200 bg-green-50 px-2 py-1 text-xs font-medium text-[#1c6b30]">
            Budget signals found
          </span>
        ) : null}
      </div>

      <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-neutral-600">
        {paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 48)}>{paragraph}</p>
        ))}
      </div>

      {/* Score strip */}
      <div className="mt-6 grid grid-cols-3 divide-x divide-neutral-200 rounded-xl border border-neutral-200 bg-neutral-50 py-3 text-center">
        <div className="px-2">
          <div className="font-mono text-lg font-medium text-neutral-900">
            {point.intensity}/10
          </div>
          <div className="mt-0.5 text-[11px] text-neutral-500">Intensity</div>
        </div>
        <div className="px-2">
          <div className="font-mono text-lg font-medium text-neutral-900">
            {point.monetization}/10
          </div>
          <div className="mt-0.5 text-[11px] text-neutral-500">
            Monetization
          </div>
        </div>
        <div className="px-2">
          <div className="font-mono text-lg font-medium text-neutral-900">
            {point.confidenceScore}%
          </div>
          <div className="mt-0.5 text-[11px] text-neutral-500">Confidence</div>
        </div>
      </div>

      {/* Buyer voices */}
      <div className="mt-6">
        <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
          What buyers said in this example
        </span>
        <div className="mt-3 space-y-2.5">
          {point.communityVoices.map((quote) => (
            <blockquote
              key={quote}
              className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-sm leading-relaxed text-neutral-700"
            >
              <Quote className="mt-0.5 size-3.5 shrink-0 text-[#c2410c]" />
              <span>{quote}</span>
            </blockquote>
          ))}
        </div>
      </div>

      {/* Budget signal */}
      {point.budgetSignals?.[0] ? (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] tracking-[0.12em] text-[#1c6b30] uppercase">
              Willingness to pay
            </span>
            {budgetRange ? (
              <span className="font-mono text-sm font-medium text-neutral-900">
                {budgetRange}
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">
            &ldquo;{point.budgetSignals[0].quote}&rdquo;
          </p>
          <p className="mt-2 text-xs text-neutral-500">
            Source: {point.budgetSignals[0].source}
          </p>
        </div>
      ) : null}

      {/* Build spec strip */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-900 p-4 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-400 text-neutral-900">
            <FileCode2 className="size-4" strokeWidth={2.25} />
          </span>
          <div>
            <p className="text-sm font-medium">
              Build &ldquo;{point.title.split(" ").slice(0, 4).join(" ")}
              &hellip;&rdquo; with your AI agent
            </p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-400">
              This idea includes a tailored build spec. Copy it into Cursor,
              Claude, ChatGPT, or Codex, or download the .md file.
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium whitespace-nowrap text-white ring-1 ring-white/15">
          <Copy className="size-3.5" />
          Copy + .md inside
        </span>
      </div>
    </article>
  );
}

export default function SampleReportPage() {
  const report = DEMO_REPORT;
  const sampleBudget = formatBudgetRange(report.topPainPoints[0]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />
      <main className="flex w-full flex-col">
        {/* Hero */}
        <GridSection
          className="border-b-0"
          overlay={
            <div
              aria-hidden
              className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[420px]"
            />
          }
        >
          <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-14 pb-12 text-center sm:px-12">
            <span className="animate-slide-up-fade flex divide-x divide-neutral-300 rounded-full border border-neutral-300 bg-white text-xs font-medium drop-shadow-xs">
              <span className="py-1.5 pr-2.5 pl-4 text-neutral-800">
                Free sample report
              </span>
              <span className="flex items-center gap-1.5 py-1.5 pr-3 pl-2.5 text-neutral-500">
                No signup required
              </span>
            </span>

            <h1 className="font-display mt-5 max-w-[840px] text-4xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-5xl">
              See what one ThreddIQ 2.0 scan hands you
            </h1>

            <p className="mt-5 max-w-2xl text-base text-pretty text-neutral-600 sm:text-lg">
              A scored example dossier with representative buyer complaints,
              budget quotes, subreddit provenance, and a tailored build spec for
              your AI coding agent. This sample is pre-loaded so you can explore
              it right now.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <TrackedLink
                href="/sign-up?next=%2Fdashboard%2Fsearch"
                event="cta_clicked"
                properties={{
                  location: "sample_report_hero",
                  target: "sign_up",
                }}
                className={cn(primaryBtn, "h-10")}
              >
                Run your free scan
                <ArrowRight className="size-4" />
              </TrackedLink>
              <TrackedLink
                href="/pricing"
                event="cta_clicked"
                properties={{
                  location: "sample_report_hero",
                  target: "pricing",
                }}
                className={cn(secondaryBtn, "h-10")}
              >
                See lifetime plans
              </TrackedLink>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-500">
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-[#1c6b30]" strokeWidth={2.5} />1
                free sample scan
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-[#1c6b30]" strokeWidth={2.5} />
                No credit card required
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-[#1c6b30]" strokeWidth={2.5} />
                CSV and JSON export
              </span>
            </div>
          </div>
        </GridSection>

        {/* Report body */}
        <GridSection innerClassName="px-4 py-12 sm:px-10 sm:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Main report column */}
            <div className="lg:col-span-8">
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#c2410c] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] text-white uppercase">
                    Sample report
                  </span>
                  <span className="rounded-md border border-neutral-200 bg-white px-2 py-1 font-mono text-[11px] text-neutral-600">
                    deep scan
                  </span>
                  <span className="rounded-md border border-neutral-200 bg-white px-2 py-1 font-mono text-[11px] text-neutral-600">
                    {report.subreddits.length} subreddits
                  </span>
                </div>
                <h2 className="font-display mt-3 text-2xl leading-tight font-medium text-neutral-900">
                  {report.title}
                </h2>
                <p className="mt-2 text-sm text-neutral-500">
                  <span className="font-medium text-neutral-700">Query:</span>{" "}
                  {report.keyword}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {report.subreddits.map((sub) => (
                    <span
                      key={sub}
                      className="rounded-md border border-neutral-200 bg-white px-2 py-1 font-mono text-xs text-neutral-600"
                    >
                      r/{sub}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                    Opportunity feed
                  </span>
                  <h2 className="font-display mt-1 text-2xl leading-tight font-medium text-neutral-900">
                    Top pain points in this scan
                  </h2>
                </div>
                <span className="hidden font-mono text-xs text-neutral-500 sm:block">
                  {report.topPainPoints.length} ideas shown
                </span>
              </div>

              <div className="mt-5 space-y-6">
                {report.topPainPoints.map((point, index) => (
                  <PainPointCard key={point.id} point={point} index={index} />
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl border border-neutral-200 bg-white p-5 lg:sticky lg:top-20">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-lg border border-black/5 bg-orange-400 text-neutral-900">
                    <Code2 className="size-3.5" strokeWidth={2.25} />
                  </span>
                  <span className="text-xs font-medium text-neutral-600">
                    Inside every report
                  </span>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {REPORT_INCLUDES.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-snug text-neutral-700"
                    >
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
                        strokeWidth={2.5}
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="size-4 text-[#c2410c]" />
                    <span className="text-sm font-medium text-neutral-900">
                      New in 2.0 · Build spec
                    </span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {SPEC_CONTENTS.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-neutral-600"
                      >
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-neutral-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <span className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-xs font-medium text-neutral-700">
                      <Copy className="size-3.5 text-neutral-500" />
                      Copy
                    </span>
                    <span className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-xs font-medium text-neutral-700">
                      <Download className="size-3.5 text-neutral-500" />
                      Download .md
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-neutral-500">
                    Works with Cursor, Claude, ChatGPT, Codex, and Gemini.
                  </p>
                </div>

                <div className="mt-5 border-t border-neutral-200 pt-5">
                  <p className="text-sm font-medium text-neutral-900">
                    Want signals like this for your niche?
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                    Run one free scan. No credit card required.
                  </p>
                  <TrackedLink
                    href="/sign-up?next=%2Fdashboard%2Fsearch"
                    event="cta_clicked"
                    properties={{
                      location: "sample_report_sidebar",
                      target: "sign_up",
                    }}
                    className={cn(primaryBtn, "mt-3 h-10 w-full")}
                  >
                    Run your free scan
                    <ArrowRight className="size-4" />
                  </TrackedLink>
                  {sampleBudget ? (
                    <p className="mt-3 text-center text-xs text-neutral-500">
                      Top budget signal in this scan: {sampleBudget}
                    </p>
                  ) : null}
                </div>
              </div>
            </aside>
          </div>
        </GridSection>

        {/* Bottom CTA */}
        <GridSection innerClassName="px-4 py-14 sm:px-10 sm:py-16">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c2410c] px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.08em] text-white uppercase">
              ThreddIQ 2.0
            </span>
            <h2 className="font-display mt-4 max-w-2xl text-3xl leading-[1.15] font-medium text-balance text-neutral-900 sm:text-4xl">
              Turn your niche into a report you can build from
            </h2>
            <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
              Pick a competitor or subreddit, run a scan, and get scored ideas
              plus a build spec you can paste straight into your coding agent.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <TrackedLink
                href="/sign-up?next=%2Fdashboard%2Fsearch"
                event="cta_clicked"
                properties={{
                  location: "sample_report_bottom",
                  target: "sign_up",
                }}
                className={cn(primaryBtn, "h-10")}
              >
                Start free scan
                <ArrowRight className="size-4" />
              </TrackedLink>
              <TrackedLink
                href="/pricing"
                event="cta_clicked"
                properties={{
                  location: "sample_report_bottom",
                  target: "pricing",
                }}
                className={cn(secondaryBtn, "h-10")}
              >
                View lifetime pricing
              </TrackedLink>
            </div>
          </div>
        </GridSection>
      </main>
      <Footer />
    </div>
  );
}
