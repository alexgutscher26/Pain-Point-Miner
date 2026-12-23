import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { getAllPreminedNiches } from "@/lib/premined-niches";
import { ArrowRight, Flame, Lightbulb, Search, Sparkles } from "lucide-react";
import {
  GridSection,
  PageHero,
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { constructMetadata, constructOgImageUrl } from "@/lib/seo";

export const metadata: Metadata = constructMetadata({
  title: "Pre-Mined Reddit SaaS Opportunities & Pain Point Library",
  description:
    "Explore pre-validated startup niches mined from Reddit conversations. Uncover real user frustrations, willingness-to-pay signals, and TAM estimates without running a scan.",
  path: "/niches",
  ogImage: constructOgImageUrl({
    title: "Pre-Mined Reddit SaaS Opportunities",
    description:
      "Browse validated startup niches mined from Reddit, with real pain points, budget signals, and TAM estimates.",
    badge: "Niche Library",
    category: "Pre-Mined Opportunities",
  }),
});

const DIFFICULTY_STYLES: Record<string, string> = {
  weekend_project: "border-emerald-200 bg-emerald-50 text-emerald-700",
  side_project: "border-blue-200 bg-blue-50 text-blue-700",
  startup_mvp: "border-purple-200 bg-purple-50 text-purple-700",
  vc_scale_moat: "border-amber-200 bg-amber-50 text-amber-700",
};

const DIFFICULTY_LABELS: Record<string, string> = {
  weekend_project: "Weekend Project",
  side_project: "Side Project",
  startup_mvp: "Startup MVP",
  vc_scale_moat: "Scale Moat",
};

export default function NichesDirectoryPage() {
  const niches = getAllPreminedNiches();

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />

      <main className="flex w-full flex-col">
        <PageHero
          badge="Zero-wait pre-mined intelligence library"
          badgeIcon={<Sparkles className="size-2.5" strokeWidth={2.5} />}
          title="Pre-mined Reddit opportunities"
          description="Real customer pain points, extracted from public Reddit threads across active subreddits. Browse validated problems with willingness-to-pay signals for free."
          actions={
            <>
              <Link
                href="/sign-up?next=%2Fdashboard%2Fsearch"
                className={cn(primaryBtn, "h-10")}
              >
                <Search className="size-4" />
                Mine your custom niche free
              </Link>
              <Link
                href="/free-tools/pain-point-miner"
                className={cn(secondaryBtn, "h-10")}
              >
                Try free micro-tool
              </Link>
            </>
          }
        />

        <GridSection>
          <div className="px-4 py-12 sm:px-10 sm:py-16">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2">
                  <span className={cn(iconTile, "bg-green-400 text-green-900")}>
                    <Flame className="size-2.5" strokeWidth={2.5} />
                  </span>
                  <span className="text-xs font-medium text-neutral-600">
                    Opportunity library
                  </span>
                </div>
                <h2 className="font-display mt-3 text-2xl leading-[1.15] font-medium text-neutral-900 sm:text-3xl">
                  Browse {niches.length} validated niches
                </h2>
              </div>
              <span className="text-xs text-neutral-500">
                Updated with fresh Reddit signal
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {niches.map((niche) => (
                <div
                  key={niche.slug}
                  className="group relative flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs transition-all duration-200 hover:border-neutral-400 hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                        {niche.category}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap",
                          DIFFICULTY_STYLES[niche.recommendedDifficulty] ??
                            "border-neutral-200 bg-neutral-50 text-neutral-600",
                        )}
                      >
                        {DIFFICULTY_LABELS[niche.recommendedDifficulty] ??
                          niche.recommendedDifficulty}
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-lg leading-snug font-medium text-neutral-900 transition-colors group-hover:text-[#c2410c]">
                      {niche.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-500">
                      {niche.tagline}
                    </p>

                    <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-center">
                      <div>
                        <div className="font-mono text-[10px] tracking-[0.1em] text-neutral-500 uppercase">
                          Opportunity
                        </div>
                        <div className="mt-1 flex items-center justify-center gap-1 text-sm font-medium text-[#c2410c]">
                          <Flame className="h-3.5 w-3.5 fill-[#c2410c]" />
                          {niche.opportunityScore}
                        </div>
                      </div>
                      <div className="border-x border-neutral-200">
                        <div className="font-mono text-[10px] tracking-[0.1em] text-neutral-500 uppercase">
                          Urgency
                        </div>
                        <div className="mt-1 text-sm font-medium text-neutral-900">
                          {niche.urgencyScore}%
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[10px] tracking-[0.1em] text-neutral-500 uppercase">
                          Est. TAM
                        </div>
                        <div className="mt-1 text-xs font-medium text-[#1c6b30]">
                          {niche.estimatedTam.split(" ")[0]}
                        </div>
                      </div>
                    </div>

                    {niche.topPainPoints[0] && (
                      <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-700">
                          <Lightbulb className="h-3.5 w-3.5 text-[#c2410c]" />
                          Top extracted problem
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed font-medium text-neutral-800">
                          &ldquo;{niche.topPainPoints[0].title}&rdquo;
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-neutral-200 pt-4">
                    <div className="flex flex-wrap gap-1">
                      {niche.subreddits.slice(0, 2).map((sub) => (
                        <span
                          key={sub}
                          className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 font-mono text-[10px] text-neutral-600"
                        >
                          r/{sub}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/niches/${niche.slug}`}
                      className="inline-flex items-center rounded-sm text-xs font-medium text-[#c2410c] transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                      View breakdown
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GridSection>
      </main>

      <NewsletterSignup source="niches" />
      <Footer />
    </div>
  );
}
