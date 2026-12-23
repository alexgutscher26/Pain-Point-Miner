"use client";

import Link from "next/link";
import {
  Zap,
  Search,
  FileText,
  Flame,
  Compass,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

interface DashboardQuickActionsProps {
  latestReportId?: string | null;
  latestReportKeyword?: string | null;
  topOpportunityReportId?: string | null;
  topOpportunityTitle?: string | null;
  className?: string;
}

const ACTION_TINTS = {
  orange: "bg-orange-400 text-neutral-900",
  blue: "bg-blue-400 text-blue-900",
  green: "bg-green-400 text-green-900",
  purple: "bg-purple-400 text-purple-900",
};

export function DashboardQuickActions({
  latestReportId,
  latestReportKeyword,
  topOpportunityReportId,
  topOpportunityTitle,
  className = "",
}: DashboardQuickActionsProps) {
  const actions = [
    {
      href: "/dashboard/search",
      tint: ACTION_TINTS.orange,
      icon: <Search className="size-4" strokeWidth={2.5} />,
      title: "Start Live Scan",
      desc: "Mine Reddit posts & comments",
    },
    {
      href: latestReportId
        ? `/dashboard/reports/${latestReportId}`
        : "/dashboard/reports",
      tint: ACTION_TINTS.blue,
      icon: <FileText className="size-4" strokeWidth={2.5} />,
      title: "Latest Dossier",
      desc: latestReportKeyword
        ? `"${latestReportKeyword}"`
        : "View all saved reports",
    },
    {
      href: topOpportunityReportId
        ? `/dashboard/reports/${topOpportunityReportId}`
        : "/dashboard/reports",
      tint: ACTION_TINTS.green,
      icon: <Flame className="size-4" strokeWidth={2.5} />,
      title: "#1 Opportunity",
      desc: topOpportunityTitle || "Highest-scored friction point",
    },
    {
      href: "/niches",
      tint: ACTION_TINTS.purple,
      icon: <Compass className="size-4" strokeWidth={2.5} />,
      title: "Pre-Mined Niches",
      desc: "Curated industry intelligence",
    },
  ];

  return (
    <div
      className={cn(
        "rounded-xl border border-neutral-200 bg-white shadow-xs",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              iconTile,
              "size-8 rounded-lg bg-purple-400 text-purple-900",
            )}
          >
            <Zap className="size-4" strokeWidth={2.5} />
          </span>
          <div>
            <h4 className="font-display text-base leading-tight font-medium tracking-tight text-neutral-900">
              Quick Actions Panel
            </h4>
            <p className="mt-0.5 text-xs text-neutral-500">
              One-click shortcuts to key workflows
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => (
          <Link
            key={action.title}
            href={action.href}
            className="group flex items-start gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 transition-colors hover:border-neutral-400 hover:bg-white"
          >
            <span className={cn(iconTile, "size-8 rounded-lg", action.tint)}>
              {action.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-neutral-900">
                  {action.title}
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-neutral-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#c2410c]" />
              </span>
              <span className="mt-1 line-clamp-1 block text-xs text-neutral-500">
                {action.desc}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
