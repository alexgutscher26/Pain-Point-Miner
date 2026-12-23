"use client";

import { Search } from "lucide-react";

export function TopbarSearch() {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new Event("threddiq:open-command-palette"))
      }
      aria-label="Search reports and pages"
      className="hidden h-8 w-60 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 text-sm text-neutral-500 transition-colors hover:border-neutral-300 hover:bg-white hover:text-neutral-700 md:flex"
    >
      <Search className="size-3.5 shrink-0 text-neutral-400" />
      <span className="flex-1 text-left text-xs">
        Search reports and pages…
      </span>
      <kbd className="rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-neutral-500">
        ⌘K
      </kbd>
    </button>
  );
}
