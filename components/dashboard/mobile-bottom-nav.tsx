"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  FileText,
  Bookmark,
  CreditCard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/search",
    label: "Mine",
    icon: Search,
    highlight: true,
  },
  {
    href: "/dashboard/reports",
    label: "Reports",
    icon: FileText,
  },
  {
    href: "/dashboard/bookmarks",
    label: "Saved",
    icon: Bookmark,
  },
  {
    href: "/dashboard/billing",
    label: "Plan",
    icon: CreditCard,
  },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#e5e5e5] bg-white px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-lg px-2.5 py-1 transition-colors",
                isActive
                  ? "text-neutral-900"
                  : "text-neutral-500 hover:text-neutral-900",
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-center rounded-md p-1 transition-colors",
                  isActive && "bg-neutral-100",
                )}
              >
                <Icon className="size-4" />
              </div>
              <span
                className={cn(
                  "text-[10px] leading-none",
                  isActive
                    ? "font-medium text-neutral-900"
                    : "text-neutral-500",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
