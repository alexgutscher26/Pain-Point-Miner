import { getServerSession } from "@/lib/auth";
import { buildSignInRedirectPathFromHeaders } from "@/lib/auth-redirect";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { scraper } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { ChevronLeft, Scale } from "lucide-react";
import { ComparisonView } from "@/components/dashboard/comparison-view";
import { ComparisonReport } from "@/lib/comparison";
import { toOpportunityScore, DEFAULT_WEIGHTS } from "@/lib/dashboard-metrics";
import { iconTile } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export default async function DashboardComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const requestHeaders = await headers();
  const session = await getServerSession(requestHeaders);

  if (!session?.user) {
    redirect(buildSignInRedirectPathFromHeaders(requestHeaders));
  }

  const resolvedParams = await searchParams;

  const rawScrapers = await db.query.scraper.findMany({
    where: eq(scraper.userId, session.user.id),
    with: {
      painPoints: {
        with: {
          painPointFeedback: true,
        },
      },
    },
    orderBy: [desc(scraper.createdAt)],
  });

  const fullReportsData: ComparisonReport[] = rawScrapers.map((s) => ({
    id: s.id,
    keyword: s.keywords?.[0] || "Untitled Investigation",
    subreddits: Array.isArray(s.subreddits) ? s.subreddits : [],
    createdAt: s.createdAt,
    painPoints: s.painPoints.map((p) => {
      const upvotes = (p.painPointFeedback || []).filter(
        (v) => v.vote === 1,
      ).length;
      const downvotes = (p.painPointFeedback || []).filter(
        (v) => v.vote === -1,
      ).length;
      return {
        id: p.id,
        title: p.title,
        score: p.score,
        urgency: p.urgency,
        monetizationScore: p.monetizationScore,
        marketMaturity: p.marketMaturity,
        sentiment: p.sentiment ?? null,
        subreddit: p.subreddit,
        userUpvotes: upvotes,
        userDownvotes: downvotes,
        commentCount: p.commentCount,
        mentionCount: p.mentionCount,
        budget:
          (p.budget as Array<{
            amount?: number;
            currency?: string;
            period?: string;
          }>) || [],
      };
    }),
  }));

  const availableReports = fullReportsData.map((r) => ({
    id: r.id,
    keyword: r.keyword,
    date: new Date(r.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    painPointsCount: r.painPoints.length,
    score: toOpportunityScore(r.painPoints, DEFAULT_WEIGHTS),
  }));

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <Link
            href="/dashboard/reports"
            className="inline-flex w-fit items-center gap-1 text-xs font-medium text-neutral-500 transition-colors hover:text-[#c2410c]"
          >
            <ChevronLeft className="size-3.5" />
            <span>Research Dossiers</span>
          </Link>

          <div className="mt-8 max-w-3xl sm:mt-10">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
                <Scale className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Comparative Analysis
              </span>
            </div>

            <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
              Side-by-Side Comparison
            </h1>

            <p className="mt-3 max-w-2xl text-base text-pretty text-neutral-500 sm:text-lg">
              Benchmark commercial viability, audience friction, and market
              quadrant positioning
            </p>
          </div>
        </div>
      </header>

      <div className="border-t border-[#e5e5e5] px-4 py-10 sm:px-10 sm:py-14">
        <ComparisonView
          initialReportAId={resolvedParams.a}
          initialReportBId={resolvedParams.b}
          availableReports={availableReports}
          fullReportsData={fullReportsData}
        />
      </div>
    </div>
  );
}
