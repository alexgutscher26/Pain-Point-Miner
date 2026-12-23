import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { constructMetadata, constructOgImageUrl } from "@/lib/seo";
import {
  BookOpen,
  Map,
  Users,
  Layout,
  Zap,
  BarChart3,
  ListChecks,
  ArrowRight,
  TrendingDown,
} from "lucide-react";
import { GridSection, PageHero } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "Resources & Insights",
  description:
    "Guides, tools, and research to help SaaS founders find and validate market opportunities.",
  path: "/resources",
  ogImage: constructOgImageUrl({
    title: "Resources & Insights",
    description:
      "Guides, tools, and research for SaaS founders who mine Reddit for validated opportunities.",
    badge: "Resources",
    category: "Founder Library",
  }),
});

const resourceCards = [
  {
    title: "Why SaaS Founders Can't Stop Bleeding Users",
    description:
      "A deep dive into customer feedback to uncover the top five reasons for SaaS churn.",
    href: "/blog/why-saas-founders-cant-stop-bleeding-users",
    icon: <TrendingDown className="h-4 w-4 text-red-600" />,
    tint: "bg-red-100 text-red-800",
    badge: "New analysis",
  },
  {
    title: "Best Subreddits by Industry",
    description:
      "A comprehensive guide to the most active subreddits for every business sector.",
    href: "/resources/best-subreddits-by-industry",
    icon: <Users className="h-4 w-4 text-blue-700" />,
    tint: "bg-blue-100 text-blue-800",
  },
  {
    title: "Reddit Tool Comparisons",
    description:
      "How ThreddIQ compares against manual searching and traditional social listening.",
    href: "/resources/tool-comparisons",
    icon: <Layout className="h-4 w-4 text-neutral-700" />,
    tint: "bg-neutral-200 text-neutral-700",
  },
  {
    title: "Essential Reddit Tools",
    description:
      "The definitive browser extensions and analytics platforms for every Reddit professional.",
    href: "/resources/reddit-tools",
    icon: <ListChecks className="h-4 w-4 text-blue-700" />,
    tint: "bg-blue-100 text-blue-800",
  },
  {
    title: "Reddit Marketing Glossary",
    description:
      "Master the unique terminology used in the Reddit marketing ecosystem.",
    href: "/resources/reddit-marketing-glossary",
    icon: <BookOpen className="h-4 w-4 text-emerald-700" />,
    tint: "bg-green-100 text-green-800",
  },
  {
    title: "Monitor Reddit by Industry",
    description:
      "Learn the specific keywords and patterns to monitor within your niche.",
    href: "/resources/monitor-reddit-by-industry",
    icon: <BarChart3 className="h-4 w-4 text-orange-800" />,
    tint: "bg-orange-100 text-orange-800",
  },
  {
    title: "Reddit Monitoring Use Cases",
    description:
      "Discover how founders use Reddit data for validation and competitor analysis.",
    href: "/resources/reddit-monitoring-use-cases",
    icon: <Zap className="h-4 w-4 text-amber-800" />,
    tint: "bg-amber-100 text-amber-800",
  },
  {
    title: "Reddit Marketing by Industry",
    description:
      "Strategic advice on how to market authentically in specific communities.",
    href: "/resources/reddit-marketing-by-industry",
    icon: <Map className="h-4 w-4 text-purple-700" />,
    tint: "bg-purple-100 text-purple-800",
  },
];

export default function ResourcesPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />

      <main className="flex w-full flex-col">
        <PageHero
          badge="Founder resources"
          badgeIcon={<BookOpen className="size-2.5" strokeWidth={2.5} />}
          badgeTint="bg-blue-400 text-blue-900"
          title="Guides and research for better product bets"
          description="Practical guides, market research, and analysis to help you cut through the noise and find what customers are actually asking for."
        />

        <GridSection>
          <div className="px-4 py-12 sm:px-10 sm:py-16">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {resourceCards.map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs transition-all duration-200 hover:border-neutral-400 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-lg border border-black/5",
                        card.tint,
                      )}
                    >
                      {card.icon}
                    </span>
                    {card.badge && (
                      <span className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-[#c2410c] uppercase">
                        {card.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mt-5 text-lg leading-snug font-medium text-neutral-900 transition-colors group-hover:text-[#c2410c]">
                    {card.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-500">
                    {card.description}
                  </p>

                  <div className="mt-5 flex items-center gap-1.5 border-t border-neutral-200 pt-4 text-xs font-medium text-neutral-700 transition-colors group-hover:text-[#c2410c]">
                    Read resource
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </GridSection>
      </main>

      <NewsletterSignup source="resources" />
      <Footer />
    </div>
  );
}
