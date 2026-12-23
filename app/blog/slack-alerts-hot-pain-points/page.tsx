/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  ArrowRight,
  Bell,
  Check,
  Settings,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { GridSection, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title:
    "Scan-Completion Slack Alerts for Reddit Pain Points (Native Alerts Planned)",
  description:
    "Use Studio Master signed webhooks with Zapier, Make, or your own receiver to post scan-completion alerts to Slack. Native real-time Slack alerts are planned and not available yet.",
  path: "/blog/slack-alerts-hot-pain-points",
});

const currentState = [
  {
    label: "Works today",
    tone: "live" as const,
    title: "Signed scan-completion webhooks",
    desc: "Studio Master sends one signed POST to your HTTPS receiver after a scan finishes. Connect it to Zapier, Make, or your own API to post an update in Slack.",
  },
  {
    label: "Works today",
    tone: "live" as const,
    title: "Weekly email digest",
    desc: "Users with email notifications enabled receive a weekly email with their top pain points from the past 7 days and their most active keyword.",
  },
  {
    label: "Planned",
    tone: "planned" as const,
    title: "Native Slack app and real-time alerts",
    desc: "Native Slack authorization, per-post instant alerts, team channels, and keyword triggers are planned. They are not available yet.",
  },
];

const steps = [
  {
    icon: <Settings className="h-6 w-6 text-[#c2410c]" />,
    title: "Get Studio Master and open Integrations",
    desc: "Outbound webhooks are included with Studio Master. In the dashboard, go to Settings > Integrations and find the Outbound webhooks section.",
  },
  {
    icon: <Zap className="h-6 w-6 text-[#c2410c]" />,
    title: "Create a receiver that posts to Slack",
    desc: "Use an automation tool such as Zapier (Webhooks by Zapier Catch Hook, then Slack) or Make (Custom webhook, then Slack), or point the webhook at your own API. The receiver must use a public HTTPS URL. Delivery rejects localhost, private network addresses, and hostnames that resolve to private IP addresses.",
  },
  {
    icon: <Bell className="h-6 w-6 text-[#c2410c]" />,
    title: "Save the webhook URL and enable scan.completed",
    desc: "Paste the HTTPS receiver URL in Settings > Integrations. Enter a signing secret of at least 8 characters. If no secret is saved yet, you can leave the field blank to auto-generate one; on later saves, a blank field keeps the current secret. Keep Send scan.completed events checked and select Save webhook. Copy a generated secret when it appears, because ThreddIQ shows it only once.",
  },
  {
    icon: <ShieldCheck className="h-6 w-6 text-[#c2410c]" />,
    title: "Send a test event and format your Slack message",
    desc: "Select Send test and confirm that the receiver gets HTTP 2xx. The test event uses event webhook.test and data { message, test: true }. In Zapier or Make, map real scan.completed fields to your Slack message: data.keyword, data.newPainPoints, data.reportUrl, and data.miningDepth. If you run your own receiver, verify the signature before you post to Slack.",
  },
];

const payloadFields = [
  { label: "event", value: '"scan.completed" or "webhook.test"' },
  { label: "id", value: "Unique event ID" },
  { label: "createdAt", value: "ISO timestamp for the event" },
  { label: "data.reportId", value: "Scan report ID" },
  { label: "data.runId", value: "Mining run ID" },
  { label: "data.keyword", value: "Keyword used for the scan" },
  { label: "data.miningDepth", value: "basic, deep, advanced, or ultra" },
  { label: "data.postsFetched", value: "Posts fetched in the run" },
  {
    label: "data.postsMatched",
    value: "Posts that matched the problem patterns",
  },
  { label: "data.commentsFetched", value: "Comments fetched in the run" },
  { label: "data.newPainPoints", value: "New pain points saved in the run" },
  {
    label: "data.reportUrl",
    value: "Link to the report (omitted from test events)",
  },
];

const plannedItems = [
  {
    title: "Native Slack app",
    desc: "One-click Slack authorization, a channel picker, and formatted Slack messages without a third-party automation tool.",
  },
  {
    title: "Real-time pain-point alerts",
    desc: "An alert for each matching Reddit post the moment it appears. Today, a webhook fires once after a scan finishes.",
  },
  {
    title: "Keyword, score, and budget filters",
    desc: "Per-channel triggers for keywords, minimum pain scores, competitors, and budget mentions.",
  },
  {
    title: "Alert schedules and team channels",
    desc: "Instant, hourly, or daily delivery and native Discord, Teams, or Slack channel routing. For scheduled alerts and channel notifications, only the weekly email digest and scan-completion webhooks exist today.",
  },
  {
    title: "Custom keyword triggers",
    desc: "Saved keyword triggers that run without starting a scan. Today every scan accepts your keyword, and Studio Master adds custom patterns to a scan.",
  },
];

