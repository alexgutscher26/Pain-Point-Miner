import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  Search,
  ArrowRight,
  Swords,
  Users,
  MessageCircle,
  Eye,
} from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title:
    "How to Track a Competitor's Complaints on Reddit and Turn Them Into Your Roadmap",
  description:
    "Step-by-step guide to monitoring competitor mentions, complaints, and churn signals on Reddit — and using that intel to build your product roadmap.",
  path: "/blog/track-competitor-complaints-reddit",
});

const steps = [
  {
    icon: <Search className="h-6 w-6 text-[#c2410c]" />,
    title: "Add competitors as tracked entities in ThreddIQ",
    desc: "From your dashboard, add up to 10 competitors as tracked entities. Include their product name, common misspellings, and the tool they're most often compared against. ThreddIQ will scan every post across your tracked subreddits for any mention of these names.",
  },
  {
    icon: <MessageCircle className="h-6 w-6 text-[#c2410c]" />,
    title: "Filter by complaint keywords around competitor names",
    desc: "Not every mention is useful. 'We use [competitor] and it's fine' is not actionable. Set secondary filters to catch complaint-intent posts: '[competitor] is slow,' '[competitor] raised prices,' 'switching from [competitor],' '[competitor] sucks.' These compound filters surface the gold.",
  },
  {
    icon: <Swords className="h-6 w-6 text-[#c2410c]" />,
    title: "Analyze the complaint pattern per competitor",
    desc: "Your dashboard groups complaints by competitor so you can see patterns at a glance. Competitor A might have 40% of complaints about pricing, while Competitor B has 60% about missing features. Their weaknesses become your feature roadmap.",
  },
  {
    icon: <Users className="h-6 w-6 text-[#c2410c]" />,
    title: "Engage with switching signals",
    desc: "When a user says 'I'm looking for an alternative to [competitor]' or 'We're evaluating options,' that's a lead. ThreddIQ flags these as high-intent switching signals. You can export them, tag them in your CRM, or respond directly. Studio Master webhooks can post a scan-completion event to Slack through Zapier or Make; per-signal Slack alerts are planned.",
  },
];

const complaintCategories = [
  {
    label: "Pricing complaints",
    share: "34%",
    desc: "Too expensive, raised prices, bad value for money",
  },
  {
    label: "Feature gaps",
    share: "28%",
    desc: "Missing integrations, limited functionality, bugs",
  },
  {
    label: "Customer support",
    share: "18%",
    desc: "Slow response, unhelpful, automated loops",
  },
  {
    label: "UX / usability",
    share: "12%",
    desc: "Steep learning curve, confusing interface, slow",
  },
  {
    label: "Trust / reliability",
    share: "8%",
    desc: "Downtime, security concerns, data loss",
  },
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
              <span className="text-neutral-900">Tutorial</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Eye className="h-3.5 w-3.5" /> Tutorial
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Track a competitor&apos;s complaints on{" "}
                <span className="text-[#c2410c]">Reddit</span>
                <br className="hidden md:block" /> and turn them into your
                roadmap
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Your competitors&apos; customers are posting their biggest
                frustrations in public — every single day. Here&apos;s how to
                collect that intel automatically and use it to build a product
                roadmap your competitors won&apos;t see coming.
              </p>
            </header>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Why Reddit is better than any competitive research tool
              </h2>
              <div className="grid gap-8 md:grid-cols-2">
                {[
                  {
                    title: "No NDA required",
                    desc: "Competitor customers speak freely on Reddit. They name features they hate, pricing they resent, and support experiences that made them rage. This is market research you can't buy from G2.",
                  },
                  {
                    title: "Churn signals in real time",
                    desc: "A user posting 'We're evaluating alternatives to [competitor]' is a lead that's actively shopping. Traditional competitive intel catches this months later — if at all.",
                  },
                  {
                    title: "Feature requests for your backlog",
                    desc: "Every '[competitor] should have X' thread is a feature request for your product. The market is telling you exactly where your competitor is falling short.",
                  },
                  {
                    title: "Pricing intel straight from buyers",
                    desc: "Users discuss what they pay, what they think is fair, and what would make them switch. That's pricing research without a sales call.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8"
                  >
                    <h3 className="font-display mb-4 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="text-base leading-relaxed text-neutral-600">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The 4-step competitor tracking workflow
              </h2>
              <div className="space-y-10">
                {steps.map((step, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8"
                  >
                    <div className="flex shrink-0 items-center gap-4 md:flex-col md:items-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 text-lg font-medium text-neutral-800">
                        {i + 1}
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5">
                        {step.icon}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {step.title}
                      </h3>
                      <p className="text-base leading-relaxed text-neutral-600 sm:text-lg">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                What competitor complaint data looks like
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                ThreddIQ categorizes every competitor mention by complaint type:
              </p>
              <div className="space-y-4">
                {complaintCategories.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-6 rounded-xl border border-neutral-200 p-5"
                  >
                    <span className="min-w-[80px] text-2xl font-semibold text-[#c2410c]">
                      {c.share}
                    </span>
                    <div className="flex-1">
                      <span className="text-sm font-semibold tracking-wider text-neutral-900 uppercase">
                        {c.label}
                      </span>
                      <p className="text-[13px] text-neutral-500">{c.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Turning complaints into roadmap items
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                {[
                  {
                    title: "High frequency + pricing complaints",
                    desc: "Your competitor's pricing is their biggest weakness. Position yourself as the affordable alternative. Build features that justify the price gap and make switching a no-brainer.",
                  },
                  {
                    title: "High frequency + feature gaps",
                    desc: "This is your product roadmap. Build the feature your competitor won't or can't ship. Every complaint is a prioritization signal from the market.",
                  },
                  {
                    title: "High frequency + support complaints",
                    desc: "Your opportunity is to be the competitor with great onboarding and support. Feature parity + better service is a winning combo when the market is frustrated with both.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                  >
                    <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-neutral-600">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;Every complaint about your competitor is a gift.
                It&apos;s a feature request you didn&apos;t have to pay for,
                validated by a customer you didn&apos;t have to find.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                Your competitors&apos; Reddit threads are a public roadmap with
                their customers doing the research for you. The only question is
                whether you&apos;re reading it.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <Swords className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Start tracking competitors{" "}
                <span className="text-[#c2410c]">today</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                Add your competitors to ThreddIQ and start receiving categorized
                complaint reports. Your next feature roadmap is already being
                written on Reddit.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Track Competitors <ArrowRight className="size-4" />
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
