"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  DollarSign,
  MessageSquare,
  MousePointerClick,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GridSection, iconTile } from "./primitives";

const TAGLINE_TEXT =
  "Great software is never invented in isolation. It is uncovered inside the unfiltered complaints of frustrated users.";

const FLOAT_CARDS = [
  { icon: BarChart3, className: "top-[32%] left-[7%] -rotate-12" },
  { icon: MessageSquare, className: "bottom-[18%] left-[12%] rotate-6" },
  { icon: MousePointerClick, className: "top-[14%] right-[10%] rotate-12" },
  { icon: DollarSign, className: "right-[7%] bottom-[24%] -rotate-6" },
];

export function TaglineReveal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeWordsCount, setActiveWordsCount] = useState<number>(0);
  const words = TAGLINE_TEXT.split(" ");

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const startTrigger = windowHeight * 0.85;
      const endTrigger = windowHeight * 0.4;

      if (rect.top > startTrigger) {
        setActiveWordsCount(0);
      } else if (rect.top < endTrigger) {
        setActiveWordsCount(words.length);
      } else {
        const progress = Math.min(
          Math.max((startTrigger - rect.top) / (startTrigger - endTrigger), 0),
          1,
        );
        setActiveWordsCount(Math.round(progress * words.length));
      }
    };

    let animationFrameId: number;
    const onScrollThrottled = () => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(handleScroll);
    };

    window.addEventListener("scroll", onScrollThrottled, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", onScrollThrottled);
      cancelAnimationFrame(animationFrameId);
    };
  }, [words.length]);

  return (
    <GridSection
      id="manifesto"
      innerClassName="relative scroll-mt-14 px-4 py-32 sm:py-40"
    >
      {/* Dot grid */}
      <div
        aria-hidden
        className="dub-dots pointer-events-none absolute inset-0"
      />

      {/* Floating icon cards */}
      {FLOAT_CARDS.map((card, idx) => (
        <div
          key={idx}
          aria-hidden
          className={cn(
            "pointer-events-none absolute hidden size-12 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-400 shadow-[0_2px_4px_rgba(34,42,53,0.05)] lg:flex",
            card.className,
          )}
        >
          <card.icon className="size-5" strokeWidth={1.75} />
        </div>
      ))}

      <div ref={containerRef} className="relative mx-auto max-w-[620px]">
        <p className="space-y-2 text-center text-[26px] leading-snug text-neutral-800 sm:text-3xl">
          {words.map((word, index) => {
            const isActive = index < activeWordsCount;
            return (
              <span
                key={`${word}-${index}`}
                className="mr-[0.26em] inline-block transition-colors duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
                style={{ color: isActive ? "#262626" : "#c8c8c8" }}
              >
                {word}
              </span>
            );
          })}
        </p>

        <p className="mt-7 text-center text-lg leading-snug text-neutral-800 sm:text-xl">
          ThreddIQ{" "}
          <Link
            href="#features"
            aria-label="Pain point mining"
            className="mx-0.5 inline-flex size-7 -translate-y-0.5 items-center justify-center rounded-lg border border-black/5 bg-orange-400 text-neutral-900 transition-transform hover:-translate-y-1.5 hover:rotate-6"
          >
            <MessageSquare className="size-3.5" strokeWidth={2.25} />
          </Link>{" "}
          mines real complaints,{" "}
          <Link
            href="#toolkit"
            aria-label="Trend velocity"
            className="mx-0.5 inline-flex size-7 -translate-y-0.5 items-center justify-center rounded-lg border border-black/5 bg-blue-400 text-blue-900 transition-transform hover:-translate-y-1.5 hover:rotate-6"
          >
            <BarChart3 className="size-3.5" strokeWidth={2.25} />
          </Link>{" "}
          tracks demand velocity, and{" "}
          <Link
            href="#opportunities"
            aria-label="Buyer intent"
            className="mx-0.5 inline-flex size-7 -translate-y-0.5 items-center justify-center rounded-lg border border-black/5 bg-green-400 text-green-900 transition-transform hover:-translate-y-1.5 hover:rotate-6"
          >
            <DollarSign className="size-3.5" strokeWidth={2.25} />
          </Link>{" "}
          verifies what buyers already pay for.
        </p>

        <p className="mt-7 text-center text-base text-neutral-500">
          Listen to what buyers ask for before building your next product
        </p>
      </div>
    </GridSection>
  );
}
