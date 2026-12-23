import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LogoIcon } from "@/components/Logo";

/** Plain 1080px centred container (legacy helper). */
export const container = "mx-auto w-full max-w-[1080px] px-4 sm:px-6";

/** Dub-style black primary button. */
export const primaryBtn =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-black bg-black px-5 py-2 text-sm font-medium whitespace-nowrap text-white shadow-xs transition-all hover:bg-neutral-800 hover:ring-4 hover:ring-neutral-200 focus-visible:ring-4 focus-visible:ring-neutral-200 focus-visible:outline-none";

/** Dub-style white outlined secondary button. */
export const secondaryBtn =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-5 py-2 text-sm font-medium whitespace-nowrap text-neutral-800 shadow-xs transition-all hover:border-neutral-400 hover:ring-4 hover:ring-neutral-200 focus-visible:ring-4 focus-visible:ring-neutral-200 focus-visible:outline-none";

/** Small coloured square icon tile (Dub product markers). */
export const iconTile =
  "flex size-4 shrink-0 items-center justify-center rounded-sm border border-black/5";

/**
 * Hairline grid section: full-width top/bottom border with a centred
 * 1080px rail (left/right borders). Adjacent grid sections share one border.
 */
export function GridSection({
  children,
  className,
  innerClassName,
  overlay,
  id,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  overlay?: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "grid-section relative overflow-clip px-4",
        className,
      )}
    >
      {overlay}
      <div
        className={cn(
          "relative z-0 mx-auto max-w-[1080px] border-x border-[#e5e5e5]",
          innerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <span className="flex size-6 items-center justify-center rounded-md bg-brand text-white">
        <LogoIcon className="size-3" />
      </span>
      <span className="font-display text-[17px] leading-none font-bold tracking-[-0.02em] text-neutral-900">
        ThreddIQ
      </span>
    </Link>
  );
}

/** Split announcement pill, like Dub's hero label. */
export function Pill({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 drop-shadow-xs",
        className,
      )}
    >
      {children}
    </span>
  );
}
