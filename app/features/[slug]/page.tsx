import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import {
  constructMetadata,
  constructOgImageUrl,
  siteConfig,
  siteUrl,
} from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  Target,
  Bot,
  Shield,
  MessageSquare,
  Bell,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import {
  CtaCard,
  GridSection,
  primaryBtn,
  secondaryBtn,
  iconTile,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { getLandingStats } from "@/lib/landing-stats";

export const dynamic = "force-dynamic";

interface Feature {
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  benefits: string[];
  details: string;
  howItWorks?: { title: string; desc: string }[];
  useCases?: { title: string; desc: string }[];
  preview?: {
    type: string;
    target: string;
    intensity: string;
    insight: string;
    score: number;
  };
}

const features: Record<string, Feature> = {
  "pain-point-mining": {
    title: "AI Pain Point Mining",
    subtitle:
      "Stop guessing. Find the real problems your customers are already venting about.",
    description:
      "Our AI engine doesn't just scrape Reddit; it understands it. We scan public subreddits to extract the underlying frustrations, manual workarounds, and unmet needs that represent your next big opportunity.",
    icon: <Bot />,
    benefits: [
      "Semantic clustering of individual pain points",
      "Automatic root cause identification (not just symptoms)",
      "Sentiment-weighted priority based on frustration",
      "Direct quote extraction for customer research",
    ],
    details:
      "Most founders build products based on shallow keyword research. ThreddIQ identifies the 'Frustration Threshold'—the exact point where a user's annoyance becomes a willingness to pay. We group raw Reddit posts into structured 'Pain Pillars', showing you not just what people are saying, but the emotional intensity behind every complaint.",
    howItWorks: [
      {
        title: "Community Targeting",
        desc: "We monitor public subreddits to find where your potential audience lives and breathes.",
      },
      {
        title: "Contextual Extraction",
        desc: "Our AI filters out the noise, memes, and filler to find pure 'I wish there was a tool for...' moments.",
      },
      {
        title: "Opportunity Scoring",
        desc: "Every pain point is ranked by volume, upvote velocity, and emotional desperation.",
      },
    ],
    useCases: [
      {
        title: "SaaS Builders",
        desc: "Find low-competition technical problems in niche subreddits before they become mainstream trends.",
      },
      {
        title: "Product Managers",
        desc: "Validate your roadmap against real-world complaints. Stop building features based on loud minorities.",
      },
      {
        title: "Growth Marketers",
        desc: "Extract the exact language and 'hooks' your customers use to describe their frustrations for your ad copy.",
      },
    ],
    preview: {
      type: "Pain Point Analysis",
      target: "r/SaaS",
      intensity: "Critical (9.4/10)",
      insight:
        "Users are reporting 2+ hours wasted daily on manual spreadsheet reconciliation between Stripe and QuickBooks.",
      score: 88,
    },
  },
  "idea-validation": {
    title: "SaaS Idea Validation",
    subtitle: "Validate with real-world demand signals",
    description:
      "Stop guessing if your idea will work. Use upvotes, comment volume, and discussion frequency to measure hard validation signals from real communities.",
    icon: <Shield />,
    benefits: [
      "Upvote-weighted demand signals",
      "Historical sentiment tracking",
      "Competitor mention analysis",
      "Market saturation indicators",
    ],
    details:
      "We provide an Opportunity Score for every pain point found. This score aggregates upvotes, comment volume, and the frequency of mentions to give you a data-backed validation signal you can trust before writing a single line of code.",
  },
  "market-discovery": {
    title: "Market Discovery",
    subtitle: "Uncover underserved niches",
    description:
      "Find high-opportunity markets that everyone else is missing by analyzing community growth and problem density across public subreddits.",
    icon: <Bell />,
    benefits: [
      "Niche growth velocity tracking",
      "Cross-community trend detection",
      "Under-served subreddit identification",
      "Emerging problem alerts",
    ],
    details:
      "ThreddIQ maps out 'Problem Density' across different industries. We help you find the 'Goldilocks' subreddits: active enough to have volume, but underserved enough that users are still desperately asking for solutions.",
  },
  "keyword-monitoring": {
    title: "Keyword Monitoring",
    subtitle: "Real-time niche surveillance",
    description:
      "Monitor specific technical terms, brand names, or competitor mentions across all of Reddit to stay on top of every high-intent conversation.",
    icon: <Target />,
    benefits: [
      "Real-time keyword alerts",
      "Regex-powered advanced filters",
      "Specific subreddit white-listing",
      "Automated mention reporting",
    ],
    details:
      "Stay ahead of the curve. Whether it's tracking mentions of a competitor's bugs or watching for people asking 'what is a good tool for...', ThreddIQ keeps you in the loop with real-time analytics and digests.",
  },
  "sentiment-analysis": {
    title: "Sentiment Analysis",
    subtitle: "Measure the intensity of pain",
    description:
      "Go beyond 'positive' and 'negative'. Understand frustration levels, desperation, and willingness to pay through our proprietary AI sentiment engine.",
    icon: <MessageSquare />,
    benefits: [
      "Desperation index extraction",
      "Emotional intensity mapping",
      "Budget signal detection",
      "Context-aware mood tracking",
    ],
    details:
      "Not all complaints are equal. ThreddIQ detects the 'Desperation Index' — spotting users who explicitly mention budgets, timeline urgency, or the failures of existing expensive enterprise tools.",
  },
};

export function generateStaticParams() {
  return Object.keys(features).map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { slug } = await params;
  const feature = features[slug as keyof typeof features];
  if (!feature) return {};

  return constructMetadata({
    title: feature.title,
    description: feature.description,
    path: `/features/${slug}`,
    ogImage: constructOgImageUrl({
      title: feature.title,
      description: feature.description,
      badge: "Feature",
      category: "ThreddIQ Features",
    }),
  });
}

export default async function FeaturePage({
  params,
}: {
  params: { slug: string };
}) {
  const { slug } = await params;
  const feature = features[slug as keyof typeof features];

  if (!feature) {
    notFound();
  }

  const stats = await getLandingStats();
  const hasLiveStats = stats.painPoints > 0 && stats.subreddits > 0;

  const featureSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${feature.title} — ${siteConfig.name}`,
    description: feature.description,
    applicationCategory: "BusinessApplication",
    url: `${siteUrl}/features/${slug}`,
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Features", item: "/#features" },
          { name: feature.title, item: `/features/${slug}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(featureSchema) }}
      />
      <Header />

      <main className="flex w-full flex-col">
        <GridSection>
          <section className="relative overflow-clip border-b border-[#e5e5e5] px-5 pt-12 pb-12 text-center sm:px-10 sm:pt-16 sm:pb-14">
            <div
              aria-hidden
              className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[320px]"
            />
            <div className="relative z-10 mx-auto max-w-3xl">
              <div className="mb-5 flex justify-center">
                <div className="flex size-11 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-800 [&_svg]:h-5 [&_svg]:w-5">
                  {feature.icon}
                </div>
              </div>
              <div className="mb-4 flex items-center justify-center gap-2">
                <span
                  className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                >
                  <Sparkles className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  ThreddIQ feature
                </span>
              </div>
              <h1 className="font-display text-4xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-5xl">
                {feature.title}
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-neutral-500 sm:text-lg">
                {feature.subtitle}
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/sign-up?next=%2Fdashboard%2Fsearch"
                  className={cn(primaryBtn, "h-10")}
                >
                  Try it free
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/sample-report"
                  className={cn(secondaryBtn, "h-10")}
                >
                  View a sample report
                </Link>
              </div>
              {hasLiveStats && (
                <p className="mt-5 text-xs font-medium tracking-[0.08em] text-neutral-500 uppercase">
                  Current index: {stats.painPoints.toLocaleString("en-US")} pain
                  points · {stats.subreddits.toLocaleString("en-US")} subreddits
                  · {stats.niches.toLocaleString("en-US")} pre-mined niches
                </p>
              )}
            </div>
          </section>

          <section className="grid grid-cols-1 items-center gap-8 border-b border-[#e5e5e5] px-5 py-10 sm:px-10 sm:py-14 lg:grid-cols-2 lg:gap-12">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                  <Target className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Why it matters
                </span>
              </div>
              <h2 className="font-display text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl">
                The power of contextual mining
              </h2>
              <p className="text-base leading-relaxed text-neutral-500 sm:text-lg">
                {feature.details}
              </p>
              <div className="grid grid-cols-1 gap-3 border-t border-neutral-200 pt-5 sm:grid-cols-2">
                {feature.benefits.map((benefit) => (
                  <div
                    key={benefit}
                    className="flex items-start gap-2.5 text-sm font-medium text-neutral-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1c6b30]" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-6">
              {feature.preview ? (
                <div className="w-full space-y-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                    <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                      Sample analysis
                    </span>
                    <div className="h-2 w-2 rounded-full bg-[#1c6b30]" />
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-neutral-500">Source</span>
                      <span className="font-medium text-neutral-900">
                        {feature.preview.target}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-neutral-500">Intensity</span>
                      <span className="font-medium text-[#c2410c]">
                        {feature.preview.intensity}
                      </span>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-xs leading-relaxed text-neutral-600 italic">
                      &ldquo;{feature.preview.insight}&rdquo;
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-1.5 flex-1 rounded-full bg-neutral-200">
                        <div
                          className="h-full rounded-full bg-[#c2410c]"
                          style={{ width: `${feature.preview.score}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-medium text-neutral-900">
                        Score {feature.preview.score}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white p-8 text-center">
                  <Sparkles className="mb-4 h-8 w-8 text-[#c2410c]" />
                  <h3 className="font-display text-lg font-medium text-neutral-900">
                    Automated discovery
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-neutral-500">
                    Built with advanced NLP to find what generic scrapers miss.
                  </p>
                </div>
              )}
            </div>
          </section>

          {feature.howItWorks && (
            <section className="border-b border-[#e5e5e5] px-5 py-10 sm:px-10 sm:py-14">
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, "bg-green-400 text-green-900")}>
                  <Sparkles className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  How it works
                </span>
              </div>
              <h2 className="font-display mt-3 text-2xl leading-tight font-medium text-neutral-900 sm:text-3xl">
                From raw threads to clear signals
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {feature.howItWorks.map((step, idx) => (
                  <div
                    key={step.title}
                    className="rounded-2xl border border-neutral-200 bg-white p-5"
                  >
                    <div className="flex size-7 items-center justify-center rounded-lg border border-black/5 bg-orange-100 font-mono text-xs font-medium text-neutral-900">
                      {idx + 1}
                    </div>
                    <h3 className="font-display mt-4 text-lg leading-snug font-medium text-neutral-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {feature.useCases && (
            <section className="border-b border-[#e5e5e5] px-5 py-10 sm:px-10 sm:py-14">
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, "bg-purple-400 text-purple-900")}>
                  <Target className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Who it is for
                </span>
              </div>
              <h2 className="font-display mt-3 text-2xl leading-tight font-medium text-neutral-900 sm:text-3xl">
                Built for people who ship
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {feature.useCases.map((useCase) => (
                  <div
                    key={useCase.title}
                    className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5"
                  >
                    <h3 className="font-display text-lg leading-snug font-medium text-neutral-900">
                      {useCase.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                      {useCase.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="px-5 py-12 sm:px-10 sm:py-14">
            <CtaCard
              icon={feature.icon}
              title="Ready to find your next SaaS idea?"
              description="Start with one free sample scan. Turn the strongest problem into a tailored build spec for your coding agent."
            >
              <Link
                href="/sign-up?next=%2Fdashboard%2Fsearch"
                className={cn(primaryBtn, "h-10")}
              >
                Start mining now
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/pricing" className={cn(secondaryBtn, "h-10")}>
                View pricing
              </Link>
            </CtaCard>
          </section>
        </GridSection>
      </main>

      <Footer />
    </div>
  );
}
