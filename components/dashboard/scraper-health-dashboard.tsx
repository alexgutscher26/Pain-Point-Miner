"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  TrendingUp,
  Clock,
  RefreshCcw,
  ExternalLink,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
} from "recharts";
import { cn } from "@/lib/utils";
import { iconTile, secondaryBtn } from "@/components/landing/primitives";

type HealthStats = {
  subHealth: {
    subreddit: string;
    successRate: number;
    totalRequests: number;
  }[];
  avgPostsPerScan: number;
  dailyTrend: {
    date: string;
    runs: number;
    successRate: number;
    discovery: number;
  }[];
  totalScans: number;
  successRate: number;
};

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="animate-in fade-in rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xs duration-200">
        <p className="mb-2 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
          {label}
        </p>
        <div className="space-y-1">
          {payload.map((item: any) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}:
              </span>
              <span className="font-mono text-xs font-medium text-neutral-900">
                {item.value}
                {item.name === "Success Rate" ? "%" : ""}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export function ScraperHealthDashboard() {
  const [stats, setStats] = useState<HealthStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stats/health");
      if (res.ok) {
        setStats(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch health stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((key) => (
            <div
              key={key}
              className="h-36 rounded-xl border border-neutral-200 bg-white shadow-xs"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 border-t border-neutral-200 pt-8 xl:grid-cols-3">
          <div className="h-96 rounded-xl border border-neutral-200 bg-white shadow-xs xl:col-span-2" />
          <div className="h-96 rounded-xl border border-neutral-200 bg-white shadow-xs" />
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-neutral-200 bg-white px-6 py-16 text-center shadow-xs">
        <span
          className={cn(
            iconTile,
            "size-6 rounded-md bg-orange-400 text-neutral-900",
          )}
        >
          <Activity className="size-3.5" strokeWidth={2.5} />
        </span>
        <h3 className="font-display mt-4 text-2xl leading-[1.2] font-medium text-neutral-900">
          No Health Data Available
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
          Initiate your first investigation to begin tracking operational
          metrics.
        </p>
      </div>
    );
  }

  return (
    <div>
      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                <Activity className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Live reliability
              </span>
            </div>
            <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              Scraper Health &amp; Reliability
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-500">
              Real-time monitoring of Reddit API performance and ingestion
              status.
            </p>
          </div>
          <button
            onClick={fetchStats}
            aria-label="Refresh health stats"
            className={cn(secondaryBtn, "w-fit shrink-0 px-3.5 py-1.5 text-xs")}
          >
            <RefreshCcw className="size-3.5" />
            Refresh
          </button>
        </div>

        {/* Hero Metrics */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <HealthCard
            title="Overall Success Rate"
            value={`${stats.successRate}%`}
            subtext="Last 7 days of scheduled jobs"
            variant="success"
            icon={<CheckCircle2 className="size-4" strokeWidth={2.5} />}
          />
          <HealthCard
            title="Avg Posts Per Scan"
            value={stats.avgPostsPerScan.toString()}
            subtext="Volume of data ingested per run"
            variant="warning"
            icon={<BarChart3 className="size-4" strokeWidth={2.5} />}
          />
          <HealthCard
            title="Total API Operations"
            value={stats.totalScans.toString()}
            subtext="Unique investigation runs executed"
            variant="info"
            icon={<Activity className="size-4" strokeWidth={2.5} />}
          />
        </div>
      </section>

      <div className="mt-10 grid grid-cols-1 items-start gap-6 border-t border-neutral-200 pt-8 sm:pt-10 xl:grid-cols-3">
        {/* Trend Chart */}
        <div className="min-w-0 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs xl:col-span-2">
          <div className="flex flex-col gap-3 border-b border-neutral-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
                <TrendingUp className="size-2.5" strokeWidth={2.5} />
              </span>
              <h3 className="font-display text-xl leading-snug font-medium text-neutral-900">
                Discovery &amp; Ingestion Trend
              </h3>
            </div>
            <div className="flex items-center gap-4 font-mono text-[11px] text-neutral-500">
              <div className="flex items-center gap-1.5">
                <div className="size-2 rounded-full bg-neutral-900" />
                <span>Pain Points Found</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="size-2 rounded-full bg-neutral-400" />
                <span>Success Rate (%)</span>
              </div>
            </div>
          </div>

          <div className="h-[300px] w-full min-w-0 pt-5">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={stats.dailyTrend}>
                <defs>
                  <linearGradient
                    id="colorDiscovery"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#171717" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#171717" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e5e5e5"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#737373"
                  fontSize={10}
                  tickFormatter={(val) => val.split("-").slice(1).join("/")}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="discovery"
                  stroke="#171717"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorDiscovery)"
                  name="Pain Points"
                />
                <Line
                  type="monotone"
                  dataKey="successRate"
                  stroke="#a3a3a3"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  dot={false}
                  name="Success Rate"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subreddit Performance */}
        <div className="min-w-0 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 border-b border-neutral-200 pb-4">
            <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
              <Clock className="size-2.5" strokeWidth={2.5} />
            </span>
            <h3 className="font-display text-xl leading-snug font-medium text-neutral-900">
              Top Subreddits
            </h3>
          </div>

          <div className="mt-4 space-y-2.5">
            {stats.subHealth.map((sub) => (
              <div
                key={sub.subreddit}
                className="rounded-lg border border-neutral-200 bg-neutral-50 p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <a
                    href={`https://reddit.com/r/${sub.subreddit}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
                  >
                    <span className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-neutral-600">
                      r/{sub.subreddit}
                    </span>
                    <ExternalLink className="size-3 text-neutral-400 transition-colors group-hover:text-[#c2410c]" />
                  </a>
                  <span
                    className={cn(
                      "font-mono text-xs font-medium",
                      sub.successRate > 90
                        ? "text-[#1c6b30]"
                        : sub.successRate > 70
                          ? "text-[#c2410c]"
                          : "text-neutral-900",
                    )}
                  >
                    {sub.successRate}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-neutral-200 ring-inset">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-1000",
                      sub.successRate > 90
                        ? "bg-[#1c6b30]"
                        : sub.successRate > 70
                          ? "bg-[#c2410c]"
                          : "bg-neutral-900",
                    )}
                    style={{ width: `${sub.successRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HealthCard({
  title,
  value,
  subtext,
  icon,
  variant,
}: {
  title: string;
  value: string;
  subtext: string;
  icon: React.ReactNode;
  variant: "success" | "warning" | "info";
}) {
  const iconColors = {
    success: "bg-green-400 text-green-900",
    warning: "bg-orange-400 text-neutral-900",
    info: "bg-blue-400 text-blue-900",
  };

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
          {title}
        </span>
        <span
          className={cn(iconTile, "size-8 rounded-lg", iconColors[variant])}
        >
          {icon}
        </span>
      </div>
      <p className="mt-4 font-mono text-[32px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
        {value}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-neutral-500">{subtext}</p>
    </div>
  );
}
