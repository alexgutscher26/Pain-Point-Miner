"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { BrandMark } from "@/components/landing/primitives";
import { SidebarLinks } from "@/components/dashboard/sidebar-links";
import { DashboardFooterLinks } from "@/components/dashboard/dashboard-footer-links";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export function DashboardMobileNav({
  userName,
  planLabel,
}: {
  userName: string;
  planLabel: string;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 shadow-xs hover:border-neutral-400 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="size-4" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[88%] max-w-xs border-r border-[#e5e5e5] bg-white p-0 text-neutral-800"
      >
        <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Access your dashboard, reports, and settings.
        </SheetDescription>
        <div className="flex h-full flex-col">
          <div className="border-b border-[#e5e5e5] px-5 py-4">
            <BrandMark />
            <p className="mt-2 text-xs font-medium text-neutral-500">
              {planLabel}
            </p>
          </div>
          <div className="px-3 py-4">
            <SidebarLinks />
          </div>
          <div className="mt-auto px-3 py-4">
            <p className="mb-2 px-3 text-xs font-medium text-neutral-500">
              {userName}
            </p>
            <DashboardFooterLinks />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
