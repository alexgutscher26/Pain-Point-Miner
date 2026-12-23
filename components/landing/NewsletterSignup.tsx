"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import {
  NEWSLETTER_CONSENT,
  NEWSLETTER_ERROR_DEFAULT,
  NEWSLETTER_ERROR_NETWORK,
  NEWSLETTER_PROMISE,
  NEWSLETTER_SUCCESS_MESSAGE,
  NEWSLETTER_SUCCESS_TITLE,
  type NewsletterSource,
} from "@/lib/newsletter";
import { primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export function NewsletterSignup({ source }: { source: NewsletterSource }) {
  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const emailId = `${baseId}-email`;
  const consentId = `${baseId}-consent`;
  const errorId = `${baseId}-error`;

  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          source,
          website,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setError(
          typeof data?.message === "string"
            ? data.message
            : NEWSLETTER_ERROR_DEFAULT,
        );
        return;
      }

      setIsSubmitted(true);
    } catch {
      setError(NEWSLETTER_ERROR_NETWORK);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="bg-white"
      data-newsletter-source={source}
    >
      <div className="mx-auto w-full max-w-[1080px] border-x border-[#e5e5e5] px-5 py-10 sm:px-10 sm:py-12">
        <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-8 sm:px-10 sm:py-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-orange-100/70 blur-3xl"
          />
          <div className="relative grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-medium tracking-[0.08em] text-[#c2410c] uppercase">
                <Mail className="size-3.5" aria-hidden />
                Weekly Reddit digest
              </span>
              <h2
                id={headingId}
                className="font-display mt-3 text-2xl leading-[1.15] font-medium tracking-tight text-balance text-neutral-900 sm:text-3xl"
              >
                Get the best Reddit pain points in your inbox
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                {NEWSLETTER_PROMISE}
              </p>
            </div>

            <div>
              {isSubmitted ? (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 p-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 size-5 shrink-0 text-emerald-700"
                      aria-hidden
                    />
                    <div>
                      <p className="font-display text-lg font-medium text-emerald-950">
                        {NEWSLETTER_SUCCESS_TITLE}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                        {NEWSLETTER_SUCCESS_MESSAGE}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  aria-label="Newsletter signup"
                  aria-busy={isSubmitting || undefined}
                >
                  <label
                    htmlFor={emailId}
                    className="text-sm font-medium text-neutral-900"
                  >
                    Email address
                  </label>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      id={emailId}
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      inputMode="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (error) setError(null);
                      }}
                      disabled={isSubmitting}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={
                        error ? `${errorId} ${consentId}` : consentId
                      }
                      className="h-10 w-full min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 shadow-xs placeholder:text-neutral-400 focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={cn(
                        primaryBtn,
                        "h-10 shrink-0 disabled:cursor-not-allowed disabled:opacity-60",
                      )}
                    >
                      {isSubmitting ? "Subscribing..." : "Subscribe"}
                      {!isSubmitting && (
                        <ArrowRight className="size-4" aria-hidden />
                      )}
                    </button>
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] h-px w-px overflow-hidden"
                  >
                    <label htmlFor={`${emailId}-website`}>
                      Leave this field empty
                    </label>
                    <input
                      id={`${emailId}-website`}
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                    />
                  </div>

                  {error && (
                    <p
                      id={errorId}
                      role="alert"
                      className="mt-2 text-sm text-red-700"
                    >
                      {error}
                    </p>
                  )}

                  <p
                    id={consentId}
                    className="mt-3 text-xs leading-relaxed text-neutral-500"
                  >
                    {NEWSLETTER_CONSENT} Read our{" "}
                    <Link
                      href="/privacy"
                      className="font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-2 transition-colors hover:text-neutral-900 hover:decoration-[#c2410c]"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
