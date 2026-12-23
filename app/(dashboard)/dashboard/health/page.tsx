import { Activity } from "lucide-react";
import { ScraperHealthDashboard } from "@/components/dashboard/scraper-health-dashboard";
import { getServerSession } from "@/lib/auth";
import { buildSignInRedirectPathFromHeaders } from "@/lib/auth-redirect";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

export default async function ScraperHealthPage() {
  const requestHeaders = await headers();
  const session = await getServerSession(requestHeaders);

  if (!session) {
    redirect(buildSignInRedirectPathFromHeaders(requestHeaders));
  }

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Page Header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <Activity className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Operational Intelligence
            </span>
          </div>
          <h1 className="font-display mt-3 max-w-3xl text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
            System Health
          </h1>
          <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
            Monitor the throughput and reliability of your automated market
            research systems.
          </p>
        </div>
      </header>

      <div className="px-4 py-10 sm:px-10 sm:py-14">
        <ScraperHealthDashboard />
      </div>
    </div>
  );
}
