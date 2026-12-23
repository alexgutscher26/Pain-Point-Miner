import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { constructMetadata, constructOgImageUrl, siteConfig } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  Search,
  Zap,
  Bot,
  Code,
  Key,
  LayoutDashboard,
  Database,
  Terminal,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import {
  GridSection,
  PageHero,
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = constructMetadata({
  title: "Documentation",
  description:
    "Explore documentation, scoring methods, exports, and guides for ThreddIQ Reddit intelligence.",
  path: "/docs",
  ogImage: constructOgImageUrl({
    title: "Documentation",
    description: "Guides, Mining Engine Specs, and Exports",
    badge: "Docs",
    category: "Developer Center",
  }),
});

const docSections = [
  {
    title: "Getting Started",
    icon: <Zap className="h-4 w-4 text-orange-800" />,
    tint: "bg-orange-100 text-orange-800",
    items: [
      "Quickstart guide",
      "Setting up your first scan",
      "Interpreting mining reports",
      "Validating pain points",
    ],
  },
  {
    title: "Mining Engine",
    icon: <Database className="h-4 w-4 text-emerald-700" />,
    tint: "bg-green-100 text-green-800",
    items: [
      "How semantic clustering works",
      "Custom problem patterns",
      "Subreddit filtering rules",
      "Depth vs speed",
    ],
  },
  {
    title: "Intelligence & Scoring",
    icon: <Search className="h-4 w-4 text-orange-800" />,
    tint: "bg-orange-100 text-orange-800",
    items: [
      "Opportunity scoring explained",
      "Validation signals deep dive",
      "Desperation index tracking",
      "Willingness-to-pay analysis",
    ],
  },
  {
    title: "Outputs & Workflow",
    icon: <Terminal className="h-4 w-4 text-indigo-700" />,
    tint: "bg-indigo-100 text-indigo-800",
    items: [
      "Tailored build spec for coding agents",
      "Download build spec as Markdown (.md)",
      "CSV and JSON exports (every plan), Notion on paid plans",
      "Copy and share reports",
    ],
  },
  {
    title: "Integrations & Webhooks",
    icon: <Code className="h-4 w-4 text-emerald-700" />,
    tint: "bg-emerald-100 text-emerald-800",
    items: [
      "Notion export setup (Founder Pass & Studio Master)",
      "Add token and parent page in Settings > Integrations",
      "Signed scan.completed webhooks (Studio Master)",
      "Verify X-PainPointMiner-Signature with HMAC-SHA256",
    ],
  },
  {
    title: "AI Agents & MCP",
    icon: <Bot className="h-4 w-4 text-sky-700" />,
    tint: "bg-sky-100 text-sky-800",
    items: [
      "Create named API keys in Settings > AI Agents",
      "MCP endpoint: POST /api/mcp (Streamable HTTP JSON-RPC)",
      "Tools: reports, build specs, scans, account credits",
      "REST API under /api/v1 with Bearer API-key auth",
    ],
  },
  {
    title: "Account & Billing",
    icon: <Key className="h-4 w-4 text-amber-700" />,
    tint: "bg-amber-100 text-amber-800",
    items: [
      "Lifetime Deal plans (Founder & Studio)",
      "Monthly scan allowances",
      "Account settings",
      "14-day money-back guarantee",
    ],
  },
  {
    title: "Dashboard Guide",
    icon: <LayoutDashboard className="h-4 w-4 text-sky-700" />,
    tint: "bg-sky-100 text-sky-800",
    items: [
      "Mission control overview",
      "Saving and sharing reports",
      "Side-by-side comparison",
      "Subreddit heatmap visualization",
    ],
  },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Documentation", item: "/docs" },
        ]}
      />
      <Header />

      <main className="flex w-full flex-col">
        <PageHero
          badge="Documentation"
          badgeIcon={<BookOpen className="size-2.5" strokeWidth={2.5} />}
          title="ThreddIQ docs"
          description="Everything you need to master Reddit-driven product discovery, read your report, and turn an idea into a build spec."
          actions={
            <>
              <Link href="/sample-report" className={cn(primaryBtn, "h-10")}>
                See a sample report
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/pricing" className={cn(secondaryBtn, "h-10")}>
                View pricing
              </Link>
            </>
          }
        />

        <GridSection>
          <div className="px-4 py-12 sm:px-10 sm:py-16">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {docSections.map((section) => (
                <div
                  key={section.title}
                  className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg border border-black/5",
                        section.tint,
                      )}
                    >
                      {section.icon}
                    </span>
                    <h2 className="font-display text-lg font-medium text-neutral-900">
                      {section.title}
                    </h2>
                  </div>

                  <ul className="mt-4 flex-1 divide-y divide-neutral-200 border-t border-neutral-200">
                    {section.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-center justify-between gap-3 py-2.5 text-sm text-neutral-600"
                      >
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div
              id="ai-agents"
              className="mt-10 scroll-mt-28 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg border border-black/5",
                    "bg-sky-100 text-sky-800",
                  )}
                >
                  <Bot className="h-4 w-4" />
                </span>
                <h2 className="font-display text-xl font-medium text-neutral-900">
                  AI Agents &amp; MCP
                </h2>
              </div>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-neutral-600">
                Connect MCP-compatible AI agents or scripts to ThreddIQ with an
                API key. Create a named key in{" "}
                <Link
                  href="/dashboard/settings"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:text-[#c2410c]"
                >
                  Settings &gt; AI Agents
                </Link>
                . The full key is shown once; ThreddIQ stores only its SHA-256
                hash. Revoking a key stops requests from it immediately.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                  <h3 className="text-sm font-medium text-neutral-900">
                    Authentication &amp; limits
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-neutral-600">
                    <li>
                      Send{" "}
                      <code className="rounded bg-white px-1 py-0.5 font-mono text-xs">
                        Authorization: Bearer &lt;api-key&gt;
                      </code>{" "}
                      on every agent request.
                    </li>
                    <li>
                      Each key allows 120 requests per minute (in-memory
                      limiter, enforced per app instance). Accounts can have up
                      to 10 active keys.
                    </li>
                    <li>
                      Settings shows each key&apos;s prefix, creation date, last
                      used time, and request count.
                    </li>
                    <li>
                      Keys act as the owning account on agent routes: they can
                      read reports, save or categorize reports when the plan
                      allows, and start scans within the account&apos;s plan
                      allowance, credits, depth limits, subreddit limits, and
                      custom-pattern rules.
                    </li>
                    <li>
                      API keys cannot access settings, billing, integrations,
                      API-key management, or admin routes. Those require a
                      signed-in browser session.
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                  <h3 className="text-sm font-medium text-neutral-900">
                    MCP endpoint &amp; tools
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    Endpoint:{" "}
                    <code className="rounded bg-white px-1 py-0.5 font-mono text-xs">
                      POST /api/mcp
                    </code>{" "}
                    (stateless Streamable HTTP JSON-RPC 2.0). Supports{" "}
                    <code className="font-mono text-xs">initialize</code>,{" "}
                    <code className="font-mono text-xs">ping</code>,{" "}
                    <code className="font-mono text-xs">tools/list</code>, and{" "}
                    <code className="font-mono text-xs">tools/call</code>.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-neutral-600">
                    <li>
                      <code className="font-mono text-xs text-neutral-900">
                        list_reports
                      </code>{" "}
                      — list your reports with scores and status.
                    </li>
                    <li>
                      <code className="font-mono text-xs text-neutral-900">
                        get_report
                      </code>{" "}
                      — read pain points, quotes, budget signals, and source
                      links.
                    </li>
                    <li>
                      <code className="font-mono text-xs text-neutral-900">
                        get_build_spec
                      </code>{" "}
                      — generate a Markdown build spec for a pain point.
                    </li>
                    <li>
                      <code className="font-mono text-xs text-neutral-900">
                        start_scan
                      </code>{" "}
                      — start a scan (uses plan allowance/credits).
                    </li>
                    <li>
                      <code className="font-mono text-xs text-neutral-900">
                        get_scan_status
                      </code>{" "}
                      — poll a scan until it completes or fails.
                    </li>
                    <li>
                      <code className="font-mono text-xs text-neutral-900">
                        get_account
                      </code>{" "}
                      — check plan, entitlements, and remaining scan credits.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-sm font-medium text-neutral-900">
                  REST API
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  All{" "}
                  <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-xs">
                    /api/v1
                  </code>{" "}
                  routes require an API key. Successful responses include an{" "}
                  <code className="font-mono text-xs">X-API-Version: v1</code>{" "}
                  header.
                </p>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-neutral-600">
                  <li>
                    <code className="font-mono text-xs text-neutral-900">
                      GET /api/v1/account
                    </code>{" "}
                    — plan, entitlements, and scan credits.
                  </li>
                  <li>
                    <code className="font-mono text-xs text-neutral-900">
                      GET /api/v1/reports
                    </code>{" "}
                    — list reports. Query: limit, savedOnly, category, minScore,
                    days, status.
                  </li>
                  <li>
                    <code className="font-mono text-xs text-neutral-900">
                      GET /api/v1/reports/&#123;id&#125;
                    </code>{" "}
                    — report detail with pain points.
                  </li>
                  <li>
                    <code className="font-mono text-xs text-neutral-900">
                      GET /api/v1/reports/&#123;id&#125;/build-spec
                    </code>{" "}
                    — Markdown build spec. Query: painPointId or painPointIndex
                    (default top-ranked).
                  </li>
                  <li>
                    <code className="font-mono text-xs text-neutral-900">
                      POST /api/v1/scans
                    </code>{" "}
                    — start a scan. Body: keyword, subreddits, customPatterns,
                    miningDepth, timeWindow, idempotencyKey.
                  </li>
                  <li>
                    <code className="font-mono text-xs text-neutral-900">
                      GET /api/v1/scans/&#123;id&#125;
                    </code>{" "}
                    — scan status and pain point count.
                  </li>
                </ul>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  Existing dashboard scan and report routes also accept API
                  keys:{" "}
                  <code className="font-mono text-xs">POST /api/search</code>,{" "}
                  <code className="font-mono text-xs">
                    GET /api/search/status?id=&#123;id&#125;
                  </code>
                  , <code className="font-mono text-xs">GET /api/reports</code>,
                  and{" "}
                  <code className="font-mono text-xs">
                    GET/PATCH /api/reports/&#123;id&#125;
                  </code>
                  . PATCH can save or categorize a report when the plan allows.
                </p>
              </div>

              <div className="mt-5">
                <h3 className="text-sm font-medium text-neutral-900">
                  Quick check
                </h3>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-neutral-200 bg-neutral-950 p-4 font-mono text-xs leading-relaxed text-neutral-100">
                  <code>{`curl -X POST "$APP_URL/api/mcp" \\
  -H "Authorization: Bearer $THREDDIQ_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`}</code>
                </pre>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span
                  className={cn(iconTile, "mt-0.5 bg-blue-400 text-blue-900")}
                >
                  <Code className="size-2.5" strokeWidth={2.5} />
                </span>
                <div>
                  <h2 className="font-display text-xl font-medium text-neutral-900">
                    Need more help?
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500">
                    Send us a note and we will get back to you.
                  </p>
                </div>
              </div>
              <Link
                href={`mailto:${siteConfig.supportEmail}`}
                className={cn(secondaryBtn, "h-9 shrink-0")}
              >
                Contact support
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </GridSection>
      </main>

      <Footer />
    </div>
  );
}
