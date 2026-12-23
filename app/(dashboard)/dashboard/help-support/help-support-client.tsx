"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  HelpCircle,
  LifeBuoy,
  MessageSquareWarning,
  Plus,
  Search,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { iconTile } from "@/components/landing/primitives";

interface QuickAction {
  title: string;
  description: string;
  href: string;
  iconName: "search" | "credit-card" | "settings";
  cta: string;
}

interface Faq {
  question: string;
  answer: string;
  category: "search" | "billing" | "technical";
}

interface HelpSupportClientProps {
  quickActions: QuickAction[];
  faqs: Faq[];
}

const iconMap = {
  search: Search,
  "credit-card": CreditCard,
  settings: Settings,
};

const ACTION_TINTS = [
  "bg-orange-400 text-neutral-900",
  "bg-blue-400 text-blue-900",
  "bg-green-400 text-green-900",
];

export function HelpSupportClient({
  quickActions,
  faqs,
}: HelpSupportClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  // Categories definition
  const categories = [
    { id: "all", label: "All Topics" },
    { id: "search", label: "Search & Mining" },
    { id: "billing", label: "Billing & Account" },
    { id: "technical", label: "Technical & Status" },
  ];

  // Filter FAQs based on query and active category
  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "all" || faq.category === activeCategory;
      const matchesSearch =
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [faqs, activeCategory, searchQuery]);

  // Count matches per category for pill indicators
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: 0,
      search: 0,
      billing: 0,
      technical: 0,
    };
    faqs.forEach((faq) => {
      const matchesSearch =
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());

      if (matchesSearch) {
        counts.all += 1;
        counts[faq.category] += 1;
      }
    });
    return counts;
  }, [faqs, searchQuery]);

  const handleToggleFaq = (question: string) => {
    if (expandedFaq === question) {
      setExpandedFaq(null);
    } else {
      setExpandedFaq(question);
    }
  };

  const handleSuggestSearch = (term: string) => {
    setSearchQuery(term);
    setActiveCategory("all");
  };

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Page Header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex items-center gap-2">
            <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
              <LifeBuoy className="size-2.5" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-medium text-neutral-600">
              Help Desk
            </span>
          </div>

          <h1 className="font-display mt-3 max-w-3xl text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
            Help &amp; Support
          </h1>
          <p className="mt-3 max-w-xl text-base text-pretty text-neutral-500 sm:text-lg">
            Find quick answers to common questions, view troubleshooting
            checklists, or manage your subscription preferences.
          </p>
        </div>
      </header>

      <div className="px-4 py-10 sm:px-10 sm:py-14">
        <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-12">
          <div className="min-w-0">
            {/* Quick actions */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {quickActions.map(
                ({ title, description, href, iconName, cta }, index) => {
                  const Icon = iconMap[iconName];
                  return (
                    <Link
                      key={href}
                      href={href}
                      className="group flex cursor-pointer flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-xs transition-colors hover:border-neutral-300"
                    >
                      <div>
                        <span
                          className={cn(
                            iconTile,
                            "size-8 rounded-lg",
                            ACTION_TINTS[index % ACTION_TINTS.length],
                          )}
                        >
                          <Icon className="size-4" strokeWidth={2.5} />
                        </span>
                        <h3 className="font-display mt-4 text-lg leading-snug font-medium text-neutral-900">
                          {title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                          {description}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center gap-1.5 border-t border-neutral-200 pt-3.5 text-sm font-medium text-neutral-900 transition-colors group-hover:text-[#c2410c]">
                        {cta}
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </Link>
                  );
                },
              )}
            </section>

            {/* FAQ section */}
            <section className="mt-10 border-t border-neutral-200 pt-8 sm:pt-10">
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, "bg-purple-400 text-purple-900")}>
                  <HelpCircle className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Self-serve answers
                </span>
              </div>
              <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                Browse FAQs
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-500">
                Search common questions about scanning, billing, and your
                account.
              </p>

              <div className="mt-6 flex flex-col gap-4">
                {/* Search input with icons */}
                <div className="relative">
                  <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Search questions, settings, plan details..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-neutral-200 bg-white py-2.5 pr-10 pl-10 text-sm text-neutral-900 shadow-xs transition-colors outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-md p-1 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>

                {/* Suggestions */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                  <span className="font-medium">Suggestions:</span>
                  {["limit", "scoring weights", "stuck scan"].map((term) => (
                    <button
                      key={term}
                      onClick={() => handleSuggestSearch(term)}
                      className="cursor-pointer rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-medium transition-colors hover:border-neutral-400 hover:text-neutral-900"
                    >
                      {term}
                    </button>
                  ))}
                </div>

                {/* Category tabs */}
                <div className="flex flex-wrap gap-2">
                  {categories.map(({ id, label }) => {
                    const count = categoryCounts[id] || 0;
                    const isActive = activeCategory === id;
                    return (
                      <button
                        key={id}
                        onClick={() => setActiveCategory(id)}
                        className={cn(
                          "flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                          isActive
                            ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                            : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                        )}
                      >
                        {label}
                        {count > 0 && (
                          <span className="font-mono text-[11px] text-neutral-500">
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accordion FAQ List */}
              <div className="mt-6 border-t border-neutral-200">
                {filteredFaqs.length > 0 ? (
                  filteredFaqs.map((faq) => {
                    const isOpen = expandedFaq === faq.question;
                    return (
                      <div
                        key={faq.question}
                        className="border-b border-neutral-200"
                      >
                        <button
                          onClick={() => handleToggleFaq(faq.question)}
                          aria-expanded={isOpen}
                          className="group flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-[15px] font-medium text-neutral-900 transition-colors hover:text-neutral-600 sm:text-base"
                        >
                          <span className="leading-snug">{faq.question}</span>
                          <span
                            className={cn(
                              "flex size-6 shrink-0 items-center justify-center rounded-md border transition-all duration-200",
                              isOpen
                                ? "rotate-45 border-neutral-900 bg-neutral-900 text-white"
                                : "border-neutral-200 bg-white text-neutral-600",
                            )}
                          >
                            <Plus className="size-3.5" />
                          </span>
                        </button>
                        <div
                          className={cn(
                            "grid transition-all duration-300 ease-in-out",
                            isOpen
                              ? "grid-rows-[1fr] pb-5 opacity-100"
                              : "grid-rows-[0fr] opacity-0",
                          )}
                        >
                          <div className="overflow-hidden">
                            <p className="max-w-[560px] text-sm leading-relaxed text-neutral-500">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center">
                    <p className="text-sm text-neutral-500">
                      No matching questions found in this category.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setActiveCategory("all");
                      }}
                      className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-neutral-900 underline underline-offset-2 transition-colors hover:text-[#c2410c]"
                    >
                      Reset filters
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Sticky rail */}
          <aside className="space-y-5 xl:sticky xl:top-20">
            {/* Support Checklist */}
            <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2">
                <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                  <LifeBuoy className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Before you reach out
                </span>
              </div>
              <h3 className="font-display mt-3 text-xl leading-snug font-medium text-neutral-900">
                Support Checklist
              </h3>
              <div className="mt-4 border-t border-neutral-200">
                <div className="flex gap-3 border-b border-neutral-200 py-4">
                  <span className="font-mono text-sm font-medium text-[#c2410c]">
                    01
                  </span>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-900">
                      Double Check Scope
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                      Verify your keyword limits, active filters, and scan depth
                      parameters.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 border-b border-neutral-200 py-4">
                  <span className="font-mono text-sm font-medium text-[#c2410c]">
                    02
                  </span>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-900">
                      Check Subscription Limits
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                      Ensure you have enough remaining scan credits on your
                      monthly quota.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 py-4 pb-0">
                  <span className="font-mono text-sm font-medium text-[#c2410c]">
                    03
                  </span>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-900">
                      Review Error Status
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                      Check status logs in Reports for explicit scraper warning
                      details.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Need Deeper Troubleshooting? */}
            <section className="rounded-xl bg-neutral-900 p-5 text-white shadow-xs">
              <div className="flex items-center gap-2">
                <span
                  className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                >
                  <MessageSquareWarning
                    className="size-2.5"
                    strokeWidth={2.5}
                  />
                </span>
                <span className="font-mono text-[11px] tracking-[0.12em] text-orange-300 uppercase">
                  Next step
                </span>
              </div>
              <h3 className="font-display mt-3 text-xl leading-snug font-medium text-white">
                Need Help Mined?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                Check the detailed execution logs of your runs. Most issues are
                related to narrow subreddits or generic query scopes.
              </p>
              <div className="mt-5">
                <Link
                  href="/dashboard/reports"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white bg-white px-5 py-2 text-sm font-medium whitespace-nowrap text-neutral-900 shadow-xs transition-colors hover:bg-neutral-100 focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none"
                >
                  Open Reports
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
