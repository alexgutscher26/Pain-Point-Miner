"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession, signOut } from "@/lib/auth-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Zap,
  TrendingUp,
  BellRing,
  Layers,
  FileCode2,
} from "lucide-react";
import { BrandMark, iconTile } from "./primitives";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { name: "Build Spec", href: "/#build-spec" },
  { name: "Sample Report", href: "/sample-report" },
  { name: "Pre-Mined Niches", href: "/niches" },
  { name: "Pricing", href: "/pricing" },
  { name: "Blog", href: "/blog" },
  { name: "Resources", href: "/resources" },
];

const FEATURE_MENU = [
  {
    name: "Semantic Pain Miner",
    desc: "Turn noisy Reddit threads into structured customer dossiers.",
    href: "/#features",
    tint: "bg-orange-400 text-neutral-900",
    icon: Zap,
  },
  {
    name: "Trend Velocity",
    desc: "Verify whether market frustration is accelerating before you build.",
    href: "/#features",
    tint: "bg-blue-400 text-blue-900",
    icon: TrendingUp,
  },
  {
    name: "Build Spec (2.0)",
    desc: "Turn any validated idea into a tailored spec for your AI coding agent.",
    href: "/#build-spec",
    tint: "bg-orange-400 text-neutral-900",
    icon: FileCode2,
  },
  {
    name: "Weekly Digest & Webhooks",
    desc: "Get a weekly email digest, keep scan history, and send signed scan-completion webhooks on Studio Master.",
    href: "/#features",
    tint: "bg-purple-400 text-purple-900",
    icon: BellRing,
  },
  {
    name: "Pre-Mined Niches",
    desc: "Browse validated opportunities scored from real complaints.",
    href: "/niches",
    tint: "bg-green-400 text-green-900",
    icon: Layers,
  },
];

const navLinkClass =
  "relative flex h-8 items-center rounded-lg px-3 text-sm font-medium text-neutral-700 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none";

export function Header() {
  const { data: session, isPending } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-transparent bg-white/80 backdrop-blur-lg">
      <div className="relative mx-auto flex h-14 w-full max-w-[1024px] items-center justify-between px-4">
        <div className="flex grow basis-0 items-center gap-1.5">
          <BrandMark className="py-2 pr-2" />
          <span className="rounded-md border border-orange-200 bg-orange-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#9a3412]">
            2.0
          </span>
        </div>

        {/* Desktop nav */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="relative flex items-center">
            {/* Features dropdown */}
            <li className="group relative">
              <button
                type="button"
                className={cn(navLinkClass, "cursor-pointer gap-1")}
              >
                Features
                <ChevronDown className="size-3.5 text-neutral-500" />
              </button>
              <div className="invisible absolute top-full left-1/2 z-50 w-[320px] -translate-x-1/2 pt-3 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.35)]">
                  {FEATURE_MENU.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-white/5 focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-orange-400/70 focus-visible:outline-none"
                    >
                      <span
                        className={cn(
                          iconTile,
                          item.tint,
                          "mt-0.5 size-6 rounded-md",
                        )}
                      >
                        <item.icon className="size-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-white">
                          {item.name}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-neutral-400">
                          {item.desc}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </li>
            {NAV_LINKS.map((link) => (
              <li key={link.name}>
                <Link href={link.href} className={navLinkClass}>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex grow basis-0 items-center justify-end gap-2">
          {!isPending &&
            (session ? (
              <>
                <Link
                  href="/dashboard"
                  className="hidden h-8 items-center rounded-lg px-3 text-sm font-medium text-neutral-700 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none sm:inline-flex"
                >
                  Dashboard
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex cursor-pointer items-center gap-1.5 rounded-full focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                      aria-label="Account menu"
                    >
                      <Avatar className="size-8 border border-neutral-200 transition-colors hover:border-neutral-400">
                        <AvatarImage
                          src={session.user.image || ""}
                          alt={session.user.name}
                        />
                        <AvatarFallback className="bg-neutral-100 text-xs font-medium text-neutral-900">
                          {session.user.name?.substring(0, 2).toUpperCase() ||
                            "U"}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 rounded-xl border-neutral-200 bg-white p-1.5 text-neutral-700 shadow-lg"
                  >
                    <DropdownMenuLabel className="px-3 py-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-neutral-900">
                          {session.user.name}
                        </span>
                        <span className="text-xs font-normal text-neutral-500">
                          {session.user.email}
                        </span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-neutral-200" />
                    <DropdownMenuItem asChild>
                      <Link
                        href="/dashboard"
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm"
                      >
                        <LayoutDashboard className="size-4 text-neutral-500" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        href="/dashboard/settings"
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm"
                      >
                        <Settings className="size-4 text-neutral-500" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-neutral-200" />
                    <DropdownMenuItem
                      onClick={() => signOut()}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 focus:bg-red-50 focus:text-red-600"
                    >
                      <LogOut className="size-4" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="hidden h-8 items-center rounded-lg border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-800 shadow-xs transition-all hover:border-neutral-400 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none sm:inline-flex"
                >
                  Log in
                </Link>
                <Link
                  href="/sign-up"
                  className="hidden h-8 items-center rounded-lg border border-black bg-black px-3 text-sm font-medium text-white shadow-xs transition-all hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none sm:inline-flex"
                >
                  Sign up
                </Link>
              </>
            ))}

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none lg:hidden"
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-14 border-b border-neutral-200 bg-white shadow-lg lg:hidden"
        >
          <nav className="mx-auto flex w-full max-w-[1024px] flex-col px-4 py-3">
            <Link
              href="/#features"
              onClick={() => setIsOpen(false)}
              className="rounded-lg px-3 py-2.5 text-[15px] font-semibold text-neutral-900 hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Features
            </Link>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-3 py-2.5 text-[15px] font-semibold text-neutral-900 hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                {link.name}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-neutral-200 pt-4">
              {session ? (
                <Link
                  href="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex h-10 w-full items-center justify-center rounded-lg border border-black bg-black text-sm font-medium text-white focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/sign-up"
                    onClick={() => setIsOpen(false)}
                    className="flex h-10 w-full items-center justify-center rounded-lg border border-black bg-black text-sm font-medium text-white focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    Sign up
                  </Link>
                  <Link
                    href="/sign-in"
                    onClick={() => setIsOpen(false)}
                    className="flex h-10 w-full items-center justify-center rounded-lg border border-neutral-200 bg-white text-sm font-medium text-neutral-800 focus-visible:ring-2 focus-visible:ring-[#c2410c]/40 focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
