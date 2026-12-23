import { Skeleton } from "@/components/ui/skeleton";

export function ReportDetailSkeleton() {
  return (
    <div className="w-full animate-pulse">
      {/* Page header */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />
        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3 w-32 rounded bg-neutral-100" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-20 rounded-lg bg-neutral-100" />
              <Skeleton className="h-8 w-24 rounded-lg bg-neutral-100" />
            </div>
          </div>
          <div className="mt-8 space-y-3 sm:mt-10">
            <div className="flex items-center gap-2">
              <Skeleton className="size-4 rounded-sm bg-neutral-100" />
              <Skeleton className="h-3 w-28 rounded bg-neutral-100" />
            </div>
            <Skeleton className="h-10 w-3/4 rounded-lg bg-neutral-200 sm:h-12" />
            <div className="flex items-center gap-2 pt-1">
              <Skeleton className="h-4 w-24 rounded bg-neutral-100" />
              <Skeleton className="h-7 w-24 rounded-lg bg-neutral-100" />
              <Skeleton className="h-7 w-24 rounded-lg bg-neutral-100" />
            </div>
          </div>
        </div>
      </div>

      {/* Idea switcher strip */}
      <div className="border-y border-[#e5e5e5] bg-neutral-50 px-4 py-4 sm:px-10 sm:py-5">
        <div className="flex items-center gap-3">
          <Skeleton className="hidden h-3 w-12 rounded bg-neutral-200 sm:block" />
          <Skeleton className="h-8 w-36 rounded-lg bg-white" />
          <Skeleton className="h-8 w-44 rounded-lg bg-neutral-100" />
          <Skeleton className="ml-auto h-7 w-20 rounded-lg bg-white" />
        </div>
        <div className="mt-4 flex items-center gap-4 border-t border-neutral-200 pt-4">
          <Skeleton className="h-3 w-16 rounded bg-neutral-200" />
          <Skeleton className="h-7 w-14 rounded-lg bg-white" />
          <Skeleton className="h-7 w-16 rounded-lg bg-neutral-100" />
          <Skeleton className="h-7 w-20 rounded-lg bg-neutral-100" />
        </div>
      </div>

      <div className="px-4 py-10 sm:px-10 sm:py-14">
        <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-12">
          {/* Main column */}
          <div className="min-w-0">
            {/* Idea hero */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-4 rounded-sm bg-neutral-100" />
                  <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
                </div>
                <Skeleton className="h-9 w-4/5 rounded-lg bg-neutral-200" />
                <div className="flex items-center gap-3 pt-1">
                  <Skeleton className="h-4 w-24 rounded bg-neutral-100" />
                  <Skeleton className="h-4 w-24 rounded bg-neutral-100" />
                </div>
              </div>
              <div className="w-full space-y-3 rounded-xl border border-neutral-200 bg-white p-5 sm:w-[188px]">
                <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
                <Skeleton className="h-9 w-24 rounded bg-neutral-200" />
                <Skeleton className="h-1.5 w-full rounded-full bg-neutral-100" />
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <Skeleton className="h-10 w-52 rounded-lg bg-neutral-200" />
              <Skeleton className="h-10 w-28 rounded-lg bg-neutral-100" />
            </div>

            {/* The idea */}
            <div className="mt-10 space-y-3 border-t border-neutral-200 pt-8 sm:mt-12 sm:pt-10">
              <Skeleton className="h-3 w-32 rounded bg-neutral-100" />
              <Skeleton className="h-7 w-40 rounded-lg bg-neutral-200" />
              <Skeleton className="h-4 w-full rounded bg-neutral-100" />
              <Skeleton className="h-4 w-full rounded bg-neutral-100" />
              <Skeleton className="h-4 w-4/5 rounded bg-neutral-100" />
            </div>

            {/* Key facts */}
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-neutral-200 py-6 sm:mt-10 sm:grid-cols-4">
              {["f1", "f2", "f3", "f4"].map((id) => (
                <div key={id} className="space-y-2">
                  <Skeleton className="h-3 w-16 rounded bg-neutral-100" />
                  <Skeleton className="h-4 w-24 rounded bg-neutral-200" />
                </div>
              ))}
            </div>

            {/* Signal metrics */}
            <div className="grid grid-cols-1 gap-4 pt-8 sm:grid-cols-2 sm:pt-10">
              {["m1", "m2", "m3", "m4"].map((id) => (
                <div
                  key={id}
                  className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
                    <Skeleton className="size-8 rounded-lg bg-neutral-100" />
                  </div>
                  <Skeleton className="h-6 w-28 rounded bg-neutral-200" />
                  <Skeleton className="h-4 w-32 rounded bg-neutral-100" />
                </div>
              ))}
            </div>

            {/* Why now */}
            <div className="mt-8 space-y-3 border-t border-neutral-200 pt-8 sm:mt-10 sm:pt-10">
              <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
              <Skeleton className="h-7 w-5/6 rounded-lg bg-neutral-200" />
              <Skeleton className="h-4 w-full rounded bg-neutral-100" />
              <Skeleton className="h-4 w-3/4 rounded bg-neutral-100" />
            </div>

            {/* Community voices */}
            <div className="mt-8 space-y-4 border-t border-neutral-200 pt-8 sm:mt-10 sm:pt-10">
              <Skeleton className="h-3 w-32 rounded bg-neutral-100" />
              <Skeleton className="h-7 w-48 rounded-lg bg-neutral-200" />
              {["v1", "v2"].map((id) => (
                <div
                  key={id}
                  className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs"
                >
                  <Skeleton className="h-5 w-32 rounded bg-neutral-100" />
                  <Skeleton className="h-4 w-full rounded bg-neutral-100" />
                  <Skeleton className="h-4 w-3/4 rounded bg-neutral-100" />
                </div>
              ))}
            </div>
          </div>

          {/* Sticky rail */}
          <div className="space-y-5 xl:sticky xl:top-20">
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <Skeleton className="h-3 w-20 rounded bg-neutral-100" />
              <div className="mt-4 divide-y divide-neutral-200">
                {["r1", "r2", "r3", "r4"].map((id) => (
                  <div
                    key={id}
                    className="flex items-center justify-between py-3"
                  >
                    <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
                    <Skeleton className="h-3 w-20 rounded bg-neutral-200" />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
              <Skeleton className="mt-2 h-5 w-32 rounded bg-neutral-200" />
              <div className="mt-4 space-y-4 border-t border-neutral-200 pt-4">
                {["b1", "b2", "b3"].map((id) => (
                  <Skeleton
                    key={id}
                    className="h-4 w-full rounded bg-neutral-100"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