const tips = [
  {
    title: "Route by keyword in your automation",
    desc: "The webhook sends one event per completed scan. In Zapier or Make, filter on data.keyword if you want different scans to post to different Slack channels.",
  },
  {
    title: "Use data.reportUrl as the call to action",
    desc: "The payload includes counts and a report link, not individual pain-point titles or quotes. Link to data.reportUrl so teammates can open the scored pain points and source threads.",
  },
  {
    title: "Verify the signature in your own API",
    desc: 'Each request includes X-PainPointMiner-Event, X-PainPointMiner-Timestamp, and X-PainPointMiner-Signature. Compute sha256=HMAC_SHA256(secret, timestamp + "." + rawBody) and compare it before you trust the payload.',
  },
  {
    title: "Remember when the event fires",
    desc: "The webhook runs after a scan completes. It does not watch Reddit continuously and it does not alert on each new post. Real-time alerts are planned and not available yet.",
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
                <Zap className="h-3.5 w-3.5" /> Tutorial
              </div>
              <h1 className="font-display mb-8 text-3xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                How to send{" "}
                <span className="text-[#c2410c]">scan-completion alerts</span>
                <br className="hidden md:block" /> to Slack
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-neutral-600">
                ThreddIQ does not have a native Slack app or real-time per-post
                alerts yet. You can send a signed webhook when a scan finishes
                on Studio Master. This guide shows how to route that event to
                Slack with Zapier, Make, or your own API. Native Slack alerts
                and instant keyword triggers are planned.
              </p>
            </header>

            <section className="mb-16">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                What works today and what is planned
              </h2>
              <div className="grid gap-4 md:grid-cols-3">
                {currentState.map((item) => (
                  <div
                    key={item.title}
                    className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                  >
                    <span
                      className={
                        item.tone === "live"
                          ? "inline-flex w-fit items-center gap-1.5 rounded-md bg-[#e8f5ec] px-2.5 py-1 font-mono text-[11px] font-medium text-[#1c6e30]"
                          : "inline-flex w-fit items-center gap-1.5 rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1 font-mono text-[11px] font-medium text-[#9a3412]"
                      }
                    >
                      {item.tone === "live" ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Bell className="h-3 w-3" />
                      )}
                      {item.label}
                    </span>
                    <h3 className="font-display mt-4 text-lg leading-snug font-medium text-neutral-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-14">
              <h2 className="font-display mb-8 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                What you'll build
              </h2>
              <p className="mb-10 text-base leading-relaxed text-neutral-600 sm:text-lg">
                By the end of this guide, a completed scan sends a webhook event
                to your receiver. Your receiver formats the event and posts a
                short update in Slack with the keyword, the number of new pain
                points, and a link to the report. The message arrives after the
                scan finishes, not when each Reddit post appears.
              </p>
              <div className="space-y-8">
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
              <h2 className="font-display mb-6 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                What the webhook sends
              </h2>
              <p className="mb-8 max-w-3xl text-base leading-relaxed text-neutral-600">
                Every signed webhook POST has a JSON body with this shape. A
                test event uses{" "}
                <code className="font-mono text-sm">webhook.test</code> and only
                includes{" "}
                <code className="font-mono text-sm">
                  {"{ message, test: true }"}
                </code>{" "}
                in <code className="font-mono text-sm">data</code>.
              </p>
              <div className="space-y-3">
                {payloadFields.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col gap-1 rounded-xl border border-neutral-200 p-4 sm:flex-row sm:items-baseline sm:gap-4 sm:p-5"
                  >
                    <span className="min-w-[190px] font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                      {item.label}
                    </span>
                    <span className="text-sm font-medium text-neutral-800 sm:text-base">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-neutral-500">
                The payload does not include individual pain-point titles,
                quotes, or scores. Open{" "}
                <code className="font-mono">data.reportUrl</code> to read the
                full report.
              </p>
              <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm leading-relaxed text-neutral-600">
                <p className="font-medium text-neutral-900">
                  Signature headers for your own receiver
                </p>
                <p className="mt-2">
                  Each request includes{" "}
                  <code className="font-mono text-xs">
                    X-PainPointMiner-Event
                  </code>
                  ,{" "}
                  <code className="font-mono text-xs">
                    X-PainPointMiner-Timestamp
                  </code>
                  , and{" "}
                  <code className="font-mono text-xs">
                    X-PainPointMiner-Signature
                  </code>
                  .
                </p>
                <p className="mt-2">
                  The signature is{" "}
                  <code className="font-mono text-xs break-all">
                    sha256=HMAC_SHA256(secret, timestamp + "." + rawBody)
                  </code>
                  . Compare it with the raw body before you trust the event.
                </p>
              </div>
            </section>

            <section className="mb-16">
              <div className="mb-8 flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                  Planned: native Slack alerts
                </h2>
                <span className="rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1 font-mono text-[11px] font-medium text-[#9a3412]">
                  Not available yet
                </span>
              </div>
              <p className="mb-8 max-w-3xl text-base leading-relaxed text-neutral-600">
                These features are planned and not available yet. They are not
                part of the current product:
              </p>
              <div className="grid gap-6 md:grid-cols-2">
                {plannedItems.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg leading-snug font-medium text-pretty text-neutral-900 sm:text-xl">
                        {item.title}
                      </h3>
                      <span className="rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-neutral-600 uppercase">
                        Planned
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="font-display mb-10 text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Tips for the current webhook
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {tips.map((tip, i) => (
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
                &ldquo;Today, ThreddIQ sends a weekly email digest and signed
                scan-completion webhooks on Studio Master. It does not have a
                native Slack app or real-time per-pain-point alerts yet. Those
                features are planned.&rdquo;
              </blockquote>
            </section>

            <div className="relative mt-16 flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50" />
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                <Bell className="h-5 w-5 text-[#c2410c]" />
              </div>
              <h2 className="font-display mb-6 text-center text-2xl leading-[1.15] font-medium tracking-tight text-pretty text-neutral-900 sm:text-3xl md:text-4xl">
                Connect a{" "}
                <span className="text-[#c2410c]">scan-completion webhook</span>
              </h2>
              <p className="mb-8 max-w-xl text-center text-base leading-relaxed text-neutral-600">
                Outbound webhooks are included with Studio Master. Open Settings
                &gt; Integrations to add your HTTPS receiver and send a test
                event. Native Slack alerts are planned and not available yet.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/pricing" className={cn(primaryBtn, "h-10")}>
                  See Studio Master plan <ArrowRight className="size-4" />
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
