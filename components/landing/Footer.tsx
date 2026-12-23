"use client";

import Link from "next/link";
import {
  BookOpen,
  FileText,
  FileCode2,
  Flame,
  LayoutGrid,
  ListChecks,
  Scale,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { siteConfig } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { BrandMark, iconTile } from "./primitives";

function SocialIcon({ name }: { name: string }) {
  if (name === "X") {
    return (
      <svg
        aria-hidden
        className="size-3.5 shrink-0 fill-current"
        viewBox="0 0 24 24"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (name === "LinkedIn") {
    return (
      <svg
        aria-hidden
        className="size-3.5 shrink-0 fill-current"
        viewBox="0 0 24 24"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28" />
      </svg>
    );
  }
  if (name === "GitHub") {
    return (
      <svg
        aria-hidden
        className="size-3.5 shrink-0 fill-current"
        viewBox="0 0 24 24"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.1 11.1 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    );
  }
  return null;
}

const COLUMNS = [
  {
    title: "Product",
    tint: "bg-orange-400 text-neutral-900",
    links: [
      { name: "Semantic Mining", href: "/#features", icon: Flame },
      { name: "Build Spec (2.0)", href: "/#build-spec", icon: FileCode2 },
      { name: "Sample Report", href: "/sample-report", icon: FileText },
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
                AI-powered Reddit market research and build specs. Uncover
                validated customer demand, then hand your coding agent a
                tailored plan for the winning idea.
              </p>
              <ul className="mt-5 flex flex-wrap items-center gap-2">
                {siteConfig.socialLinks.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={link.label}
                      title={`${link.name}: ${link.handle}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                      <SocialIcon name={link.name} />
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={`mailto:${siteConfig.supportEmail}`}
                className="mt-4 inline-flex w-fit rounded-sm text-sm font-medium text-neutral-600 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-900 hover:decoration-[#c2410c] focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                {siteConfig.supportEmail}
              </a>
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
                        className="flex items-center gap-2 rounded-md text-sm text-neutral-500 transition-colors duration-75 hover:text-neutral-700 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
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
            <span className="size-2 rounded-full bg-[#c2410c]" />
            <p className="text-xs leading-none font-medium text-neutral-600">
              ThreddIQ 2.0 · Reddit research + AI build specs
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
