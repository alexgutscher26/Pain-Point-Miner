import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Check, ChevronLeft } from "lucide-react";
import { BrandMark, iconTile } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

const TINTS = {
  orange: "bg-orange-400 text-neutral-900",
  blue: "bg-blue-400 text-blue-900",
  green: "bg-green-400 text-green-900",
  purple: "bg-purple-400 text-purple-900",
} as const;

const SIDE_POINTS = [
  "Pain points from public Reddit threads",
  "Budget quotes when people share them",
  "Direct links to the Reddit source thread",
];

export function AuthShell({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  tint = "orange",
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  eyebrowIcon: LucideIcon;
  tint?: keyof typeof TINTS;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      <div
        aria-hidden
        className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[520px]"
      />

      <div className="relative mx-auto grid min-h-screen w-full max-w-[1080px] border-x border-[#e5e5e5] lg:grid-cols-2">
        {/* Form column */}
        <main className="flex flex-col px-5 py-6 sm:px-10 sm:py-8 lg:px-12 lg:py-10">
          <div className="flex items-center justify-between gap-4">
            <BrandMark />
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 transition-colors hover:text-[#c2410c]"
            >
              <ChevronLeft className="size-3.5" />
              Back to home
            </Link>
          </div>

          <div className="flex flex-1 items-center py-10 sm:py-12">
            <div className="w-full max-w-[400px]">
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, TINTS[tint])}>
                  <EyebrowIcon className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  {eyebrow}
                </span>
              </div>

              <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-neutral-500 sm:text-base">
                {subtitle}
              </p>

              <div className="mt-8">{children}</div>
            </div>
          </div>

          <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
            ThreddIQ · Reddit market intelligence
          </p>
        </main>

        {/* Product info column */}
        <aside className="relative hidden flex-col justify-center border-l border-[#e5e5e5] bg-neutral-50 px-10 py-12 lg:flex xl:px-12">
          <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
            What ThreddIQ does
          </span>
          <h2 className="font-display mt-3 max-w-sm text-2xl leading-[1.2] font-medium text-pretty text-neutral-900 sm:text-3xl">
            Real pain points from public Reddit threads.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600 sm:text-base">
            ThreddIQ saves public Reddit complaints and links back to the source
            thread.
          </p>

          <ul className="mt-8 max-w-md space-y-2.5 border-t border-neutral-200 pt-6">
            {SIDE_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-center gap-2 text-sm text-neutral-600"
              >
                <Check
                  className="size-3.5 shrink-0 text-[#1c6b30]"
                  strokeWidth={2.5}
                />
                {point}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
