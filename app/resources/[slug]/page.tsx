import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { constructMetadata, constructOgImageUrl } from "@/lib/seo";
import {
  ArrowRight,
  BookOpen,
  Map,
  Users,
  Layout,
  Zap,
  BarChart3,
  ListChecks,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CtaCard,
  GridSection,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

const resources = {
  "best-subreddits-by-industry": {
    title: "Best Subreddits by Industry",
    description:
      "A comprehensive guide to the most active subreddits for every business sector. Find where your target audience hangs out.",
    content: [
      {
        heading: "Technology & SaaS",
        text: "r/SaaS, r/startups, r/webdev, r/ProductManagement",
      },
      {
        heading: "Marketing & E-commerce",
        text: "r/marketing, r/ecommerce, r/socialmedia, r/SEO",
      },
      {
        heading: "Finance & Fintech",
        text: "r/finance, r/fintech, r/personalfinance",
      },
    ],
    icon: <Users className="h-5 w-5" />,
  },
  "monitor-reddit-by-industry": {
    title: "Monitor Reddit by Industry",
    description:
      "Learn the specific keywords and patterns to monitor within your specific business vertical.",
    content: [
      {
        heading: "The Monitoring Strategy",
        text: "Every industry has its own language. We've mapped out the key phrases for 20+ industries to help you find leads faster.",
      },
    ],
    icon: <BarChart3 className="h-5 w-5" />,
  },
  "reddit-monitoring-use-cases": {
    title: "Reddit Monitoring Use Cases",
    description:
      "Discover the different ways founders and marketers use Reddit data to grow their business.",
    content: [
      {
        heading: "Product Validation",
        text: "Using Reddit to see if people are actually complaining about the problem you want to solve.",
      },
      {
        heading: "Competitor Analysis",
        text: "Monitoring mentions of your competitors to understand their weaknesses.",
      },
    ],
    icon: <Zap className="h-5 w-5" />,
  },
  "reddit-marketing-glossary": {
    title: "Reddit Marketing Glossary",
    description:
      "Master the unique terminology used in the Reddit marketing ecosystem.",
    content: [
      {
        heading: "What is a 'Subreddit'?",
        text: "A specific community centered around a topic.",
      },
      {
        heading: "Shadowbanning",
        text: "When your posts are hidden from others without you knowing. Essential for marketers to understand.",
      },
    ],
    icon: <BookOpen className="h-5 w-5" />,
  },
  "reddit-marketing-by-industry": {
    title: "Reddit Marketing by Industry",
    description:
      "Strategic advice on how to market authentically within specific industry-focused communities.",
    content: [
      {
        heading: "Authenticity First",
        text: "Reddit hates traditional ads. Learn how to provide value in your specific industry niche.",
      },
    ],
    icon: <Map className="h-5 w-5" />,
  },
  "tool-comparisons": {
    title: "Reddit Tool Comparisons",
    description:
      "Is ThreddIQ right for you? We compare our AI-driven discovery engine against manual searching, keyword scrapers, and traditional enterprise social listening tools.",
    content: [
      {
        heading: "1. ThreddIQ vs. Manual Searching",
        text: "The 'Context Gap' is the biggest hurdle for founders. While you could spend 10 hours a week reading through subreddits, you'll still miss relevant data. ThreddIQ performs deep semantic analysis on Reddit posts in seconds, categorizing frustrations that would take weeks of manual reading to uncover.",
      },
      {
        heading: "2. ThreddIQ vs. Keyword Alerts (Google Alerts, F5bot)",
        text: "Keyword alerts are digital noise. If you track 'SaaS', you'll get 10,000 notifications about new product launches but 0 about users failing with existing tools. ThreddIQ filters for *Emotional Intent*—spotting the difference between a casual mention and a high-intensity pain point that signals a buying decision.",
      },
      {
        heading: "3. ThreddIQ vs. Generic Scrapers",
        text: "Generic scrapers deliver raw text; we deliver structured insights. Instead of a CSV of 500 posts, ThreddIQ provides 'Problem Clusters' and 'Opportunity Scores', allowing you to prioritize your roadmap based on real-world demand density rather than just mention frequency.",
      },
      {
        heading: "4. ThreddIQ vs. Enterprise Social Listening",
        text: "Most enterprise tools are designed for brand managers tracking PR crises. ThreddIQ is built from the ground up for *Solo Founders and Product Managers*. We don't care about 'Sentiment about a Logo'—we care about 'Frustration about a Workflow'.",
      },
      {
        heading: "The Bottom Line",
        text: "If you need to know *when* someone mentions your brand, use a free alert tool. If you need to know *what* product people are begging you to build next, you need ThreddIQ.",
      },
    ],
    icon: <Layout className="h-5 w-5" />,
  },
  "reddit-tools": {
    title: "Essential Reddit Tools",
    description:
      "The Reddit ecosystem is vast. To compete as a founder or marketer, you need a stack that helps you cut through the noise, track growth, and identify opportunities in real-time.",
    content: [
      {
        heading: "1. Reddit Enhancement Suite (RES)",
        text: "The definitive browser extension for every Reddit professional. RES adds a massive layer of functionality to the desktop experience, including account switching, user tagging, and infinitely scrollable dashboards. It's the first tool you should install to manage multiple niche-focused accounts without friction.",
      },
      {
        heading: "2. Subreddit Stats & Analytics",
        text: "Tools like SubredditStats or RedditGraphs allow you to visualize community velocity. Before entering a new market, use these to check if a subreddit's growth is accelerating or stagnating. Look for 'spikes' in activity—these often correlate with emerging pain points or trending industry shifts.",
      },
      {
        heading: "3. Later for Reddit",
        text: "Timing is everything on Reddit. This tool helps you find the 'Goldilocks' windows—the specific hours when your target audience is most active and likely to engage. Schedule posts based on historical performance data to ensure your insights don't get buried in the 'New' queue.",
      },
      {
        heading: "4. ThreddIQ (AI Pain Point Mining)",
        text: "Generic analytics show you *when* people post; ThreddIQ shows you *why* they're frustrated. By moving beyond surface-level keyword matching, our AI identifies high-intent 'Buy Signals' and emotional triggers that signal a desperate need for a solution. It's the difference between seeing a trend and finding a customer.",
      },
      {
        heading: "5. Browser Extensions for Verification",
        text: "Reddit Pro Tools and similar extensions are essential for 'vibe checking' a community. They allow you to quickly identify serial posters, community elders, or potential bad actors, ensuring your outreach remains authentic and high-quality.",
      },
    ],
    icon: <ListChecks className="h-5 w-5" />,
  },
};

export function generateStaticParams() {
  return Object.keys(resources).map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { slug } = await params;
  const res = resources[slug as keyof typeof resources];
  if (!res) return {};

  return constructMetadata({
    title: res.title,
    description: res.description,
    path: `/resources/${slug}`,
    ogImage: constructOgImageUrl({
      title: res.title,
      description: res.description,
      badge: "Resource",
      category: "Founder Library",
    }),
  });
}

export default async function ResourcePage({
  params,
}: {
  params: { slug: string };
}) {
  const { slug } = await params;
  const res = resources[slug as keyof typeof resources];

  if (!res) {
    notFound();
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />

      <main className="flex w-full flex-col">
        <GridSection>
          <div className="flex flex-wrap items-center gap-2 border-b border-[#e5e5e5] px-5 py-3 font-mono text-[11px] tracking-[0.1em] text-neutral-500 uppercase sm:px-10">
            <Link
              href="/"
              className="rounded-sm transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Home
            </Link>
            <span className="text-neutral-300">/</span>
            <Link
              href="/resources"
              className="rounded-sm transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Resources
            </Link>
          </div>

          <header className="border-b border-[#e5e5e5] px-5 pt-10 pb-10 sm:px-10 sm:pt-14 sm:pb-12">
            <div className="flex size-10 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-800 [&_svg]:h-5 [&_svg]:w-5">
              {res.icon}
            </div>
            <h1 className="font-display mt-5 max-w-3xl text-4xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-5xl">
              {res.title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-500 sm:text-lg">
              {res.description}
            </p>
          </header>

          <article className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-10 sm:py-12">
            <div className="space-y-8">
              {res.content.map((item) => (
                <section
                  key={item.heading}
                  className="border-t border-neutral-200 pt-8 first:border-0 first:pt-0"
                >
                  <h2 className="font-display text-2xl leading-snug font-medium text-neutral-900 md:text-3xl">
                    {item.heading}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-neutral-600 sm:text-lg">
                    {item.text}
                  </p>
                </section>
              ))}
            </div>

            <CtaCard
              className="mt-12"
              icon={res.icon}
              title="Ready to find your next idea?"
              description="Stop guessing and start mining. Use real customer language to choose a product worth building."
            >
              <Link
                href="/sign-up?next=%2Fdashboard%2Fsearch"
                className={cn(primaryBtn, "h-10")}
              >
                Get started free
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/pricing" className={cn(secondaryBtn, "h-10")}>
                View pricing
              </Link>
            </CtaCard>
          </article>
        </GridSection>
      </main>

      <NewsletterSignup source="resources" />
      <Footer />
    </div>
  );
}
