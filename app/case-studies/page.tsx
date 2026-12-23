import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { constructMetadata, constructOgImageUrl } from "@/lib/seo";
import {
  ArrowRight,
  Database,
  ExternalLink,
  Flame,
  MessageSquare,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  CtaCard,
  GridSection,
  PageHero,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import {
  getLiveSnapshotData,
  type LiveSnapshotPoint,
  type SnapshotKind,
} from "@/lib/live-snapshots";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "Live Data Snapshots",
  description:
    "Live counts and real public Reddit pain points from the ThreddIQ database. No invented customer stories or placeholder results.",
  path: "/case-studies",
  ogImage: constructOgImageUrl({
    title: "Live Data Snapshots",
    description:
      "Real public Reddit pain points from the ThreddIQ database. No invented customer stories or placeholder results.",
    badge: "Live Data",
    category: "Case Studies",
  }),
});

const SNAPSHOT_META: Record<
  SnapshotKind,
  { label: string; description: string }
> = {
  top: {
    label: "Highest pain score",
    description: "The top-scored pain point in the current database",
  },
  budget: {
    label: "Budget signal found",
    description: "A saved pain point with a budget signal",
  },
  discussed: {
    label: "Most discussed thread",
    description: "The saved pain point with the most comments",
  },
};

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function SnapshotCard({ point }: { point: LiveSnapshotPoint }) {
  const meta = SNAPSHOT_META[point.kind];
  const minedDate = formatDate(point.createdAt);

  return (
    <article className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg border border-black/5 bg-orange-100 text-[#c2410c]">
            {point.kind === "top" ? (
              <Flame className="h-4 w-4" strokeWidth={2.5} />
            ) : point.kind === "budget" ? (
              <TrendingUp className="h-4 w-4" strokeWidth={2.5} />
            ) : (
              <MessageSquare className="h-4 w-4" strokeWidth={2.5} />
            )}
          </span>
          <span className="font-mono text-[10px] font-semibold tracking-[0.1em] text-neutral-700 uppercase">
            {meta.label}
          </span>
        </div>
        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-500">
          Live example
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-neutral-500 uppercase">
        {point.subreddit ? <span>r/{point.subreddit}</span> : null}
        {point.subreddit && minedDate ? <span>·</span> : null}
        {minedDate ? <span>Mined {minedDate}</span> : null}
      </div>

      <h2 className="font-display mt-2 text-xl leading-snug font-medium text-neutral-900">
        {point.title}
      </h2>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-neutral-600">
        {point.excerpt}
      </p>

      {point.budgetQuote ? (
        <div className="mt-4 rounded-xl border border-[#c2410c]/20 bg-[#c2410c]/5 p-4">
          <div className="font-mono text-[10px] font-semibold tracking-[0.1em] text-[#c2410c] uppercase">
            Budget quote
            {point.budgetSource ? ` · from ${point.budgetSource}` : ""}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-800 italic">
            &ldquo;{point.budgetQuote}&rdquo;
          </p>
        </div>
      ) : null}

      <div className="mt-5 grid grid-cols-3 divide-x divide-neutral-200 rounded-xl border border-neutral-200 bg-neutral-50 py-3 text-center">
        <div className="px-2">
          <div className="font-mono text-lg font-medium text-neutral-900">
            {point.score}/10
          </div>
          <div className="mt-0.5 text-[11px] text-neutral-500">Pain score</div>
        </div>
        <div className="px-2">
          <div className="font-mono text-lg font-medium text-neutral-900">
            {point.commentCount.toLocaleString("en-US")}
          </div>
          <div className="mt-0.5 text-[11px] text-neutral-500">Comments</div>
        </div>
        <div className="px-2">
          <div className="font-mono text-lg font-medium text-neutral-900">
            {point.urgency !== null ? `${point.urgency}/10` : "—"}
          </div>
          <div className="mt-0.5 text-[11px] text-neutral-500">Urgency</div>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-neutral-500">
        {meta.description}.
      </p>

      {point.postUrl ? (
        <a
          href={point.postUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-[#c2410c] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          View source thread on Reddit
          <ExternalLink className="size-3.5" />
        </a>
      ) : null}
    </article>
  );
}

export default async function CaseStudiesPage() {
  const data = await getLiveSnapshotData();
  const { stats, snapshots } = data;
  const hasCounts = stats.painPoints > 0;
  const firstMined = formatDate(stats.firstMined);
  const lastMined = formatDate(stats.lastMined);

  const statItems = [
    {
      label: "Pain points in database",
      value: hasCounts ? stats.painPoints.toLocaleString("en-US") : "—",
      sub: "Saved by ThreddIQ",
    },
    {
      label: "Subreddits covered",
      value: hasCounts ? stats.subreddits.toLocaleString("en-US") : "—",
      sub: "Scrapers and mined posts",
    },
    {
      label: "Budget signals found",
      value: hasCounts ? stats.withBudget.toLocaleString("en-US") : "—",
      sub: "Quotes and amounts saved",
    },
    {
      label: "Pre-mined niches",
      value: stats.niches.toLocaleString("en-US"),
      sub: "Ready-made niche libraries",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />

      <main className="flex w-full flex-col">
        <PageHero
          badge="Live database data"
          badgeIcon={<Database className="size-2.5" strokeWidth={2.5} />}
          badgeTint="bg-green-400 text-green-900"
          title="Real data from the live ThreddIQ database"
          description="We do not have permissioned customer stories yet, so this page does not publish invented companies, quotes, or results. It shows live counts and real, anonymized pain points from public Reddit threads stored in ThreddIQ."
        />

        <GridSection>
          <div className="px-4 py-12 sm:px-10 sm:py-16">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {statItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 text-center shadow-xs"
                >
                  <div className="font-mono text-3xl leading-none font-medium tracking-[-0.03em] text-[#c2410c] sm:text-4xl">
                    {item.value}
                  </div>
                  <div className="mt-3 text-sm font-medium text-neutral-900">
                    {item.label}
                  </div>
                  <div className="mt-1 text-xs text-neutral-500">
                    {item.sub}
                  </div>
                </div>
              ))}
            </div>

            {hasCounts ? (
              <p className="mt-5 text-center text-xs leading-relaxed text-neutral-500">
                Current data: {stats.comments.toLocaleString("en-US")} comments
                in source threads
                {firstMined && lastMined ? (
                  <>
                    {" "}
                    · mined {firstMined} to {lastMined}
                  </>
                ) : null}
                . Counts refresh from the database on each page load.
              </p>
            ) : (
              <p className="mt-5 text-center text-sm text-neutral-500">
                Live database counts are not available right now. Try again
                soon.
              </p>
            )}

            <div className="mt-12">
              <div className="mx-auto max-w-2xl text-center">
                <h2 className="font-display text-2xl leading-tight font-medium text-neutral-900 sm:text-3xl">
                  Live pain-point examples
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-500 sm:text-base">
                  Each example comes from a real pain point in the current
                  database. The page selects one by top score, one saved pain
                  point with a budget signal, and one by comment count. No names
                  or outcomes are invented.
                </p>
              </div>

              {snapshots.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {snapshots.map((point) => (
                    <SnapshotCard key={point.id} point={point} />
                  ))}
                </div>
              ) : (
                <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-8 text-center text-sm text-neutral-600">
                  Live examples are not available right now. Try again soon.
                </div>
              )}
            </div>

            <CtaCard
              className="mt-10"
              icon={<Target />}
              title="Want to see this data for your market?"
              description="Start with one free sample scan. Find the problem buyers already talk about, then turn it into a build spec for your coding agent."
            >
              <Link
                href="/sign-up?next=%2Fdashboard%2Fsearch"
                className={cn(primaryBtn, "h-10")}
              >
                Start mining insights
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/sample-report" className={cn(secondaryBtn, "h-10")}>
                View a sample report
              </Link>
            </CtaCard>
          </div>
        </GridSection>
      </main>

      <Footer />
    </div>
  );
}
