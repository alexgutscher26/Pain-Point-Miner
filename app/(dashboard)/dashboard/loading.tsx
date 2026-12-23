import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="w-full animate-pulse bg-white">
      {/* Page header */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />
        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Skeleton className="size-4 rounded-sm bg-neutral-100" />
              <Skeleton className="h-3 w-28 rounded bg-neutral-100" />
            </div>
            <Skeleton className="h-8 w-28 rounded-lg bg-neutral-100" />
          </div>
          <div className="mt-6 max-w-2xl space-y-3">
            <Skeleton className="h-10 w-80 max-w-full rounded-lg bg-neutral-200 sm:h-12" />
            <Skeleton className="h-4 w-full max-w-lg rounded bg-neutral-100" />
            <Skeleton className="h-4 w-2/3 rounded bg-neutral-100" />
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-11 w-full rounded-lg bg-neutral-100 sm:max-w-xl" />
            <Skeleton className="h-11 w-32 rounded-lg bg-neutral-200" />
          </div>
        </div>
      </div>

      <div className="space-y-4 px-4 pb-12 sm:px-10">
        {/* Metric cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {["m-sk1", "m-sk2", "m-sk3", "m-sk4"].map((key) => (
            <div
              key={key}
              className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
                <Skeleton className="size-8 rounded-lg bg-neutral-100" />
              </div>
              <Skeleton className="mt-4 h-7 w-20 rounded bg-neutral-200" />
              <Skeleton className="mt-2.5 h-3 w-28 rounded bg-neutral-100" />
            </div>
          ))}
        </div>

        {/* Bento row */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="rounded-xl border border-neutral-200 bg-white shadow-xs xl:col-span-7">
            <div className="flex items-center gap-2.5 border-b border-neutral-200 px-5 py-4">
              <Skeleton className="size-8 rounded-lg bg-neutral-100" />
              <Skeleton className="h-3 w-32 rounded bg-neutral-100" />
            </div>
            <div className="space-y-4 p-5">
              {["r-sk1", "r-sk2", "r-sk3"].map((key) => (
                <div key={key} className="flex items-center gap-3">
                  <Skeleton className="size-8 shrink-0 rounded-lg bg-neutral-100" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4 rounded bg-neutral-100" />
                    <Skeleton className="h-3 w-1/2 rounded bg-neutral-100" />
                  </div>
                  <Skeleton className="h-3 w-10 rounded bg-neutral-100" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-white shadow-xs xl:col-span-5">
            <div className="flex items-center gap-2.5 border-b border-neutral-200 px-5 py-4">
              <Skeleton className="size-8 rounded-lg bg-neutral-100" />
              <Skeleton className="h-3 w-28 rounded bg-neutral-100" />
            </div>
            <div className="space-y-4 p-5">
              <Skeleton className="h-8 w-24 rounded bg-neutral-200" />
              <Skeleton className="h-20 w-full rounded-lg bg-neutral-100" />
              <Skeleton className="h-16 w-full rounded-lg bg-neutral-100" />
            </div>
          </div>
        </div>

        {/* List / table card */}
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-8 rounded-lg bg-neutral-100" />
              <Skeleton className="h-3 w-36 rounded bg-neutral-100" />
            </div>
            <Skeleton className="h-3 w-20 rounded bg-neutral-100" />
          </div>
          <div className="divide-y divide-neutral-200">
            {["t-sk1", "t-sk2", "t-sk3", "t-sk4"].map((key) => (
              <div
                key={key}
                className="flex items-center gap-6 px-5 py-4 sm:px-6"
              >
                <div className="flex flex-1 items-center gap-3">
                  <Skeleton className="size-8 shrink-0 rounded-lg bg-neutral-100" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40 rounded bg-neutral-100" />
                    <Skeleton className="h-3 w-20 rounded bg-neutral-100" />
                  </div>
                </div>
                <Skeleton className="hidden h-3 w-32 rounded bg-neutral-100 sm:block" />
                <Skeleton className="h-6 w-14 rounded bg-neutral-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
