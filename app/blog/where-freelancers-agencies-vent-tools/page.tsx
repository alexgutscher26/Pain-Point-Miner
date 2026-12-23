/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { ArrowRight, Users, Briefcase, Zap } from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "Where Freelancers and Agencies Vent About Their Tools",
  description:
    "The top subreddits where freelancers and agencies complain about project management, CRM, invoicing, and collaboration tools — and what those complaints mean for your product roadmap.",
  path: "/blog/where-freelancers-agencies-vent-tools",
});

const freelancerSubs = [
  {
    name: "r/freelance",
    desc: "The central hub for independent professionals. Tool complaints here cover the full lifecycle — finding clients, managing projects, sending invoices, getting paid. High density of budget-specific complaints because freelancers spend their own money on tools.",
    focus: "CRM, invoicing, project management, payments",
    score: "10/10",
  },
  {
    name: "r/Upwork",
    desc: "Upwork freelancers live and die by the platform. Their complaints about proposal systems, payment protection, and client communication expose broader freelancer-platform pain points. Useful for anyone building tools for the gig economy.",
    focus: "Platform fees, proposals, payments",
    score: "8/10",
  },
  {
    name: "r/webdev",
    desc: "Web dev freelancers complain about client management, scope creep, and tool sprawl. Their 'does anyone have a tool that…' posts are feature requests with immediate purchase intent.",
    focus: "Client management, hosting, communication",
    score: "8/10",
  },
  {
    name: "r/agency",
    desc: "Agency owners manage teams, tools, and client expectations simultaneously. Their complaints are systemic — they reveal gaps in tools designed for individual freelancers that break at the agency level.",
    focus: "Team collaboration, reporting, billing",
    score: "9/10",
  },
  {
    name: "r/Entrepreneur",
    desc: "Solo founders and freelancers often blur together here. Tool complaints are practical and cost-aware. Look for threads about 'what tool do you wish existed' — they're literally describing your next product.",
    focus: "All categories — broad signal",
    score: "7/10",
  },
  {
    name: "r/DigitalMarketing",
    desc: "Freelance marketers complain about reporting tools, client dashboards, and campaign management. These complaints often include exact budgets and tool-stack details.",
    focus: "Reporting, dashboards, campaign tools",
    score: "7/10",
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
              <span className="text-neutral-900">Industry Deep-Dive</span>
            </div>
            <header className="mb-12">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[#c2410c] uppercase">
                <Briefcase className="h-3.5 w-3.5" /> Industry Deep-Dive
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Where freelancers and agencies{" "}
                <span className="text-[#c2410c]">vent about their tools</span>
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                Freelancers and agencies spend more on SaaS per person than
                almost any other segment. They also switch tools more frequently
                — making their complaints the most actionable market research
                you'll find.
              </p>
            </header>

            <section className="mb-14">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                The highest-signal subreddits for freelancer & agency tools
              </h2>
              <p className="mb-10 text-base leading-relaxed text-neutral-600 sm:text-lg">
                These communities are rich with tool-switching announcements,
                pricing complaints, and feature requests disguised as rants.
              </p>
              <div className="space-y-8">
                {freelancerSubs.map((sub, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition-all hover:shadow-sm sm:p-8"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                          {sub.name}
                        </h3>
                        <span className="text-sm font-medium text-neutral-500">
                          Signal density: {sub.score}
                        </span>
                      </div>
                      <span className="rounded-full bg-[#c2410c]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#c2410c] uppercase">
                        {sub.score}
                      </span>
                    </div>
                    <p className="mb-4 text-base leading-relaxed text-neutral-600">
                      {sub.desc}
                    </p>
                    <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      <Zap className="h-3.5 w-3.5 text-[#c2410c]" /> {sub.focus}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-10">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Common freelancer tool complaints (and what they mean)
              </h2>
              <p className="mb-8 text-base leading-relaxed text-neutral-600">
                After tracking these subreddits for months, here are the
                recurring complaint patterns that signal genuine product
                opportunities:
              </p>
              <div className="space-y-4">
                {[
                  {
                    complaint:
                      '"I"m managing invoices, proposals, and contracts in three different tools"',
                    opportunity:
                      "Freelancers want an all-in-one business management tool. The tools exist, but none do all three well. Integration or consolidation play.",
                  },
                  {
                    complaint:
                      '"My client keeps asking for status updates and I hate sending manual emails"',
                    opportunity:
                      "Client-facing dashboards are underbuilt for freelancers. Most project management tools are built for teams, not for solo operators sharing read-only views with clients.",
                  },
                  {
                    complaint:
                      '"I spent 3 hours this week on expense tracking for tax season"',
                    opportunity:
                      "Automated expense tracking with tax categorization is a clear pain point. Freelancers dread tax season and would pay monthly to reduce the pain.",
                  },
                  {
                    complaint:
                      '"Every CRM is overkill for a solo freelancer — I just want a simple contact tracker"',
                    opportunity:
                      "The 'too much tool' problem is acute for freelancers. Lightweight, single-purpose tools that do one thing well have a loyal audience.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-neutral-200 p-5"
                  >
                    <p className="mb-1 text-base text-neutral-900 italic">
                      "{item.complaint}"
                    </p>
                    <p className="text-[15px] text-neutral-500">
                      {item.opportunity}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Why freelancers are your best early customers
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  {
                    title: "They make purchase decisions alone",
                    desc: "No procurement committee, no manager approval. If they like your tool, they buy it today.",
                  },
                  {
                    title: "They're vocal about switching",
                    desc: "A freelancer who cancels a tool will post about it, explaining exactly why. Free competitive research.",
                  },
                  {
                    title: "They pay with their own money",
                    desc: "Price sensitivity means they'll tell you exactly what your tool is worth. Painful feedback, but invaluable for pricing.",
                  },
                  {
                    title: "They scale with you",
                    desc: "A solo freelancer today might run an agency in 3 years. Early adopters become enterprise customers.",
                  },
                ].map((tip, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                  >
                    <h3 className="font-display mb-3 text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                      {tip.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-neutral-600">
                      {tip.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16 rounded-2xl border border-l-4 border-neutral-200 border-l-[#c2410c] bg-white px-6 py-8 sm:px-10 sm:py-10">
              <blockquote className="font-display text-lg leading-relaxed font-medium text-neutral-900 sm:text-xl">
                &ldquo;Freelancers don't have the luxury of bad tools. Every
                minute spent fighting their software is a minute they're not
                earning. That's why their complaints are so specific — they've
                already calculated exactly how much each friction point costs
                them.&rdquo;
              </blockquote>
            </section>

            <section className="mb-16 border-t border-neutral-200 py-16 text-center">
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-600 italic">
                See our full{" "}
                <Link
                  href="/resources/best-subreddits-by-industry"
                  className="font-medium text-[#c2410c] underline underline-offset-4 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  Best Subreddits by Industry
                </Link>{" "}
                resource for the complete list of communities worth tracking.
              </p>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <Users className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Know what freelancers are{" "}
                <span className="text-[#c2410c]">complaining about</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                ThreddIQ tracks freelancer and agency communities around the
                clock. Get notified the moment someone describes the exact tool
                gap you're filling.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/sign-up" className={cn(primaryBtn, "h-10")}>
                  Track Freelancer Pain Points <ArrowRight className="size-4" />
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
