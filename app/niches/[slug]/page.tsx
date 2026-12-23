import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  getPreminedNiche,
  getAllPreminedNiches,
  getRelatedNiches,
} from "@/lib/premined-niches";
import {
  constructMetadata,
  constructOgImageUrl,
  siteConfig,
  siteUrl,
} from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  DollarSign,
  Search,
  AlertCircle,
  Sparkles,
  Target,
  CheckCircle2,
  Tag,
  ShieldCheck,
} from "lucide-react";
import {
  CtaCard,
  GridSection,
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

interface NichePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const niches = getAllPreminedNiches();
  return niches.map((n) => ({
    slug: n.slug,
  }));
}

export async function generateMetadata({
  params,
}: NichePageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const niche = getPreminedNiche(resolvedParams.slug);

  if (!niche) {
    return {
      title: "Niche Not Found | ThreddIQ",
    };
  }

  return constructMetadata({
    title: `${niche.title} - Reddit Pain Points & Opportunity Teardown`,
    description: niche.tagline,
    path: `/niches/${resolvedParams.slug}`,
    ogImage: constructOgImageUrl({
      title: niche.title,
      description: niche.tagline,
      badge: niche.category,
      category: "Niche Intelligence",
    }),
  });
}

export default async function NicheDetailPage({ params }: NichePageProps) {
  const resolvedParams = await params;
  const niche = getPreminedNiche(resolvedParams.slug);

  if (!niche) {
    notFound();
  }

  const nicheSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: niche.title,
    description: niche.tagline,
    url: `${siteUrl}/niches/${resolvedParams.slug}`,
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/icon.png`,
      },
    },
  };

  const related = getRelatedNiches(niche.slug, 3);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Pre-Mined Niches", item: "/niches" },
          { name: niche.title, item: `/niches/${resolvedParams.slug}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(nicheSchema) }}
      />
      <Header />

      <main className="flex w-full flex-col">
        <GridSection>
          <div className="border-b border-[#e5e5e5] px-5 py-4 sm:px-10">
            <Link
              href="/niches"
              className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <ArrowLeft className="size-3.5" />
              Back to pre-mined niches
            </Link>
          </div>

          <header className="border-b border-[#e5e5e5] px-5 pt-8 pb-10 sm:px-10 sm:pt-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-[#c2410c]">
                {niche.category}
              </span>
              <span className="font-mono text-[11px] text-neutral-500">
                r/{niche.subreddits.join(", r/")}
              </span>
            </div>

            <h1 className="font-display mt-4 max-w-4xl text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
              {niche.title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-500 sm:text-lg">
              {niche.tagline}
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-center sm:grid-cols-4 sm:p-4">
              <div>
                <div className="font-mono text-[10px] font-medium tracking-[0.1em] text-neutral-500 uppercase">
                  Opportunity
                </div>
                <div className="font-display mt-1 flex items-center justify-center gap-1 text-xl font-medium text-[#c2410c]">
                  <Flame className="h-4 w-4 fill-[#c2410c]" />
                  {niche.opportunityScore}
                </div>
              </div>
              <div className="border-l border-neutral-200">
                <div className="font-mono text-[10px] font-medium tracking-[0.1em] text-neutral-500 uppercase">
                  Urgency
                </div>
                <div className="font-display mt-1 text-xl font-medium text-neutral-900">
                  {niche.urgencyScore}%
                </div>
              </div>
              <div className="border-t border-neutral-200 sm:border-t-0 sm:border-l">
                <div className="font-mono text-[10px] font-medium tracking-[0.1em] text-neutral-500 uppercase">
                  Monetization
                </div>
                <div className="font-display mt-1 text-xl font-medium text-[#1c6b30]">
                  {niche.monetizationScore}%
                </div>
              </div>
              <div className="border-t border-neutral-200 sm:border-t-0 sm:border-l">
                <div className="font-mono text-[10px] font-medium tracking-[0.1em] text-neutral-500 uppercase">
                  Estimated TAM
                </div>
                <div className="font-display mt-1.5 text-base font-medium text-neutral-900">
                  {niche.estimatedTam}
                </div>
              </div>
            </div>

            {(niche.targetPersona ||
              niche.suggestedPricePoint ||
              niche.moatStrategy) && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {niche.targetPersona && (
                  <div className="rounded-xl border border-neutral-200 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-neutral-800">
                      <Target className="h-3.5 w-3.5 text-[#c2410c]" />
                      Target buyer persona
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                      {niche.targetPersona}
                    </p>
                  </div>
                )}
                {niche.suggestedPricePoint && (
                  <div className="rounded-xl border border-neutral-200 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-neutral-800">
                      <DollarSign className="h-3.5 w-3.5 text-[#1c6b30]" />
                      Suggested price point
                    </div>
                    <p className="mt-2 text-xs font-medium text-[#1c6b30]">
                      {niche.suggestedPricePoint}
                    </p>
                  </div>
                )}
                {niche.moatStrategy && (
                  <div className="rounded-xl border border-neutral-200 bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-neutral-800">
                      <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                      Defensible moat
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                      {niche.moatStrategy}
                    </p>
                  </div>
                )}
              </div>
            )}

            {niche.validationSignals && niche.validationSignals.length > 0 && (
              <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
                <h2 className="flex items-center gap-2 text-xs font-medium text-neutral-800">
                  <CheckCircle2 className="h-4 w-4 text-[#1c6b30]" />
                  Community validation signals
                </h2>
                <ul className="mt-2.5 space-y-1.5">
                  {niche.validationSignals.map((signal, sIdx) => (
                    <li
                      key={sIdx}
                      className="flex items-start gap-2 text-xs leading-relaxed text-neutral-600"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1c6b30]" />
                      <span>{signal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {niche.trendingKeywords && niche.trendingKeywords.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-neutral-500 uppercase">
                  <Tag className="h-3.5 w-3.5" />
                  High-signal phrases:
                </span>
                {niche.trendingKeywords.map((kw, kwIdx) => (
                  <span
                    key={kwIdx}
                    className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs text-neutral-700"
                  >
                    &ldquo;{kw}&rdquo;
                  </span>
                ))}
              </div>
            )}
          </header>

          <section className="border-b border-[#e5e5e5] px-5 py-10 sm:px-10">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
                <h2 className="font-display flex items-center gap-2 text-xl font-medium text-neutral-900">
                  <AlertCircle className="h-5 w-5 text-[#c2410c]" />
                  Market friction overview
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  {niche.marketOverview}
                </p>
              </div>
              <div className="rounded-2xl border border-orange-200 bg-orange-50/60 p-5 sm:p-6">
                <h2 className="font-display flex items-center gap-2 text-xl font-medium text-neutral-900">
                  <Sparkles className="h-5 w-5 text-[#c2410c]" />
                  Recommended SaaS blueprint
                </h2>
                <p className="mt-3 text-sm leading-relaxed font-medium text-neutral-700">
                  {niche.solutionBlueprint}
                </p>
              </div>
            </div>
          </section>

          <section className="border-b border-[#e5e5e5] px-5 py-10 sm:px-10">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
                <Flame className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Extracted Reddit pain points ({niche.topPainPoints.length})
              </span>
            </div>
            <h2 className="font-display mt-3 text-2xl leading-tight font-medium text-neutral-900 sm:text-3xl">
              What buyers are actually complaining about
            </h2>

            <div className="mt-6 space-y-4">
              {niche.topPainPoints.map((pt, idx) => (
                <article
                  key={idx}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-display max-w-2xl text-lg leading-snug font-medium text-neutral-900">
                      {pt.title}
                    </h3>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] text-neutral-600">
                        r/{pt.sourceSubreddit}
                      </span>
                      <span className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-[#c2410c]">
                        Pain {pt.painIntensity}/10
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                    {pt.body}
                  </p>

                  <blockquote className="mt-4 rounded-r-xl border-l-2 border-[#c2410c] bg-neutral-50 p-3 text-sm text-neutral-700 italic">
                    &ldquo;{pt.sampleQuote}&rdquo;
                  </blockquote>

                  {pt.willingnessToPayQuote && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-xs font-medium text-neutral-700">
                      <DollarSign className="mt-0.5 h-4 w-4 shrink-0 text-[#1c6b30]" />
                      <span>
                        <strong className="text-neutral-900">
                          Budget signal:
                        </strong>{" "}
                        &ldquo;{pt.willingnessToPayQuote}&rdquo;
                      </span>
                    </div>
                  )}

                  {pt.triedSolutions.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-medium text-neutral-700">
                        Failed workarounds:
                      </span>
                      {pt.triedSolutions.map((sol, sIdx) => (
                        <span
                          key={sIdx}
                          className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-neutral-600"
                        >
                          {sol}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>

          {related.length > 0 && (
            <section className="border-b border-[#e5e5e5] px-5 py-10 sm:px-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-medium text-neutral-900">
                  Related pre-mined niches
                </h2>
                <Link
                  href="/niches"
                  className="inline-flex items-center gap-1 rounded-sm text-xs font-medium text-[#c2410c] hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  View all {getAllPreminedNiches().length} niches
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/niches/${rel.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-400 focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.1em] text-neutral-500 uppercase">
                        {rel.category}
                      </span>
                      <h3 className="font-display mt-1.5 text-base leading-snug font-medium text-neutral-900 group-hover:text-[#c2410c]">
                        {rel.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-500">
                        {rel.tagline}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-3 text-xs">
                      <span className="flex items-center gap-1 font-medium text-[#c2410c]">
                        <Flame className="h-3 w-3 fill-[#c2410c]" />
                        {rel.opportunityScore}/100
                      </span>
                      <span className="flex items-center gap-1 text-neutral-500 group-hover:text-neutral-900">
                        Explore <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="px-5 py-12 sm:px-10 sm:py-14">
            <CtaCard
              icon={<Search />}
              title="Ready to mine your specific SaaS idea?"
              description="Run a live scan across Reddit and turn the strongest problem into a build spec for your coding agent. Start with one free sample scan. No credit card required."
            >
              <Link
                href="/sign-up?next=%2Fdashboard%2Fsearch"
                className={cn(primaryBtn, "h-10")}
              >
                <Search className="size-4" />
                Mine custom keywords
              </Link>
              <Link href="/sample-report" className={cn(secondaryBtn, "h-10")}>
                View a sample report
              </Link>
            </CtaCard>
          </section>
        </GridSection>
      </main>

      <NewsletterSignup source="niches" />
      <Footer />
    </div>
  );
}
