"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HelpCircle, Terminal } from "lucide-react";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { cn } from "@/lib/utils";

export function DashboardFooterLinks() {
  const pathname = usePathname();
  const isHelpActive = pathname === "/dashboard/help-support";

  return (
    <div className="flex flex-col gap-0.5 border-t border-[#e5e5e5] pt-3">
      <Link
        href="/dashboard/help-support"
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
          isHelpActive
            ? "bg-neutral-100 font-medium text-neutral-900"
            : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
        )}
      >
        <HelpCircle
          className={cn(
            "size-4",
            isHelpActive ? "text-neutral-900" : "text-neutral-400",
          )}
        />
        Help & Support
      </Link>

      {/* Command Palette Trigger Hint */}
      <div className="flex w-full items-center justify-between px-3 py-2 text-xs text-neutral-400">
        <div className="flex items-center gap-2">
          <Terminal className="size-3.5" />
          <span>Commands</span>
        </div>
        <div className="flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-neutral-500">
          <span>⌘</span>
          <span>K</span>
        </div>
      </div>

      <SignOutButton />
    </div>
  );
}
