"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { trackFunnelEvent } from "@/lib/analytics";

const REASSURANCE = [
  "1 free instant sample scan",
  "16-section build spec on every idea",
  "14-day 100% money-back guarantee",
  "Lifetime access · No subscriptions",
];

export function FinalCTA() {
  return (
    <section className="relative overflow-clip bg-neutral-900 px-4 text-white">
      <div className="relative mx-auto max-w-[1080px]">
        {/* Vertical rails */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute inset-0 border-x border-white/5"
            style={{
              WebkitMaskImage: "linear-gradient(black, transparent)",
              maskImage: "linear-gradient(black, transparent)",
            }}
          />
        </div>

        {/* Colour glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[1100px] -translate-x-1/2 opacity-[0.16] blur-[120px]"
          style={{
            backgroundImage:
              "conic-gradient(from -66deg, #855AFC -32deg, #f00 63deg, #EAB308 158deg, #5CFF80 240deg, #855AFC 328deg, #f00 423deg)",
          }}
        />

        {/* White notch cut into the top */}
        <div
          aria-hidden
          className="relative mx-auto h-16 w-full max-w-[min(700px,calc(100vw-2rem))] rounded-b-3xl bg-white"
        />

        <div className="relative flex flex-col items-center px-4 pt-20 pb-28 text-center sm:pt-24 sm:pb-32">
          <p className="text-sm font-medium text-neutral-400">
            Stop guessing. Start building with validated demand.
          </p>

          <h2 className="font-display mt-4 max-w-2xl text-4xl leading-[1.15] font-medium text-balance text-neutral-50 sm:text-5xl">
            Turn competitor complaints into your next high-margin SaaS
          </h2>

          <p className="mt-6 max-w-[560px] text-lg font-medium text-pretty text-neutral-400 sm:text-xl">
            Join founders, growth marketers, and product teams who validate
            demand, find paying users, and hand their AI coding agent a tailored
            build spec before writing code.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/sign-up?next=%2Fdashboard%2Fsearch"
              onClick={() =>
                trackFunnelEvent("cta_clicked", {
                  location: "final_cta",
                  target: "sign_up",
                })
              }
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-5 text-sm font-medium whitespace-nowrap text-neutral-900 ring-white/20 transition-all hover:ring-3"
            >
              Start free scan
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/sample-report"
              onClick={() =>
                trackFunnelEvent("cta_clicked", {
                  location: "final_cta",
                  target: "sample_report",
                })
              }
              className="flex h-10 items-center justify-center rounded-lg border border-transparent bg-white/20 px-5 text-sm font-medium whitespace-nowrap text-white ring-white/10 backdrop-blur-xs transition-all hover:ring-3"
            >
              See a sample report
            </Link>
            <Link
              href="/niches"
              className="flex h-10 items-center justify-center rounded-lg border border-transparent bg-white/10 px-5 text-sm font-medium whitespace-nowrap text-white/90 ring-white/10 backdrop-blur-xs transition-all hover:ring-3"
            >
              Browse pre-mined niches
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {REASSURANCE.map((item) => (
              <span
                key={item}
                className="flex items-center gap-2.5 text-sm text-white/85"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Check className="size-3.5" strokeWidth={2.5} />
                </span>
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
