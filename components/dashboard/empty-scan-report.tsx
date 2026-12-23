import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Radar,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";
import {
  buildEmptyScanRecovery,
  type CommunityEvidenceItem,
  type ScanDiagnostics,
} from "@/lib/empty-scan-recovery";

export function EmptyScanReport({
  reportId,
  diagnostics,
  evidence = [],
  timeWindowLabel,
}: {
  reportId: string;
  diagnostics: ScanDiagnostics;
  evidence?: CommunityEvidenceItem[];
  timeWindowLabel?: string | null;
}) {
  const recovery = buildEmptyScanRecovery({
    keyword: diagnostics.keyword,
    subreddits: diagnostics.subreddits,
    status: diagnostics.status,
    reportId,
    timeWindowLabel,
    postsFetched: diagnostics.postsFetched,
    postsMatched: diagnostics.postsMatched,
    postsSkipped: diagnostics.postsSkipped,
    commentsFetched: diagnostics.commentsFetched,
    creditRefunded: diagnostics.creditRefunded,
  });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
        <div className="relative overflow-hidden border-b border-neutral-200 p-6 sm:p-8">
          <div
            aria-hidden
            className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-full"
          />
          <div className="relative max-w-2xl">
            <span
              className={cn(
                iconTile,
                "size-8 rounded-lg bg-orange-400 text-neutral-900",
              )}
            >
              <Radar className="size-4" strokeWidth={2.5} />
            </span>
            <span className="mt-4 block font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
              Scan summary
            </span>
            <h2 className="font-display mt-2 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              {recovery.headline}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-500 sm:text-base">
              {recovery.summary}
            </p>
          </div>
        </div>

        {recovery.creditNote ? (
          <div className="flex items-start gap-3 border-b border-neutral-200 bg-[#e8f5ec] px-6 py-4 sm:px-8">
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-[#1c6e30]"
              strokeWidth={2.5}
            />
            <div>
              <p className="text-sm font-medium text-[#1c6e30]">
                Scan credit returned
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-[#1c6e30]">
                {recovery.creditNote}
              </p>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-px bg-neutral-200 sm:grid-cols-4">
          {recovery.stats.map((stat) => (
            <div key={stat.label} className="bg-white px-5 py-5 sm:px-6">
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                {stat.label}
              </span>
              <p className="font-display mt-2 text-2xl leading-none font-medium tracking-[-0.02em] text-neutral-900 tabular-nums">
                {stat.value}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                {stat.hint}
              </p>
            </div>
          ))}
        </div>
      </section>

      {evidence.length > 0 ? (
        <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-purple-400 text-purple-900")}>
              <MessageSquare className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Voices from this scan
            </span>
          </div>
          <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900">
            Comments worth a second look
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">
            These are the top comments from the threads we read. They did not
            form a scored pain point, but they may still show a useful angle.
          </p>
          <ul className="mt-5 divide-y divide-neutral-200">
            {evidence.map((item) => (
              <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                <blockquote className="border-l-2 border-orange-300 pl-4 text-sm leading-relaxed text-neutral-700">
                  &ldquo;{item.body}&rdquo;
                </blockquote>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 pl-4 text-xs text-neutral-500">
                  {item.subreddit ? (
                    <span className="font-mono">
                      r/{item.subreddit.replace(/^r\//i, "")}
                    </span>
                  ) : null}
                  <span>
                    {item.score} {item.score === 1 ? "upvote" : "upvotes"}
                  </span>
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#c2410c] hover:underline"
                    >
                      Open thread
                      <ExternalLink className="size-3" />
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {diagnostics.subreddits.length > 0 ? (
        <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
              <Users className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Communities checked
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {diagnostics.subreddits.map((sub) => (
              <span
                key={sub}
                className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-xs text-neutral-700"
              >
                r/{sub.replace(/^r\//i, "")}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2">
          <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
            <Sparkles className="size-2.5" strokeWidth={2.5} />
          </span>
          <span className="text-xs font-medium text-neutral-600">
            Get value from this scan
          </span>
        </div>
        <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900">
          Three ways to keep moving
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {recovery.steps.map((step, idx) => (
            <Link
              key={step.title}
              href={step.href}
              className="group flex flex-col justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-5 transition-colors hover:border-neutral-300 hover:bg-white"
            >
              <div>
                <span className="font-mono text-sm font-medium text-[#c2410c]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-2 text-lg leading-snug font-medium text-neutral-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                  {step.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#c2410c] group-hover:underline">
                {step.cta}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
