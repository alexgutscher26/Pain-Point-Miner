"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, ArrowLeft, RefreshCcw } from "lucide-react";
import { reportClientError } from "@/lib/client-error-reporter";
import { primaryBtn, secondaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
    reportClientError(error, {
      source: "boundary",
      digest: error.digest,
    });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-6 font-sans text-neutral-900">
      <div className="w-full max-w-xl rounded-2xl border border-neutral-200 bg-white p-8 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-md border border-black/5 bg-orange-400 text-neutral-900">
            <AlertTriangle className="size-3.5" strokeWidth={2.5} />
          </span>
          <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
            Something went wrong
          </p>
        </div>
        <h1 className="font-display mt-4 text-3xl leading-[1.15] font-medium tracking-tight text-neutral-900">
          Unexpected application error
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
          We hit an issue while loading this page. You can retry, or go back to
          the homepage or pricing page.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className={cn(primaryBtn, "h-10")}
          >
            <RefreshCcw className="size-4" />
            Try again
          </button>
          <Link href="/pricing" className={cn(secondaryBtn, "h-10")}>
            View pricing
          </Link>
          <Link href="/" className={cn(secondaryBtn, "h-10")}>
            <ArrowLeft className="size-4" />
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
