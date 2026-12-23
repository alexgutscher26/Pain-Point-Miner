"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  FileText,
  CreditCard,
  Settings,
  ShieldCheck,
  Activity,
  Bookmark,
  Compass,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import type { User } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface SidebarGroup {
  category: string;
  items: {
    href: string;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[];
}

export function SidebarLinks() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = (session?.user as User | undefined)?.role === "admin";

  const groups: SidebarGroup[] = [
    {
      category: "Intelligence",
      items: [
        {
          href: "/dashboard",
          label: "Overview",
          icon: <LayoutDashboard className="size-4" />,
        },
        {
          href: "/dashboard/search",
          label: "Live Scanner",
          icon: <Search className="size-4" />,
          badge: "New",
        },
        {
          href: "/niches",
          label: "Pre-Mined Niches",
          icon: <Compass className="size-4" />,
        },
      ],
    },
    {
      category: "Research Dossiers",
      items: [
        {
          href: "/dashboard/reports",
          label: "Reports",
          icon: <FileText className="size-4" />,
        },
        {
          href: "/dashboard/bookmarks",
          label: "Bookmarks",
          icon: <Bookmark className="size-4" />,
        },
      ],
    },
    {
      category: "Account & Engine",
      items: [
        {
          href: "/dashboard/billing",
          label: "Billing & LTD",
          icon: <CreditCard className="size-4" />,
        },
        {
          href: "/dashboard/settings",
          label: "Settings",
          icon: <Settings className="size-4" />,
        },
        {
          href: "/dashboard/health",
          label: "System Health",
          icon: <Activity className="size-4" />,
        },
      ],
    },
  ];

  if (isAdmin) {
    groups[2].items.push({
      href: "/dashboard/admin",
      label: "Admin Panel",
      icon: <ShieldCheck className="size-4" />,
    });
  }

  return (
    <nav className="space-y-5">
      {groups.map((group) => (
        <div key={group.category}>
          <p className="mb-2 px-3 font-mono text-[10px] tracking-[0.12em] text-neutral-500 uppercase">
            {group.category}
          </p>
          <div className="space-y-0.5">
            {group.items.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "group flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-neutral-100 font-medium text-neutral-900"
                      : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "transition-colors",
                        isActive
                          ? "text-neutral-900"
                          : "text-neutral-400 group-hover:text-neutral-900",
                      )}
                    >
                      {link.icon}
                    </span>
                    <span>{link.label}</span>
                  </span>
                  {link.badge && (
                    <span className="rounded-md bg-[#e8f5ec] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#1c6e30]">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
