import { getServerSession } from "@/lib/auth";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { OnboardingProgressBar } from "@/components/onboarding/progress-bar";
import { BrandMark } from "@/components/landing/primitives";
import { buildSignInRedirectPathFromHeaders } from "@/lib/auth-redirect";

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const requestHeaders = await headers();
  const session = await getServerSession(requestHeaders);

  if (!session) {
    redirect(buildSignInRedirectPathFromHeaders(requestHeaders));
  }

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-neutral-200 bg-white/80 px-4 backdrop-blur-lg lg:hidden">
        <BrandMark className="shrink-0 py-2 pr-2" />
        <div className="w-[150px]">
          <OnboardingProgressBar />
        </div>
      </header>

      {/* Split frame: step sidebar + content */}
      <div className="mx-auto flex w-full max-w-[1080px] flex-1 border-x border-[#e5e5e5]">
        {/* Left step sidebar (desktop) */}
        <aside className="hidden w-[300px] shrink-0 flex-col border-r border-[#e5e5e5] px-8 py-8 lg:flex">
          <BrandMark className="py-2 pr-2" />

          <div className="mt-12">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
              Setup
            </span>
            <div className="mt-5">
              <OnboardingProgressBar variant="vertical" />
            </div>
          </div>
        </aside>

        {/* Content column */}
        <div className="relative flex min-w-0 flex-1 flex-col">
          <div
            aria-hidden
            className="dub-hero-grid pointer-events-none absolute inset-0"
          />
          <div className="relative flex-1 px-4 py-12 sm:px-10 sm:py-16">
            <div className="mx-auto w-full max-w-2xl">
              <Suspense
                fallback={
                  <div className="h-40 w-full animate-pulse rounded-xl border border-neutral-200 bg-neutral-50" />
                }
              >
                {children}
              </Suspense>
            </div>
          </div>

          <footer className="relative border-t border-[#e5e5e5] px-4 py-5 text-center sm:px-10">
            <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-400 uppercase">
              Step into the loop &bull; Built for Founders
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
