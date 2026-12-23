import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { Pricing } from "@/components/landing/Pricing";
import { FAQ } from "@/components/landing/FAQ";
import { FinalCTA } from "@/components/landing/FinalCTA";
import { GridSection, primaryBtn, secondaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing | ThreddIQ Lifetime Deal",
  description:
    "Pay once. Mine customer demand forever. Founder Pass ($149) and Studio Master ($299) lifetime deals with recurring monthly scan credits and a 14-day 100% money-back guarantee.",
  alternates: {
    canonical: "/pricing",
  },
};

const REASSURANCE = [
  "Pay once · No monthly subscriptions",
  "14-day 100% money-back guarantee",
  "Instant activation on signup",
];

export default function PricingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 selection:bg-orange-500/10 selection:text-[#f54a00]">
      <Header />
      <main className="flex w-full flex-col">
        {/* Hero */}
        <GridSection
          className="border-b-0"
          overlay={
            <div
              aria-hidden
              className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            />
          }
        >
          <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-16 pb-16 text-center sm:px-12">
            <span className="flex animate-slide-up-fade divide-x divide-neutral-300 rounded-full border border-neutral-300 bg-white text-xs font-medium drop-shadow-xs">
              <span className="py-1.5 pr-2.5 pl-4 text-neutral-800">
                Lifetime Deal pricing
              </span>
              <span className="flex items-center gap-1.5 py-1.5 pr-3 pl-2.5 text-neutral-500">
                No monthly subscriptions
              </span>
            </span>

            <h1
              className="mt-5 max-w-[840px] animate-slide-up-fade text-center font-display text-4xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-5xl"
              style={{ animationDelay: "100ms" }}
            >
              Pay once. Mine customer demand forever.
            </h1>

            <p
              className="mt-5 max-w-2xl animate-slide-up-fade text-base text-pretty text-neutral-600 sm:text-xl"
              style={{ animationDelay: "200ms" }}
            >
              Secure early-adopter lifetime access with recurring monthly scan
              credits that automatically refresh every year. Zero recurring
              monthly invoices.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/sign-up?plan=founder-ltd"
                className={cn(primaryBtn, "h-10")}
              >
                Claim Founder Access ($149)
              </Link>
              <Link
                href="/sign-up?plan=professional-ltd"
                className={cn(secondaryBtn, "h-10")}
              >
                Claim Professional LTD ($299)
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-500">
              {REASSURANCE.map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <Check
                    className="size-3.5 text-[#22863a]"
                    strokeWidth={2.5}
                  />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </GridSection>

        {/* Plans, comparison table, and trust strip */}
        <Pricing showHeader={false} />

        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
