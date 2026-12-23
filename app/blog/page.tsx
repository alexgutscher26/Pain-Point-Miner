import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { constructMetadata, constructOgImageUrl } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  TrendingDown,
  Search,
  ArrowRight,
  DollarSign,
  BarChart3,
  Swords,
  Bell,
  Gauge,
  Crosshair,
  Zap,
  Users,
  Target,
  CreditCard,
  Briefcase,
  PieChart,
  Repeat,
  MessageSquareQuote,
  Code,
  Brain,
  Compass,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { GridSection, PageHero } from "@/components/landing/primitives";

export const metadata: Metadata = constructMetadata({
  title: "Blog & Research",
  description:
    "Data studies, market research, and guides for SaaS founders discovering customer pain points and validating ideas on Reddit.",
  path: "/blog",
  ogImage: constructOgImageUrl({
    title: "Blog & Founder Research",
    description:
      "Data studies, pain point linguistics, and SaaS validation guides",
    badge: "Research",
    category: "ThreddIQ Blog",
  }),
});

const blogPosts = [
  {
    title: "The Founder's Playbook: Solving Customer Pain Points",
    subtitle: "Turning unmet friction into profitable SaaS products",
    description:
      "A systematic 5-step blueprint to discover, score, and solve real customer pain points with verified willingness to pay.",
    href: "/blog/solving-customer-pain-points-saas-blueprint",
    icon: <Sparkles className="h-4 w-4" />,
    badge: "Playbook",
    date: "September 2026",
  },
  {
    title: "Reddit vs. Customer Interviews vs. Surveys",
    subtitle: "Which validation method actually predicts revenue?",
    description:
      "A data-backed comparison of three validation methods — and why Reddit is the most underrated signal source for predicting revenue.",
    href: "/blog/reddit-vs-interviews-vs-surveys",
    icon: <BarChart3 className="h-4 w-4" />,
    badge: "Comparison",
    date: "July 2026",
  },
  {
    title: 'The "I\'d Pay For This" Test',
    subtitle: "Spotting a real buying signal vs. someone just venting",
    description:
      "Learn how to distinguish genuine willingness-to-pay signals from casual complaints — the skill ThreddIQ's signal scoring helps you apply.",
    href: "/blog/id-pay-for-this-test",
    icon: <DollarSign className="h-4 w-4" />,
    badge: "Signal Deep Dive",
    date: "July 2026",
  },
  {
    title: 'Why Most "Validated" Ideas Still Fail',
    subtitle: "Validation tells you demand exists — not that you can win",
    description:
      "The contrarian take: most founders confuse market demand with competitive readiness. Here's why validated ideas fail and how to spot the difference.",
    href: "/blog/why-validated-ideas-still-fail",
    icon: <Swords className="h-4 w-4" />,
    badge: "Strategy",
    date: "July 2026",
  },
  {
    title: "How to Validate a SaaS Idea Using Reddit",
    subtitle: "Before you write a single line of code",
    description:
      "Learn how to mine Reddit for real pain points, budget signals, and market demand — a step-by-step guide to systematic customer research.",
    href: "/blog/how-to-validate-saas-idea-reddit",
    icon: <Search className="h-4 w-4" />,
    badge: "Foundational",
    date: "July 2026",
  },
  {
    title:
      "We Analyzed 10,000 Reddit Complaints — Here's What SaaS Founders Are Actually Building",
    subtitle: "A fixed April–June 2026 sample",
    description:
      "After parsing a fixed April–June 2026 sample of 10,000 complaints from 200+ subreddits, we found the five categories where founder attention clusters — and the one nobody's building for.",
    href: "/blog/analyzed-10000-reddit-complaints",
    icon: <PieChart className="h-4 w-4" />,
    badge: "Data Study",
    date: "August 2026",
  },
  {
    title: "The Most Repeated SaaS Complaint on Reddit This Month",
    subtitle: "A recurring complaint worth watching",
    description:
      "A closer look at a recurring software complaint across founder and operator communities.",
    href: "/blog/most-repeated-saas-complaint-this-month",
    icon: <Repeat className="h-4 w-4" />,
    badge: "Monthly Signal",
    date: "August 2026",
  },
  {
    title:
      "7 Subtle Phrases People Say on Reddit Right Before 'I'd Pay For This'",
    subtitle: "Hidden intent markers in everyday discussions",
    description:
      "The verbal patterns that indicate extreme buyer frustration and readiness to switch software before explicit budget talk happens.",
    href: "/blog/phrases-before-id-pay-for-this",
    icon: <MessageSquareQuote className="h-4 w-4" />,
    badge: "Linguistics",
    date: "August 2026",
  },
  {
    title: "The 4 Hidden Churn Patterns in Developer Tools",
    subtitle: "Four churn triggers in developer tools",
    description:
      "Why engineers abandon infrastructure tools and the product and pricing mistakes that drive technical churn.",
    href: "/blog/churn-patterns-in-developer-tools",
    icon: <Code className="h-4 w-4" />,
    badge: "DevTools",
    date: "August 2026",
  },
  {
    title: "AI Wrapper Fatigue: How Reddit Sentiment Shifted in 2026",
    subtitle: "What users actually want from AI products now",
    description:
      "How community perception of simple wrappers plummeted and what differentiated AI architectures users willingly pay $50+/mo for.",
    href: "/blog/ai-wrapper-fatigue-reddit-sentiment",
    icon: <Brain className="h-4 w-4" />,
    badge: "Market Trends",
    date: "August 2026",
  },
  {
    title: "How to Spot $10k/mo Micro-SaaS Niches Hiding in Plain Sight",
    subtitle: "Boring B2B verticals with low churn",
    description:
      "A playbook for finding niche business software ideas in professional subreddits with low maintenance and zero VC competition.",
    href: "/blog/finding-high-intent-b2b-micro-saas-niches",
    icon: <Compass className="h-4 w-4" />,
    badge: "Micro-SaaS",
    date: "August 2026",
  },
  {
    title:
      "Automating User Research: From 20 Hours of Calls to 2 Minutes of AI Mining",
    subtitle: "Continuous discovery without calendar friction",
    description:
      "Why product teams are augmenting customer discovery calls with automated semantic mining across developer and founder communities.",
    href: "/blog/automating-user-research-with-ai-scrapers",
    icon: <Sparkles className="h-4 w-4" />,
    badge: "Discovery",
    date: "August 2026",
  },
  {
    title: "Why SaaS Founders Can't Stop Bleeding Users",
    subtitle: "5 frustrations, 1 conclusion",
    description:
      "A deep dive into customer feedback to uncover the top five reasons SaaS users actually leave — and what to do about it.",
    href: "/blog/why-saas-founders-cant-stop-bleeding-users",
    icon: <TrendingDown className="h-4 w-4" />,
    badge: "Research",
    date: "June 2026",
  },
  {
    title:
      "How to Send Scan-Completion Alerts to Slack (Native Slack Alerts Planned)",
    subtitle: "Signed webhooks today; native Slack alerts planned",
    description:
      "Use Studio Master signed webhooks with Zapier, Make, or your own receiver to post scan-completion updates to Slack. Native real-time Slack alerts are planned.",
    href: "/blog/slack-alerts-hot-pain-points",
    icon: <Bell className="h-4 w-4" />,
    badge: "Tutorial",
    date: "July 2026",
  },
  {
    title:
      "Reading a Desperation Score: What Actually Makes a Complaint 'Validated'",
    subtitle: "Venting vs. validated demand — a scoring framework",
    description:
      "A repeatable framework for scoring Reddit complaints by urgency, specificity, and budget intent — the methodology behind ThreddIQ's Desperation Score.",
    href: "/blog/desperation-score-explained",
    icon: <Gauge className="h-4 w-4" />,
    badge: "Methodology",
    date: "July 2026",
  },
  {
    title:
      "How to Track a Competitor's Complaints on Reddit and Turn Them Into Your Roadmap",
    subtitle: "Competitor intelligence from organic Reddit data",
    description:
      "Learn how to monitor competitor criticism on Reddit and turn customer frustration into your product roadmap — without scraping or manual searching.",
    href: "/blog/track-competitor-complaints-reddit",
    icon: <Crosshair className="h-4 w-4" />,
    badge: "Guide",
    date: "July 2026",
  },
  {
    title: "From Reddit Thread to a Research Doc in 10 Minutes",
    subtitle: "A workflow for turning signals into research your team can use",
    description:
      "A repeatable workflow that takes you from a raw Reddit thread to a structured research doc using CSV or JSON export — capturing the pain point, quote, context, and market signal in under 10 minutes.",
    href: "/blog/reddit-to-notion-10-minutes",
    icon: <Zap className="h-4 w-4" />,
    badge: "Workflow",
    date: "July 2026",
  },
  {
    title: "Best Subreddits for Finding B2B SaaS Ideas in 2026",
    subtitle: "The highest-signal communities for idea validation",
    description:
      "A ranked guide to the six best subreddits for B2B SaaS idea validation — scored by desperation signal density, budget mention frequency, and purchase intent.",
    href: "/blog/best-subreddits-b2b-saas-ideas-2026",
    icon: <Users className="h-4 w-4" />,
    badge: "Guide",
    date: "July 2026",
  },
  {
    title:
      "Where Marketers Complain Online, and What It Means If You're Building for Them",
    subtitle: "Top subreddits for marketing tool pain points",
    description:
      "The six highest-signal subreddits for marketing tool complaints — and the three complaint archetypes that reveal exactly what to build next.",
    href: "/blog/where-marketers-complain-online",
    icon: <Target className="h-4 w-4" />,
    badge: "Deep-Dive",
    date: "July 2026",
  },
  {
    title: "Best Subreddits for Validating a Fintech or Billing Tool Idea",
    subtitle: "Where finance and billing pain points surface",
    description:
      "The top subreddits for fintech and billing tool validation — ranked by signal quality, with the five most common billing pain points showing up right now.",
    href: "/blog/best-subreddits-fintech-billing-tool",
    icon: <CreditCard className="h-4 w-4" />,
    badge: "Deep-Dive",
    date: "July 2026",
  },
  {
    title: "Where Freelancers and Agencies Vent About Their Tools",
    subtitle: "Tool complaints from the people who spend their own money",
    description:
      "The top subreddits where freelancers and agencies complain about project management, CRM, invoicing, and collaboration tools — and why they're your best early customers.",
    href: "/blog/where-freelancers-agencies-vent-tools",
    icon: <Briefcase className="h-4 w-4" />,
    badge: "Deep-Dive",
    date: "July 2026",
  },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Blog", item: "/blog" },
        ]}
      />
      <Header />

      <main className="flex w-full flex-col">
        <PageHero
          badge="ThreddIQ Articles & Research"
          badgeIcon={<Sparkles className="size-2.5" strokeWidth={2.5} />}
          title={
            <>
              The <span className="text-[#c2410c]">Blog</span>
            </>
          }
          description="Research-backed insights, data studies, and practical guides for founders who want to build software with validated market demand."
        />

        <GridSection>
          <div className="px-4 py-12 sm:px-10 sm:py-16">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {blogPosts.map((post) => (
                <Link
                  key={post.href}
                  href={post.href}
                  className="group flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs transition-all hover:border-neutral-400 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex size-9 items-center justify-center rounded-lg border border-black/5 bg-orange-50 text-[#c2410c] transition-colors group-hover:bg-orange-100 [&_svg]:size-4">
                      {post.icon}
                    </div>
                    {post.badge && (
                      <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[10px] font-medium tracking-[0.08em] text-neutral-600 uppercase">
                        {post.badge}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-lg leading-snug font-medium text-balance text-neutral-900 transition-colors group-hover:text-[#c2410c]">
                    {post.title}
                  </h2>
                  {post.subtitle && (
                    <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                      {post.subtitle}
                    </p>
                  )}

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-neutral-600">
                    {post.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-4">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors group-hover:text-[#c2410c]">
                      Read post
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </GridSection>
      </main>

      <NewsletterSignup source="blog" />
      <Footer />
    </div>
  );
}
