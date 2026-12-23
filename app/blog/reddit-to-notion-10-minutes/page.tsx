import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { ArrowRight, Zap, ClipboardList, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "From Reddit Thread to a Research Doc in 10 Minutes",
  description:
    "A complete workflow for turning Reddit pain points into a structured research doc using CSV or JSON export from ThreddIQ — ready for Notion, Airtable, or Sheets.",
  path: "/blog/reddit-to-notion-10-minutes",
});

const workflowSteps = [
  {
    step: "Set up your search in ThreddIQ",
    time: "3 minutes",
    desc: "Create a new search for your niche. Add 5–10 relevant subreddits and a keyword group targeting pain points. Set your minimum desperation score to 6 to filter out casual noise. ThreddIQ will start scanning immediately — no waiting for results.",
  },
  {
    step: "Review and select signals",
    time: "3 minutes",
    desc: "Open your ThreddIQ dashboard. Scan the ranked list of pain points. Each entry shows the desperation score, subreddit, budget signal (if any), and a preview of the thread. Select the ones that match your current research focus — typically 5–10 posts per session.",
  },
  {
    step: "Export clean CSV or JSON in one click",
    time: "1 minute",
    desc: "Click export on any report and choose CSV or JSON. Every pain point lands in a clean, structured file with title, link, desperation score, budget signal, subreddit, and the AI summary — ready to import into Notion, Airtable, or your spreadsheet.",
  },
  {
    step: "Import and prioritize in your research doc",
    time: "3 minutes",
    desc: "Import the CSV or JSON into Notion, Airtable, or Sheets. Each row is ready for prioritization. Add tags like 'High Priority,' 'Needs Research,' or 'Competitor Intel.' Drop in related threads, customer quotes, and internal notes. Your team now has a living research document.",
  },
];

const exportFields = [
  "Post title (linked to original thread)",
  "Subreddit name",
  "Desperation score (1–10)",
  "Budget signal highlight",
  "Competitor mentions",
  "AI summary notes",
  "Date captured",
  "Status (ready for prioritization)",
];

export default function BlogPost() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />
      <main className="flex w-full flex-col">
        <GridSection>
          <div className="px-4 pt-14 pb-20 sm:px-10 sm:pt-20">
            <div className="mb-8 flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
              <Link
                href="/"
                className="transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Home
              </Link>
              <span className="text-neutral-300">/</span>
              <Link
                href="/blog"
                className="transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Blog
              </Link>
              <span className="text-neutral-300">/</span>
              <span className="text-neutral-900">Workflow</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Zap className="h-3.5 w-3.5" /> Workflow
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                From Reddit thread to{" "}
                <span className="text-[#c2410c]">research doc</span>
                <br className="hidden md:block" /> in 10 minutes
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                You found a Reddit thread full of pain points. Now what?
                Here&apos;s the exact workflow to go from scrolling to a clean
                CSV or JSON export you can import into Notion, Airtable, or
                Sheets — in the time it takes to drink your coffee.
              </p>
            </header>

            {/* The problem */}
            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The problem with manual research
              </h2>
              <div className="grid gap-8 md:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Signal leaks away
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    You find a great thread. You bookmark it. You mean to come
                    back. You never do. The signal is lost because there&apos;s
                    no system to capture and structure it.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    Context disappears
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    When you finally do revisit that bookmark, you&apos;ve
                    forgotten why it mattered. The desperation score, the budget
                    mention, the reason you flagged it — gone.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    No team visibility
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    Great findings live in your head or your browser bookmarks.
                    Your co-founder, your product team, your sales team — they
                    never see the evidence behind the decisions.
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                  <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                    No prioritization system
                  </h3>
                  <p className="text-base leading-relaxed text-neutral-600">
                    A pile of bookmarks doesn&apos;t tell you what to build
                    first. Without scores, tags, and structured fields, every
                    thread looks equally important — and nothing gets done.
                  </p>
                </div>
              </div>
            </section>

            {/* The workflow */}
            <section className="mb-16">
              <h2 className="font-display mb-12 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The 10-minute workflow
              </h2>
              <div className="space-y-10">
                {workflowSteps.map((w, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8"
                  >
                    <div className="flex shrink-0 items-center gap-4 md:flex-col md:items-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 text-lg font-medium text-neutral-800">
                        {i + 1}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-3">
                        <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                          {w.step}
                        </h3>
                        <span className="rounded-full bg-green-500/10 px-3 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-green-700 uppercase">
                          {w.time}
                        </span>
                      </div>
                      <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                        {w.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* What gets exported */}
            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                What lands in your CSV or JSON export
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                Every exported pain point includes these fields — automatically
                populated:
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {exportFields.map((field, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg border border-neutral-200 p-4"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
                    <span className="text-sm font-medium text-neutral-700">
                      {field}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Real use case */}
            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                How one founder uses this workflow
              </h2>
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
                <p className="mb-6 text-base leading-relaxed text-neutral-600 sm:text-lg">
                  &ldquo;Every Monday morning, I open ThreddIQ and scan my
                  niche&apos;s new pain points. I select the 10 highest-scored
                  signals, export a CSV or JSON file, and by 9:15 AM my product
                  team has a ranked list of what users are frustrated about. We
                  prioritize Tuesday. By Wednesday, we&apos;re designing
                  solutions for a problem we knew about 48 hours ago. That speed
                  was impossible before.&rdquo;
                </p>
                <div className="text-sm font-medium text-neutral-500">
                  — Weekly workflow of a B2B SaaS founder using ThreddIQ exports
                  with Notion
                </div>
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;Your research database is only as good as the signals you
                feed it. ThreddIQ makes sure those signals are scored,
                structured, and sourced — not just a pile of bookmarks.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                The distance between a Reddit thread and a product decision
                should be measured in minutes, not weeks. With the right
                workflow, it can be.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <ClipboardList className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Start your 10-minute{" "}
                <span className="text-[#c2410c]">workflow</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                Export ThreddIQ pain points as CSV or JSON and turn Reddit
                threads into structured research in one click. No manual
                copying. No lost signals.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Export pain points <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </GridSection>
      </main>
      <NewsletterSignup source="blog" />
      <Footer />
    </div>
  );
}
