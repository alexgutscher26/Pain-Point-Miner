import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  ArrowRight,
  Brain,
  BarChart3,
  TrendingUp,
  Target,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title:
    "Reading a Desperation Score: What Actually Makes a Complaint 'Validated'",
  description:
    "Behind the scenes of ThreddIQ's scoring engine — how we separate validated pain points from noise using desperation, frequency, budget signals, and competitive context.",
  path: "/blog/desperation-score-explained",
});

const factors = [
  {
    icon: <TrendingUp className="h-6 w-6 text-[#c2410c]" />,
    title: "Signal frequency across subreddits",
    desc: "A pain point that appears in r/SaaS, r/startups, and r/Entrepreneur in the same week is not a fluke — it is a pattern. The more independent communities a frustration surfaces in, the higher the frequency score. One post is noise. Ten posts across five subreddits is a market.",
    weight: "30% of score",
  },
  {
    icon: <MessageCircle className="h-6 w-6 text-[#c2410c]" />,
    title: "Sentiment intensity and urgency",
    desc: "Natural language processing evaluates the emotional weight. Does the user say 'I wish there was a better way' (curious, low urgency) or 'This is literally costing us hours every week and I'm about to lose my mind' (desperate, high urgency)? The model scores word choice, sentence structure, and contextual cues.",
    weight: "25% of score",
  },
  {
    icon: <Target className="h-6 w-6 text-[#c2410c]" />,
    title: "Budget signal detection",
    desc: "Mentions of specific dollar amounts, price ranges, or willingness-to-pay language trigger the budget signal sub-score. A post that includes 'I'd pay $50/month' scores higher than one with equal desperation but no budget context. Money talk is the strongest single predictor of purchase intent.",
    weight: "20% of score",
  },
  {
    icon: <Brain className="h-6 w-6 text-[#c2410c]" />,
    title: "Workaround complexity",
    desc: "Users who describe manual processes, duct-taped solutions, or multi-tool workflows are living with the problem daily. The more elaborate the workaround, the higher the score — because that user has already invested time solving the problem. They're primed to switch.",
    weight: "15% of score",
  },
  {
    icon: <BarChart3 className="h-6 w-6 text-[#c2410c]" />,
    title: "Competitive awareness and churn risk",
    desc: "If the user mentions a current tool by name and explains why they're frustrated with it, that's a churn signal we can score. Users who name-drop competitors and list specific complaints are further down the purchase funnel than users with generic frustration.",
    weight: "10% of score",
  },
];

const scoreRanges = [
  {
    range: "1–3",
    label: "Casual noise",
    desc: "Mild frustration or hypothetical wondering. Not actionable.",
    color: "bg-neutral-500/10 text-neutral-600",
  },
  {
    range: "4–6",
    label: "Signal emerging",
    desc: "Real frustration but low urgency. Worth monitoring. May grow.",
    color: "bg-amber-500/10 text-amber-700",
  },
  {
    range: "7–8",
    label: "Validated pain point",
    desc: "Clear frustration + workaround or tool mention. Act on this.",
    color: "bg-[#c2410c]/10 text-[#c2410c]",
  },
  {
    range: "9–10",
    label: "Hot buying signal",
    desc: "Desperation + budget + competitor mention. Drop everything.",
    color: "bg-green-500/10 text-green-700",
  },
];

const examples = [
  {
    text: '"Our team has tried three different project management tools. Asana is too bloated, ClickUp is too buggy, and Monday is too expensive. We just want something simple. I\'d happily pay $15/user/month."',
    score: "9.4",
    why: "Multiple tools tried (workaround), specific complaints per tool (competitive awareness), explicit price point (budget signal), team context (buying authority). This is a customer ready to switch.",
  },
  {
    text: '"Why is every analytics tool so overpriced? Frustrating."',
    score: "2.1",
    why: "Generic complaint with no specific tool, no budget context, no workaround mention. The user is venting emotionally, not shopping actively.",
  },
  {
    text: "\"We're currently using Airtable as a CRM because we couldn't find anything that fit. It's a hack and it's breaking. If there's a lightweight CRM that integrates with Gmail and Slack, we'd pay up to $50/seat.\"",
    score: "8.8",
    why: "Elaborate workaround (Airtable as CRM), specific integration requirements (Gmail + Slack), budget per seat mentioned. High intent.",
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
              <span className="text-neutral-900">Methodology</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Brain className="h-3.5 w-3.5" /> Methodology
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Reading a{" "}
                <span className="text-[#c2410c]">desperation score</span>
              </h1>
              <em className="mb-5 block text-base font-medium text-neutral-500 sm:text-lg">
                What actually makes a complaint &ldquo;validated&rdquo;
              </em>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Every Reddit post ThreddIQ scans gets a desperation score from 1
                to 10. It&apos;s the single most important number in our system
                — and once you understand how it works, you&apos;ll never look
                at a complaint the same way again.
              </p>
            </header>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The five factors behind every score
              </h2>
              <p className="mb-12 text-base leading-relaxed text-neutral-600 sm:text-lg">
                No single factor determines the score. It&apos;s a weighted
                composite of five signals, each contributing to the final
                number:
              </p>
              <div className="space-y-10">
                {factors.map((f, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#c2410c]/20 bg-[#c2410c]/5">
                      {f.icon}
                    </div>
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-3">
                        <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                          {f.title}
                        </h3>
                        <span className="rounded-full bg-neutral-500/10 px-3 py-0.5 text-[11px] font-semibold tracking-[0.12em] text-neutral-600 uppercase">
                          {f.weight}
                        </span>
                      </div>
                      <p className="text-base leading-relaxed text-neutral-600">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Score ranges: what each tier means for you
              </h2>
              <div className="space-y-4">
                {scoreRanges.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-baseline gap-6 rounded-xl border border-neutral-200 p-6"
                  >
                    <span className="min-w-[60px] text-3xl font-semibold text-neutral-900">
                      {r.range}
                    </span>
                    <div>
                      <span
                        className={`inline-block rounded-full px-3 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase ${r.color}`}
                      >
                        {r.label}
                      </span>
                      <p className="mt-2 text-[15px] text-neutral-500">
                        {r.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                See it in action
              </h2>
              <div className="space-y-8">
                {examples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                  >
                    <div className="mb-4 flex items-center gap-4">
                      <span className="text-4xl font-medium text-[#c2410c]">
                        {ex.score}
                      </span>
                      <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                        Desperation Score
                      </span>
                    </div>
                    <p className="mb-4 text-lg leading-relaxed text-neutral-800 italic">
                      {ex.text}
                    </p>
                    <div className="rounded-xl border border-neutral-200 bg-neutral-100 p-5">
                      <p className="text-sm leading-relaxed text-neutral-600">
                        <span className="font-medium text-neutral-700">
                          Why this score:
                        </span>{" "}
                        {ex.why}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;The desperation score is the single most useful signal we
                track. It cuts through the noise and tells us exactly which
                threads to drop everything for.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                The desperation score turns Reddit from a firehose of opinions
                into a ranked list of market opportunities. Every post gets a
                number. Every number tells you what to do next.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <BarChart3 className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                See every post&apos;s{" "}
                <span className="text-[#c2410c]">score</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                ThreddIQ scores every Reddit pain point across your niche. Stop
                guessing which complaints matter. Start building what people
                will actually pay for.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Try the Score Engine <ArrowRight className="size-4" />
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
