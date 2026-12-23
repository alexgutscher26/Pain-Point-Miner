import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Filter,
  MessageSquare,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { FreeToolClient } from "@/components/free-tools/FreeToolClient";
import {
  CtaCard,
  GridSection,
  Pill,
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { constructMetadata, constructOgImageUrl } from "@/lib/seo";
import type { FreeToolSlug } from "@/lib/free-tools";
import { cn } from "@/lib/utils";

type FreeToolConfig = {
  title: string;
  tagline: string;
  description: string;
  icon: ReactNode;
  inputLabel: string;
  placeholder: string;
  buttonText: string;
  seoKeywords: string[];
  inputType?: "text" | "url";
  examples: ReadonlyArray<{ label: string; value: string }>;
  requiredMessage: string;
  idleMessage: string;
};

const freeTools: Record<FreeToolSlug, FreeToolConfig> = {
  "pain-point-miner": {
    title: "Reddit Pain Point Miner",
    tagline: "Find stored Reddit pain points for an indexed subreddit.",
    description:
      "Enter a subreddit to see real pain points already saved from public Reddit threads. We show stored counts, average pain score, urgency, comments, and links to the source threads. If a subreddit is not in the index yet, run a free starter scan to mine it.",
    icon: <Search />,
    inputLabel: "Subreddit name or URL",
    placeholder: "e.g. r/SaaS or r/startups",
    buttonText: "Find stored pain points",
    seoKeywords: [
      "reddit pain points",
      "validation tool",
      "market research free",
      "saas idea finder",
    ],
    examples: [
      { label: "r/SaaS", value: "r/SaaS" },
      { label: "r/Entrepreneur", value: "r/Entrepreneur" },
      { label: "r/startups", value: "r/startups" },
      { label: "r/smallbusiness", value: "r/smallbusiness" },
    ],
    requiredMessage: "Enter a subreddit such as r/SaaS.",
    idleMessage:
      "Enter a subreddit to search real stored pain points. No signup needed.",
  },
  "opportunity-scoreboard": {
    title: "Reddit Opportunity Scoreboard",
    tagline:
      "Check real pain score, urgency, comments, and budget signals for a keyword.",
    description:
      "Enter a keyword. We search stored pain points that mention it and show real counts, average pain score, urgency, comments, and budget signals. No score is predicted when no data matches.",
    icon: <TrendingUp />,
    inputLabel: "Keyword or phrase",
    placeholder: "e.g. pricing, churn, hiring",
    buttonText: "Check stored data",
    seoKeywords: [
      "reddit opportunity",
      "market score",
      "keyword research reddit",
      "niche validation",
    ],
    examples: [
      { label: "pricing", value: "pricing" },
      { label: "churn", value: "churn" },
      { label: "hiring", value: "hiring" },
      { label: "automation", value: "automation" },
    ],
    requiredMessage: "Enter a keyword such as pricing or churn.",
    idleMessage:
      "Enter a keyword to see real averages from stored pain points. No signup needed.",
  },
  "sentiment-context-map": {
    title: "Sentiment Context Map",
    tagline: "See the stored sentiment labels for an indexed Reddit thread.",
    description:
      "Paste a Reddit thread URL that is already in the ThreddIQ index. We show the sentiment labels, pain score, urgency, and comment count saved for that thread. Threads outside the index can be checked with a free starter scan.",
    icon: <Filter />,
    inputLabel: "Reddit thread URL",
    placeholder: "https://www.reddit.com/r/.../comments/...",
    buttonText: "Check thread sentiment",
    seoKeywords: [
      "reddit sentiment analysis",
      "thread tone checker",
      "reddit nlp",
      "customer sentiment tool",
    ],
    inputType: "url",
    examples: [
      {
        label: "Sample cash-flow thread",
        value:
          "https://www.reddit.com/r/SaaS/comments/1ukr852/part_2_the_3_fixes_that_changed_how_i_launch/",
      },
      {
        label: "Sample first-users thread",
        value:
          "https://www.reddit.com/r/SaaS/comments/1vbolvs/what_i_would_today_do_to_get_my_first_20_users_in/",
      },
    ],
    requiredMessage: "Paste a Reddit thread URL.",
    idleMessage:
      "Paste an indexed Reddit thread URL to see its stored sentiment labels. No signup needed.",
  },
  "reddit-lead-generator": {
    title: "Reddit Buyer-Signal Finder (Lite)",
    tagline:
      "Find stored Reddit complaints that match your keyword, with source links.",
    description:
      "Search stored pain points by keyword or phrase. See matching complaints, budget quotes when people shared them, and links to the public source thread. Reddit usernames are not shown.",
    icon: <MessageSquare />,
    inputLabel: "Keyword or phrase",
    placeholder: "e.g. CRM, pricing, churn",
    buttonText: "Find matching pain points",
    seoKeywords: [
      "reddit buyer signals",
      "reddit customer complaints",
      "reddit pain point search",
      "stored reddit complaints",
    ],
    examples: [
      { label: "CRM", value: "CRM" },
      { label: "pricing", value: "pricing" },
      { label: "churn", value: "churn" },
      { label: "email", value: "email" },
    ],
    requiredMessage: "Enter a keyword or phrase.",
    idleMessage:
      "Enter a keyword to search stored pain points and budget quotes. No signup needed.",
  },
};

export function generateStaticParams() {
  return Object.keys(freeTools).map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = freeTools[slug as FreeToolSlug];
  if (!tool) return {};

  const metadata = constructMetadata({
    title: `${tool.title} — Free Tool`,
    description: tool.description,
    path: `/free-tools/${slug}`,
    ogImage: constructOgImageUrl({
      title: tool.title,
      description: tool.description,
      badge: "Free Tool",
      category: "ThreddIQ Free Tools",
    }),
  });

  return {
    ...metadata,
    keywords: tool.seoKeywords.join(", "),
  };
}

export default async function FreeToolPage({
  params,
}: {
  params: { slug: string };
}) {
  const { slug } = await params;
  const tool = freeTools[slug as FreeToolSlug];

  if (!tool) {
    notFound();
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />

      <main className="flex w-full flex-col">
        <GridSection>
          <header className="relative overflow-clip border-b border-[#e5e5e5] px-5 pt-12 pb-12 text-center sm:px-10 sm:pt-16 sm:pb-14">
            <div
              aria-hidden
              className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[320px]"
            />
            <div className="relative">
              <Pill>
                <span
                  className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                >
                  <Sparkles className="size-2.5" strokeWidth={2.5} />
                </span>
                Free research tool
              </Pill>
              <h1 className="font-display mx-auto mt-5 max-w-3xl text-4xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-5xl">
                {tool.title}
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base text-pretty text-neutral-500 sm:text-lg">
                {tool.tagline}
              </p>
            </div>
          </header>

          <section className="border-b border-[#e5e5e5] px-5 py-10 sm:px-10 sm:py-12">
            <div className="mx-auto max-w-3xl rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:p-8">
              <FreeToolClient
                slug={slug as FreeToolSlug}
                icon={tool.icon}
                inputLabel={tool.inputLabel}
                placeholder={tool.placeholder}
                buttonText={tool.buttonText}
                inputType={tool.inputType}
                examples={tool.examples}
                requiredMessage={tool.requiredMessage}
                idleMessage={tool.idleMessage}
              />
            </div>
          </section>

          <section className="grid grid-cols-1 gap-10 px-5 py-12 sm:px-10 sm:py-16 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                  <Zap className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  How it works
                </span>
              </div>
              <h2 className="font-display mt-3 max-w-lg text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl">
                How our {tool.title} helps you build better products.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-500 sm:text-lg">
                {tool.description}
              </p>
              <ul className="mt-7 space-y-4 border-t border-neutral-200 pt-6">
                {[
                  "Searches real pain points already stored from public Reddit threads.",
                  "Shows pain score, urgency, comment count, and source-thread links.",
                  "Shows budget quotes when a stored row contains one.",
                  "Free to use. A starter account can run a live scan for new subreddits or keywords.",
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-sm leading-relaxed font-medium text-neutral-700">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <CtaCard
              icon={<Target />}
              title="Want deeper research?"
              description="Get monthly scan credits, deeper mining, saved reports, and a tailored build spec for your coding agent with a lifetime ThreddIQ plan."
              footnote="Start with one free sample scan. No credit card required."
            >
              <Link
                href="/sign-up?next=%2Fdashboard%2Fsearch"
                className={cn(primaryBtn, "h-10")}
              >
                Get started free
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/pricing" className={cn(secondaryBtn, "h-10")}>
                See lifetime plans
              </Link>
            </CtaCard>
          </section>
        </GridSection>
      </main>

      <NewsletterSignup source="free-tools" />
      <Footer />
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      className="mt-0.5 size-4 shrink-0 text-[#c2410c]"
    >
      <path
        d="M4.5 10.5 8 14l7.5-8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
