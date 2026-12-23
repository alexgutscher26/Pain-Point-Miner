"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Database,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { primaryBtn, secondaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";
import type {
  FreeToolPoint,
  FreeToolResult,
  FreeToolSlug,
} from "@/lib/free-tools";

type FreeToolClientProps = {
  slug: FreeToolSlug;
  icon: ReactNode;
  inputLabel: string;
  placeholder: string;
  buttonText: string;
  inputType?: "text" | "url";
  examples: ReadonlyArray<{ label: string; value: string }>;
  requiredMessage: string;
  idleMessage: string;
};

export function FreeToolClient({
  slug,
  icon,
  inputLabel,
  placeholder,
  buttonText,
  inputType = "text",
  examples,
  requiredMessage,
  idleMessage,
}: FreeToolClientProps) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<FreeToolResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function runTool(rawQuery?: string) {
    if (loading) return;
    const value = (rawQuery ?? query).trim();
    if (!value) {
      setError(requiredMessage);
      setResult(null);
      return;
    }

    setQuery(value);
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const response = await fetch("/api/free-tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: slug, query: value }),
      });
      const data = (await response.json().catch(() => null)) as
        (FreeToolResult & { message?: string }) | null;

      if (!response.ok || !data) {
        throw new Error(
          data?.message ?? "Could not load stored data right now.",
        );
      }

      setResult(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not load stored data right now.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runTool();
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
      <div className="mb-6 flex size-11 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-800 [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </div>

      <form onSubmit={handleSubmit} noValidate className="w-full">
        <label htmlFor={`free-tool-input-${slug}`} className="sr-only">
          {inputLabel}
        </label>
        <div className="relative mb-4 w-full">
          <input
            id={`free-tool-input-${slug}`}
            type={inputType}
            name="query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            disabled={loading}
            className="h-11 w-full rounded-lg border border-neutral-200 bg-white pr-10 pl-4 text-sm text-neutral-900 shadow-xs transition-all placeholder:text-neutral-500 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200 focus:outline-none disabled:opacity-60"
          />
          <div className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2">
            <Database className="size-4 text-neutral-500" />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={cn(
            primaryBtn,
            "h-10 w-full disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Checking stored data...
            </>
          ) : (
            <>
              {buttonText} <ArrowRight className="size-4" />
            </>
          )}
        </button>

        <div className="mt-3 mb-6 flex flex-wrap items-center justify-center gap-2">
          <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
            Try
          </span>
          {examples.map((example) => (
            <button
              key={example.label}
              type="button"
              disabled={loading}
              onClick={() => void runTool(example.value)}
              className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {example.label}
            </button>
          ))}
        </div>
      </form>

      {error ? (
        <div
          role="alert"
          className="mb-6 flex w-full items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-left text-xs font-medium text-red-700"
        >
          <AlertCircle className="mt-px size-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="w-full" aria-live="polite" aria-atomic="true">
        {result ? (
          <FreeToolResultCard result={result} />
        ) : loading ? (
          <div className="w-full rounded-xl border border-dashed border-neutral-300 bg-white p-5 text-center text-sm leading-relaxed text-neutral-500">
            Checking stored data...
          </div>
        ) : !error ? (
          <div className="w-full rounded-xl border border-dashed border-neutral-300 bg-white p-5 text-center text-sm leading-relaxed text-neutral-500">
            {idleMessage}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function FreeToolResultCard({ result }: { result: FreeToolResult }) {
  return (
    <div className="w-full rounded-xl border border-neutral-200 bg-white p-5 text-left shadow-xs">
      <div className="border-b border-neutral-200 pb-3">
        <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
          {result.isEmpty
            ? "No stored matches"
            : "Live result from stored data"}
        </span>
        <h2 className="font-display mt-1 text-lg leading-snug font-medium break-words text-neutral-900">
          {result.queryLabel}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
          {result.summary}
        </p>
      </div>

      {result.metrics.length > 0 ? (
        <dl className="mt-4 grid grid-cols-2 gap-3">
          {result.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-neutral-200 bg-neutral-50 p-3"
            >
              <dt className="font-mono text-[10px] font-medium tracking-[0.08em] text-neutral-500 uppercase">
                {metric.label}
              </dt>
              <dd className="font-display mt-1 text-lg leading-tight font-medium text-neutral-900">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {result.breakdown && result.breakdown.length > 0 ? (
        <div className="mt-4 border-t border-neutral-200 pt-4">
          <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
            Stored sentiment labels
          </span>
          <div className="mt-3 space-y-2.5">
            {result.breakdown.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between gap-3 text-xs text-neutral-600">
                  <span className="font-medium capitalize">{item.label}</span>
                  <span className="font-mono">
                    {item.count} · {item.percent}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                  <div
                    className="h-full rounded-full bg-[#c2410c]"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {result.points.length > 0 ? (
        <div className="mt-4 border-t border-neutral-200 pt-4">
          <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
            {result.tool === "sentiment-context-map"
              ? "Stored pain points in this thread"
              : "Top matching pain points"}
          </span>
          <div className="mt-3 space-y-3">
            {result.points.map((point) => (
              <FreeToolPointCard key={point.id} point={point} />
            ))}
          </div>
        </div>
      ) : null}

      {result.isEmpty ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/sign-up?next=%2Fdashboard%2Fsearch"
            className={cn(primaryBtn, "h-9 px-4 text-sm")}
          >
            Run a free starter scan
          </Link>
          <Link
            href="/sample-report"
            className={cn(secondaryBtn, "h-9 px-4 text-sm")}
          >
            View sample report
          </Link>
        </div>
      ) : null}

      <p className="mt-4 border-t border-neutral-200 pt-3 text-[11px] leading-relaxed text-neutral-500">
        Results come from pain points already stored in ThreddIQ from public
        Reddit threads. Counts update as new scans finish. No invented data.
      </p>
    </div>
  );
}

function FreeToolPointCard({ point }: { point: FreeToolPoint }) {
  return (
    <article className="rounded-lg border border-neutral-200 bg-neutral-50 p-3.5">
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[10px] font-medium tracking-[0.06em] text-neutral-500 uppercase">
        {point.subreddit ? <span>r/{point.subreddit}</span> : null}
        {point.sentiment ? <span>· {point.sentiment}</span> : null}
        <span>· {point.score}/10 pain</span>
        {point.urgency !== null ? (
          <span>· {point.urgency}/10 urgency</span>
        ) : null}
        <span>
          · {point.commentCount.toLocaleString("en-US")}{" "}
          {point.commentCount === 1 ? "comment" : "comments"}
        </span>
      </div>
      <h3 className="mt-1.5 text-sm leading-snug font-medium text-neutral-900">
        {point.title}
      </h3>
      {point.excerpt ? (
        <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
          {point.excerpt}
        </p>
      ) : null}
      {point.budgetQuote ? (
        <p className="mt-2 rounded-md border border-[#c2410c]/20 bg-[#c2410c]/5 px-2.5 py-1.5 text-xs leading-relaxed text-neutral-700 italic">
          Budget quote
          {point.budgetSource ? ` · ${point.budgetSource}` : ""}: &ldquo;
          {point.budgetQuote}&rdquo;
        </p>
      ) : null}
      {point.postUrl ? (
        <a
          href={point.postUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-[#c2410c] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          View source thread on Reddit
          <ExternalLink className="size-3" />
        </a>
      ) : null}
    </article>
  );
}
