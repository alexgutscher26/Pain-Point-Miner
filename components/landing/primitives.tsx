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
      className={cn("grid-section relative overflow-clip px-4", className)}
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
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none",
        className,
      )}
    >
      <span className="bg-brand flex size-6 items-center justify-center rounded-md text-white">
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

/** Shared hero band for public content and directory pages. */
export function PageHero({
  badge,
  badgeIcon,
  badgeTint = "bg-orange-400 text-neutral-900",
  title,
  description,
  actions,
  className,
}: {
  badge: ReactNode;
  badgeIcon: ReactNode;
  badgeTint?: string;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <GridSection
      className={cn("border-b-0", className)}
      overlay={
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        />
      }
    >
      <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-14 pb-14 text-center sm:px-10 sm:pt-20 sm:pb-16">
        <Pill>
          <span className={cn(iconTile, badgeTint)}>{badgeIcon}</span>
          {badge}
        </Pill>
        <h1 className="font-display mt-5 text-4xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base text-pretty text-neutral-500 sm:text-xl">
          {description}
        </p>
        {actions ? (
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {actions}
          </div>
        ) : null}
      </div>
    </GridSection>
  );
}

/** Shared closing CTA card used across public content pages. */
export function CtaCard({
  icon,
  title,
  description,
  children,
  footnote,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
  footnote?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 text-center sm:px-10 sm:py-14",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#c2410c]/50 to-transparent opacity-50"
      />
      {icon ? (
        <div className="mb-5 flex size-11 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-[#c2410c] [&_svg]:size-5">
          {icon}
        </div>
      ) : null}
      <h2 className="font-display text-2xl leading-tight font-medium text-neutral-900 sm:text-3xl">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-500 sm:text-base">
        {description}
      </p>
      {children ? (
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {children}
        </div>
      ) : null}
      {footnote ? (
        <p className="mt-5 text-xs text-neutral-500">{footnote}</p>
      ) : null}
    </div>
  );
}
