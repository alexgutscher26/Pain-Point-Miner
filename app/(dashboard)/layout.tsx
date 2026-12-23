import type { Metadata } from "next";
import { getServerSession } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SidebarLinks } from "@/components/dashboard/sidebar-links";
import { DashboardMobileNav } from "@/components/dashboard/mobile-nav";
import { DashboardFooterLinks } from "@/components/dashboard/dashboard-footer-links";
import { resolveCurrentPlan } from "@/lib/plan-resolver";
import { Plus, Crown } from "lucide-react";
import {
  getMonthlyScanUsage,
  getMonthlyUsageSummary,
  isByokAllowed,
} from "@/lib/plan-gating";
import { SystemBanner } from "@/components/dashboard/system-banner";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { TopbarSearch } from "@/components/dashboard/topbar-search";
import { db } from "@/lib/db";
import { userPreferences } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  BrandMark,
  iconTile,
  primaryBtn,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import { buildSignInRedirectPathFromHeaders } from "@/lib/auth-redirect";
import { MobileBottomNav } from "@/components/dashboard/mobile-bottom-nav";
import { TrackedLink } from "@/components/observability/TrackedLink";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Dashboard | ThreddIQ",
  },
  description: "Private workspace for searches, reports, and account settings.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const requestHeaders = await headers();
  const session = await getServerSession(requestHeaders);

  if (!session) {
    redirect(buildSignInRedirectPathFromHeaders(requestHeaders));
  }

  const prefs = await db.query.userPreferences.findFirst({
    where: eq(userPreferences.userId, session.user.id),
  });

  if (!prefs?.onboardingComplete) {
    redirect("/onboarding/step-1");
  }
  const plan = await resolveCurrentPlan({
    userId: session.user.id,
    email: session.user.email,
    requestHeaders,
  });
  const planLabel = `${plan.charAt(0).toUpperCase()}${plan.slice(1)} Plan`;
  const upgradeMessage =
    plan === "professional"
      ? "You have full access to all features."
      : plan === "founder"
        ? "Upgrade to Professional for unlimited subreddits and ultra deep analysis."
        : "Upgrade to Founder or Professional for higher limits.";

  const monthlyScansUsed = await getMonthlyScanUsage(session.user.id);
  const { monthlyScansLimit } = getMonthlyUsageSummary(plan, monthlyScansUsed);
  const byokActive =
    isByokAllowed(plan) && Boolean(prefs?.customApiKey?.trim());

  return (
    <div className="flex min-h-screen bg-white font-sans text-neutral-800 antialiased selection:bg-neutral-900/10">
      {/* Command Palette */}
      <CommandPalette />

      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col self-start border-r border-[#e5e5e5] bg-white lg:flex">
        <div className="flex h-14 shrink-0 items-center border-b border-[#e5e5e5] px-4">
          <BrandMark />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <SidebarLinks />
        </div>

        <div className="shrink-0 border-t border-[#e5e5e5] p-3">
          <div className="mb-3 rounded-xl border border-[#e5e5e5] bg-neutral-50 p-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    iconTile,
                    "size-6 rounded-md bg-orange-400 text-neutral-900",
                  )}
                >
                  <Crown className="size-3" strokeWidth={2.5} />
                </span>
                <p className="text-xs font-medium text-neutral-800">
                  {planLabel}
                </p>
              </div>
              <span className="text-xs font-medium text-neutral-500">
                {byokActive
                  ? "BYOK · Waived"
                  : `${monthlyScansUsed}${monthlyScansLimit === null ? " / ∞" : ` / ${monthlyScansLimit}`} credits`}
              </span>
            </div>

            {/* Usage Meter */}
            <div className="mb-3">
              <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-200">
                <div
                  className="h-full rounded-full bg-neutral-900"
                  style={{
                    width: `${
                      byokActive || monthlyScansLimit === null
                        ? 0
                        : Math.min(
                            100,
                            (monthlyScansUsed / monthlyScansLimit) * 100,
                          )
                    }%`,
                  }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">
                {byokActive
                  ? "BYOK active — monthly scan credit limit waived."
                  : upgradeMessage}
              </p>
            </div>

            <TrackedLink
              href="/dashboard/billing"
              event="upgrade_clicked"
              properties={{ location: "dashboard_sidebar" }}
              className={cn(primaryBtn, "w-full px-3 py-1.5 text-xs")}
            >
              Upgrade Now
            </TrackedLink>
          </div>
          <DashboardFooterLinks />
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative flex min-h-screen min-w-0 flex-1 flex-col overflow-x-clip">
        {/* Topbar */}
        <header className="sticky top-0 z-20 border-b border-[#e5e5e5] bg-white">
          <div className="mx-auto flex h-14 w-full max-w-[1080px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <DashboardMobileNav
                userName={session.user.name ?? "Founder"}
                planLabel={planLabel}
              />
              <span className="truncate text-sm font-medium text-neutral-900 md:hidden">
                {session.user.name
                  ? `Hi, ${session.user.name.split(" ")[0]}`
                  : "Dashboard"}
              </span>
              <TopbarSearch />
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <Link
                href="/dashboard/search"
                className={cn(primaryBtn, "h-8 px-3 text-sm")}
              >
                <Plus className="size-4" />
                <span className="hidden sm:inline">New Scan</span>
                <span className="sm:hidden">Scan</span>
              </Link>
              <span className="hidden h-6 w-px bg-[#e5e5e5] sm:block" />
              <div className="flex items-center gap-2.5">
                <div className="hidden text-right sm:block">
                  <p className="text-sm leading-tight font-medium text-neutral-900">
                    {session.user.name}
                  </p>
                  <p className="text-[11px] leading-tight text-neutral-500">
                    {planLabel}
                  </p>
                </div>
                <div className="flex size-8 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-neutral-100 text-neutral-700">
                  <span className="text-xs font-medium">
                    {session.user.name?.charAt(0) || "U"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Global System Alerts (Used for Runbook Notifications) */}
        <SystemBanner
          isVisible={
            process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true" || false
          }
          message={
            process.env.NEXT_PUBLIC_MAINTENANCE_MESSAGE ||
            "System degraded - using backup sources."
          }
        />

        {/* Dynamic Content inside the 1080px rail */}
        <div className="relative flex-1 pb-20 lg:pb-0">
          <div className="mx-auto min-h-full w-full max-w-[1080px] border-x border-[#e5e5e5] bg-white">
            {children}
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <MobileBottomNav />
      </main>
    </div>
  );
}
