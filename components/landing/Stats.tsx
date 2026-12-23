import type { LandingStats } from "@/lib/landing-stats";
import { GridSection } from "./primitives";

export function Stats({ stats }: { stats: LandingStats }) {
  const items = [
    {
      value: stats.painPoints.toLocaleString("en-US"),
      label: "Pain points classified",
      sub: "Mined from public Reddit threads",
    },
    {
      value: stats.subreddits.toLocaleString("en-US"),
      label: "Subreddits monitored",
      sub: "Communities covered by scrapers and mined posts",
    },
    {
      value: stats.niches.toLocaleString("en-US"),
      label: "Pre-mined niches",
      sub: "Validated opportunities ready to explore",
    },
  ];

  return (
    <GridSection
      id="stats"
      innerClassName="relative scroll-mt-14 px-4 py-24 sm:py-28"
      overlay={
        <div
          aria-hidden
          className="dub-dots pointer-events-none absolute inset-0 opacity-70"
        />
      }
    >
      <div className="relative">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <h2 className="font-display text-3xl leading-[1.15] font-medium text-balance text-neutral-900 sm:text-4xl">
            Built to scale with your next market
          </h2>
          <p className="mt-3 text-base text-pretty text-neutral-500 sm:text-lg">
            Real signals from real communities, refreshed with every scan.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-[900px] grid-cols-1 gap-10 text-center sm:grid-cols-3 sm:gap-6">
          {items.map((item) => (
            <div key={item.label}>
              <div className="font-mono text-[44px] leading-none font-medium tracking-[-0.03em] text-[#f54a00] sm:text-5xl">
                {item.value}
              </div>
              <div className="mt-4 text-base font-medium text-neutral-900">
                {item.label}
              </div>
              <div className="mt-1 text-sm text-neutral-500">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </GridSection>
  );
}
