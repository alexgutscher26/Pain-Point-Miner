"use client";

import Link from "next/link";
import {
  BookOpen,
  FileText,
  Flame,
  LayoutGrid,
  ListChecks,
  Scale,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandMark, iconTile } from "./primitives";

const COLUMNS = [
  {
    title: "Product",
    tint: "bg-orange-400 text-orange-900",
    links: [
      { name: "Semantic Mining", href: "/#features", icon: Flame },
      { name: "Pre-Mined Niches", href: "/niches", icon: LayoutGrid },
      { name: "Pricing Plans", href: "/pricing", icon: Tag },
      { name: "FAQ & Support", href: "/#faq", icon: ListChecks },
    ],
  },
  {
    title: "Free tools",
    tint: "bg-blue-400 text-blue-900",
    links: [
      {
        name: "Reddit Niche Scanner",
        href: "/free-tools/pain-point-miner",
        icon: Sparkles,
      },
      {
        name: "Opportunity Scoreboard",
        href: "/free-tools/opportunity-scoreboard",
        icon: ListChecks,
      },
      { name: "Research Blog", href: "/blog", icon: BookOpen },
      { name: "Founder Guides", href: "/resources", icon: FileText },
    ],
  },
  {
    title: "Legal & trust",
    tint: "bg-green-400 text-green-900",
    links: [
      { name: "Privacy Policy", href: "/privacy", icon: ShieldCheck },
      { name: "Terms of Service", href: "/terms", icon: Scale },
      { name: "Sitemap", href: "/sitemap.xml", icon: FileText },
    ],
  },
];

export function Footer() {
  return (
    <div className="mx-auto w-full max-w-[1024px] overflow-hidden px-4 py-16">
      <footer>
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-6">
            <div className="grow">
              <BrandMark />
              <p className="mt-4 max-w-[300px] text-sm leading-relaxed text-neutral-500">
                AI powered Reddit market research engine. Uncover validated
                customer complaints and buyer demand before writing software.
              </p>
            </div>
          </div>

          {/* Link columns */}
          <div className="mt-12 grid grid-cols-2 gap-8 sm:grid-cols-3 xl:col-span-2 xl:mt-0">
            {COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col">
                <h3 className="text-sm font-medium text-neutral-900">
                  {col.title}
                </h3>
                <ul className="mt-2.5 flex flex-col gap-3.5">
                  {col.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="flex items-center gap-2 text-sm text-neutral-500 transition-colors duration-75 hover:text-neutral-700"
                      >
                        <span className={cn(iconTile, col.tint)}>
                          <link.icon className="size-2.5" strokeWidth={2.5} />
                        </span>
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white py-2 pr-2.5 pl-2">
            <span className="size-2 animate-pulse rounded-full bg-[#22863a]" />
            <p className="text-xs leading-none font-medium text-neutral-600">
              All extraction workers operational
            </p>
          </div>
          <p className="text-xs text-neutral-500">
            © {new Date().getFullYear()} ThreddIQ. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
