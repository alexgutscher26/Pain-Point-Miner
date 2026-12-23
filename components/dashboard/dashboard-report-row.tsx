import Link from "next/link";
import { cn } from "@/lib/utils";

export function ReportRow({
  id,
  keyword,
  date,
  painPoint,
  score,
  status,
  explanation,
}: {
  id: string;
  keyword: string;
  date: string;
  painPoint: string;
  score: number;
  status: string;
  explanation?: string | null;
}) {
  return (
    <tr className="group cursor-pointer transition-colors hover:bg-neutral-50">
      <td className="px-5 py-4 sm:px-6">
        <Link href={`/dashboard/reports/${id}`} className="block">
          <p className="text-sm font-medium text-neutral-900 transition-colors group-hover:text-[#c2410c]">
            {keyword}
          </p>
          <p className="mt-1 font-mono text-[11px] text-neutral-500">{date}</p>
        </Link>
      </td>
      <td className="px-5 py-4 sm:px-6">
        <Link href={`/dashboard/reports/${id}`} className="block">
          <p className="max-w-[280px] truncate text-sm text-neutral-600">
            {painPoint}
          </p>
          {explanation && (
            <p className="mt-0.5 max-w-[280px] truncate text-xs text-neutral-500">
              {explanation}
            </p>
          )}
        </Link>
      </td>
      <td className="px-5 py-4 text-center sm:px-6">
        <Link href={`/dashboard/reports/${id}`} className="inline-block">
          <span className="inline-flex items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] font-medium text-neutral-900 tabular-nums">
            {score}
          </span>
        </Link>
      </td>
      <td className="px-5 py-4 sm:px-6">
        <Link
          href={`/dashboard/reports/${id}`}
          className="inline-flex items-center gap-1.5"
        >
          <span className="relative flex size-1.5">
            {status === "Live" && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c2410c] opacity-75"></span>
            )}
            <span
              className={cn(
                "relative inline-flex size-1.5 rounded-full",
                status === "Live"
                  ? "bg-[#c2410c]"
                  : status === "Failed"
                    ? "bg-rose-500"
                    : "bg-[#1c6b30]",
              )}
            ></span>
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-md px-2 py-1 font-mono text-[11px] font-medium",
              status === "Live"
                ? "bg-amber-50 text-amber-700"
                : status === "Failed"
                  ? "bg-rose-50 text-rose-700"
                  : "bg-[#e8f5ec] text-[#1c6e30]",
            )}
          >
            {status}
          </span>
        </Link>
      </td>
    </tr>
  );
}
