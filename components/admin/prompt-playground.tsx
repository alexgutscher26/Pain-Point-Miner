"use client";

import { useState } from "react";
import { FlaskConical, Loader2, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

export interface PlaygroundModelOption {
  id: string;
  label: string;
}

interface PlaygroundEvidenceQuote {
  quote: string;
  source: "post" | "comment";
  verified: boolean;
}

interface PlaygroundPoint {
  title: string;
  body: string;
  painIntensity: number;
  urgency: number;
  monetizationScore: number;
  marketMaturity: number;
  confidenceScore: number | null;
  problemCategory: string | null;
  urgencySignals: {
    level: string;
    acuteFrustration: boolean;
    signals: string[];
  } | null;
  postSentiment: string | null;
  targetUser: string | null;
  competingProducts: string[];
  willingnessToPay: string;
  featureRequested: string | null;
  sentiment: string;
  difficulty: string;
  originalLanguage: string;
  promptVersion: string;
  evidenceQuotes: PlaygroundEvidenceQuote[];
  counterEvidence: PlaygroundEvidenceQuote[];
}

interface PlaygroundModelResult {
  model: string;
  label: string;
  ok: boolean;
  points: PlaygroundPoint[];
  averageConfidence: number | null;
  error: string | null;
}

export function PromptPlayground({
  models,
}: {
  models: PlaygroundModelOption[];
}) {
  const defaultModels = models
    .filter((m) => /gemini|gpt-4o/i.test(m.id))
    .slice(0, 2)
    .map((m) => m.id);
  const [title, setTitle] = useState("");
  const [selftext, setSelftext] = useState("");
  const [subreddit, setSubreddit] = useState("saas");
  const [commentsText, setCommentsText] = useState("");
  const [selectedModels, setSelectedModels] = useState<string[]>(
    defaultModels.length > 0 ? defaultModels : [models[0]?.id ?? ""],
  );
  const [promptVersion, setPromptVersion] = useState<"v1" | "v2">("v2");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<PlaygroundModelResult[]>([]);
  const [ranAt, setRanAt] = useState<string | null>(null);

  const toggleModel = (id: string) => {
    setSelectedModels((current) =>
      current.includes(id)
        ? current.filter((m) => m !== id)
        : current.length >= 5
          ? current
          : [...current, id],
    );
  };

  async function runComparison() {
    if (!title.trim()) {
      setError("Enter a post title first.");
      return;
    }
    if (selectedModels.length === 0) {
      setError("Select at least one model.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const comments = commentsText
        .split(/\n{2,}|\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((body) => ({ body }));

      const response = await fetch("/api/admin/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          selftext,
          subreddit: subreddit.trim() || "test",
          comments,
          models: selectedModels,
          promptVersion,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error?.message || "Playground request failed");
        setResults([]);
        return;
      }
      setResults(data.results ?? []);
      setRanAt(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Playground request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-label="Prompt playground"
      className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-2">
        <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
          <FlaskConical className="size-2.5" strokeWidth={2.5} />
        </span>
        <span className="text-xs font-medium text-neutral-600">
          Prompt playground
        </span>
      </div>
      <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
        Compare extraction across models
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">
        Paste a raw Reddit post, pick models, and compare extraction results
        side-by-side. Each column shows the model output for the same post.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-neutral-700">
            Post title
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Paying $200/mo for a tool that keeps breaking"
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#c2410c] focus:ring-2 focus:ring-orange-500/20"
            />
          </label>
          <label className="block text-sm font-medium text-neutral-700">
            Post body
            <textarea
              value={selftext}
              onChange={(e) => setSelftext(e.target.value)}
              placeholder="Paste the Reddit selftext here..."
              rows={5}
              className="mt-1.5 w-full resize-y rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#c2410c] focus:ring-2 focus:ring-orange-500/20"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium text-neutral-700">
              Subreddit
              <input
                type="text"
                value={subreddit}
                onChange={(e) => setSubreddit(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#c2410c] focus:ring-2 focus:ring-orange-500/20"
              />
            </label>
            <label className="block text-sm font-medium text-neutral-700">
              Prompt version
              <select
                value={promptVersion}
                onChange={(e) => setPromptVersion(e.target.value as "v1" | "v2")}
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#c2410c]"
              >
                <option value="v2">v2</option>
                <option value="v1">v1</option>
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium text-neutral-700">
            Comments (one per line)
            <textarea
              value={commentsText}
              onChange={(e) => setCommentsText(e.target.value)}
              placeholder="Top comment 1&#10;Top comment 2"
              rows={3}
              className="mt-1.5 w-full resize-y rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-[#c2410c] focus:ring-2 focus:ring-orange-500/20"
            />
          </label>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-neutral-700">
              Models (up to 5)
            </p>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {models.map((model) => {
                const active = selectedModels.includes(model.id);
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => toggleModel(model.id)}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition",
                      active
                        ? "border-[#c2410c] bg-orange-50 text-[#9a3412]"
                        : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300",
                    )}
                  >
                    <span className="truncate">{model.label}</span>
                    <span
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        active ? "bg-[#c2410c]" : "bg-neutral-300",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={runComparison}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Play className="size-4" />
            )}
            {loading ? "Running comparison..." : "Run comparison"}
          </button>
          {error ? (
            <p className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-[#b33c00]">
              {error}
            </p>
          ) : null}
          {ranAt && !loading ? (
            <p className="font-mono text-[11px] text-neutral-500">
              Last run {ranAt} · prompt {promptVersion}
            </p>
          ) : null}
        </div>
      </div>

      {results.length > 0 ? (
        <div
          className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2"
          style={{
            gridTemplateColumns:
              results.length > 2
                ? `repeat(${Math.min(results.length, 3)}, minmax(0, 1fr))`
                : undefined,
          }}
        >
          {results.map((result) => (
            <div
              key={result.model}
              className="min-w-0 rounded-lg border border-neutral-200 bg-neutral-50/60 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-neutral-900">
                    {result.label}
                  </p>
                  <p className="truncate font-mono text-[10px] text-neutral-500">
                    {result.model}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-md px-2 py-1 font-mono text-[11px] font-medium",
                    result.ok
                      ? "bg-[#e8f5ec] text-[#1c6e30]"
                      : "bg-orange-50 text-[#b33c00]",
                  )}
                >
                  {result.ok ? `${result.points.length} extracted` : "failed"}
                </span>
              </div>

              {!result.ok ? (
                <p className="mt-3 text-xs text-[#b33c00]">
                  {result.error || "Extraction failed"}
                </p>
              ) : result.points.length === 0 ? (
                <p className="mt-3 text-xs text-neutral-500">
                  No pain points returned for this post.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {result.averageConfidence !== null ? (
                    <p className="font-mono text-[11px] text-neutral-500">
                      Avg confidence:{" "}
                      {(result.averageConfidence * 100).toFixed(0)}%
                    </p>
                  ) : null}
                  {result.points.map((point, idx) => (
                    <div
                      key={`${result.model}-${idx}`}
                      className="rounded-lg border border-neutral-200 bg-white p-3"
                    >
                      <p className="text-sm font-medium text-neutral-900">
                        {point.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                        {point.body}
                      </p>
                      {point.evidenceQuotes.length > 0 ? (
                        <div className="mt-2 space-y-1">
                          <p className="font-mono text-[10px] font-medium tracking-wide text-neutral-500 uppercase">
                            Quotes
                          </p>
                          {point.evidenceQuotes.map((quote, quoteIdx) => (
                            <blockquote
                              key={`q-${quoteIdx}`}
                              className={cn(
                                "border-l-2 pl-2 text-[11px] leading-relaxed",
                                quote.verified
                                  ? "border-[#1c6e30] text-neutral-700"
                                  : "border-[#b33c00] text-[#b33c00]",
                              )}
                            >
                              “{quote.quote}”
                              <span className="ml-1 font-mono text-[10px] text-neutral-500">
                                {quote.source === "comment"
                                  ? "comment"
                                  : "post"}
                                {quote.verified ? "" : " · not found in post"}
                              </span>
                            </blockquote>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-[11px] text-[#b33c00]">
                          No verbatim quote returned — confidence capped at 45%.
                        </p>
                      )}
                      {point.counterEvidence.length > 0 ? (
                        <div className="mt-2 space-y-1">
                          <p className="font-mono text-[10px] font-medium tracking-wide text-neutral-500 uppercase">
                            Dissent
                          </p>
                          {point.counterEvidence.map((quote, quoteIdx) => (
                            <blockquote
                              key={`c-${quoteIdx}`}
                              className={cn(
                                "border-l-2 pl-2 text-[11px] leading-relaxed",
                                quote.verified
                                  ? "border-orange-400 text-neutral-700"
                                  : "border-neutral-300 text-neutral-500 line-through",
                              )}
                            >
                              “{quote.quote}”
                              <span className="ml-1 font-mono text-[10px] text-neutral-500">
                                {quote.source === "comment"
                                  ? "comment"
                                  : "post"}
                                {quote.verified ? "" : " · not found in post"}
                              </span>
                            </blockquote>
                          ))}
                        </div>
                      ) : null}
                      <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px] text-neutral-600">
                        <span className="rounded bg-neutral-100 px-1.5 py-0.5">
                          pain {point.painIntensity}/10
                        </span>
                        <span className="rounded bg-neutral-100 px-1.5 py-0.5">
                          urgency {point.urgency}/10
                        </span>
                        <span className="rounded bg-neutral-100 px-1.5 py-0.5">
                          money {point.monetizationScore}/10
                        </span>
                        <span className="rounded bg-neutral-100 px-1.5 py-0.5">
                          conf{" "}
                          {point.confidenceScore !== null
                            ? `${(point.confidenceScore * 100).toFixed(0)}%`
                            : "n/a"}
                        </span>
                        {point.problemCategory ? (
                          <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[#b33c00]">
                            {point.problemCategory}
                          </span>
                        ) : null}
                        {point.urgencySignals ? (
                          <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[#b33c00]">
                            urgency: {point.urgencySignals.level}
                          </span>
                        ) : null}
                        {point.postSentiment ? (
                          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-blue-800">
                            post: {point.postSentiment}
                          </span>
                        ) : null}
                      </div>
                      {point.targetUser ? (
                        <p className="mt-2 text-[11px] text-neutral-500">
                          Persona: {point.targetUser}
                        </p>
                      ) : null}
                      {point.featureRequested ? (
                        <p className="mt-1 text-[11px] text-neutral-500">
                          Feature: {point.featureRequested}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
