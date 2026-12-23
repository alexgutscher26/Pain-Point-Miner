import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import {
  primaryBtn,
  secondaryBtn,
  iconTile,
} from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#c2410c]">
      <Header />
      <main className="relative overflow-clip px-4">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        />
        <div className="relative mx-auto flex min-h-[62vh] w-full max-w-[1080px] flex-col items-center justify-center border-x border-[#e5e5e5] px-4 py-20 text-center sm:px-10 sm:py-28">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <Compass className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              404 error
            </span>
          </div>
          <p className="mt-5 font-mono text-[11px] tracking-[0.16em] text-neutral-400 uppercase">
            Page not found
          </p>
          <h1 className="font-display mt-3 max-w-xl text-4xl leading-[1.15] font-medium text-balance text-neutral-900 sm:text-5xl">
            We could not find that page.
          </h1>
          <p className="mt-4 max-w-lg text-base text-pretty text-neutral-500 sm:text-lg">
            The link may be old, or the page may have moved. Go back home, or
            open a sample report to see what ThreddIQ finds.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/" className={cn(primaryBtn, "h-10")}>
              Back to home
            </Link>
            <Link href="/sample-report" className={cn(secondaryBtn, "h-10")}>
              View a sample report
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
