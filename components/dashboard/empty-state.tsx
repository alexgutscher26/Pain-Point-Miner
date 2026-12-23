import React from "react";
import {
  Search,
  FileText,
  LayoutDashboard,
  ArrowRight,
  Bookmark,
  Sparkles,
  Filter,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  actionOnClick?: () => void;
  secondaryActionLabel?: string;
  secondaryActionHref?: string;
  secondaryActionOnClick?: () => void;
  icon?:
    | "dashboard"
    | "reports"
    | "analysis"
    | "search"
    | "bookmarks"
    | "sparkles"
    | "filter";
  iconElement?: React.ReactNode;
  variant?: "hero" | "card" | "inline" | "glass";
  className?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  actionOnClick,
  secondaryActionLabel,
  secondaryActionHref,
  secondaryActionOnClick,
  icon = "dashboard",
  iconElement,
  variant = "hero",
  className = "",
}: EmptyStateProps) {
  const IconComponent = {
    dashboard: LayoutDashboard,
    reports: FileText,
    analysis: Search,
    search: Search,
    bookmarks: Bookmark,
    sparkles: Sparkles,
    filter: Filter,
  }[icon];

  const renderActionButton = (
    label?: string,
    href?: string,
    onClick?: () => void,
    isPrimary = true,
  ) => {
    if (!label) return null;

    const baseClasses = cn(
      isPrimary ? primaryBtn : secondaryBtn,
      "px-4 py-2 text-sm",
    );

    const content = (
      <>
        {isPrimary && <Plus className="size-4" />}
        <span>{label}</span>
        <ArrowRight className="size-4" />
      </>
    );

    if (href) {
      return (
        <Link href={href} className={baseClasses}>
          {content}
        </Link>
      );
    }

    if (onClick) {
      return (
        <button type="button" onClick={onClick} className={baseClasses}>
          {content}
        </button>
      );
    }

    return null;
  };

  if (variant === "hero") {
    return (
      <div
        className={cn(
          "relative flex h-full flex-col items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white px-6 py-14 text-center shadow-xs sm:px-10",
          className,
        )}
      >
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-full"
        />
        <div className="relative z-10 flex flex-col items-center">
          <span
            className={cn(
              iconTile,
              "size-8 rounded-lg bg-orange-400 text-neutral-900",
            )}
          >
            {iconElement ? (
              iconElement
            ) : (
              <IconComponent className="size-4" strokeWidth={2.5} />
            )}
          </span>

          <h3 className="font-display mt-5 text-2xl leading-[1.2] font-medium text-pretty text-neutral-900 sm:text-3xl">
            {title}
          </h3>
          <p className="mx-auto mt-3 mb-6 max-w-md text-base leading-relaxed text-neutral-500">
            {description}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {renderActionButton(actionLabel, actionHref, actionOnClick, true)}
            {renderActionButton(
              secondaryActionLabel,
              secondaryActionHref,
              secondaryActionOnClick,
              false,
            )}
          </div>
        </div>
      </div>
    );
  }

  if (variant === "glass" || variant === "card") {
    return (
      <div
        className={cn(
          "flex h-full flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white p-10 text-center shadow-xs",
          className,
        )}
      >
        <span
          className={cn(
            iconTile,
            "size-8 rounded-lg bg-orange-400 text-neutral-900",
          )}
        >
          {iconElement ? (
            iconElement
          ) : (
            <IconComponent className="size-4" strokeWidth={2.5} />
          )}
        </span>
        <h4 className="font-display mt-4 text-xl leading-snug font-medium text-neutral-900">
          {title}
        </h4>
        <p className="mx-auto mt-2 mb-6 max-w-[360px] text-sm leading-relaxed text-neutral-500">
          {description}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {renderActionButton(actionLabel, actionHref, actionOnClick, true)}
          {renderActionButton(
            secondaryActionLabel,
            secondaryActionHref,
            secondaryActionOnClick,
            false,
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white p-8 text-center",
        className,
      )}
    >
      <span
        className={cn(
          iconTile,
          "size-8 rounded-lg bg-neutral-100 text-neutral-600",
        )}
      >
        {iconElement ? (
          iconElement
        ) : (
          <IconComponent className="size-4" strokeWidth={2.5} />
        )}
      </span>
      <p className="mt-4 text-sm font-medium text-neutral-900">{title}</p>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-neutral-500">
        {description}
      </p>
      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {renderActionButton(actionLabel, actionHref, actionOnClick, true)}
          {renderActionButton(
            secondaryActionLabel,
            secondaryActionHref,
            secondaryActionOnClick,
            false,
          )}
        </div>
      )}
    </div>
  );
}
