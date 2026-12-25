"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import {
  Activity,
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock,
  Copy,
  DollarSign,
  Download,
  ExternalLink,
  Filter,
  Flame,
  Lightbulb,
  MessageSquare,
  Quote,
  Radar,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ReportDetailSkeleton } from "@/components/dashboard/report-detail-skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { EmptyScanReport } from "@/components/dashboard/empty-scan-report";
import type {
  CommunityEvidenceItem,
  ScanDiagnostics,
} from "@/lib/empty-scan-recovery";
import { MetricTooltip } from "@/components/ui/metric-tooltip";
import { buildAgentPrompt, buildAgentPromptDetails } from "@/lib/agent-prompt";
import {
  formatBudgetSignalAmount,
  partitionBudgetSignals,
  pickPrimaryBudgetSignal,
} from "@/lib/budget-signals";
import {
  buildReportCsv,
  buildReportExportFilename,
  buildReportJson,
} from "@/lib/report-export";
import { trackFunnelEvent } from "@/lib/analytics";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CompetitorIntel {
  name: string;
  url: string | null;
  description: string | null;
  mentionCount: number;
  category: string | null;
  iconUrl: string | null;
}

interface PainPoint {
  id: string;
  title: string;
  validationScore?: number;
  urgency: string;
  intensity: number;
  monetization: number;
  maturity: number;
  mentions: number;
  description: string;
  subreddits: string[];
  sentiment: string;
  communityVoices: string[];
  language: string[];
  userLanguage?: {
    overview: string;
    sections: {
      label: string;
      summary: string;
      examples: string[];
    }[];
  };
  angles: string[];
  budgetSignals?: Array<{
    quote: string;
    amountMinUsd: number | null;
    amountMaxUsd: number | null;
    cadence: "one_time" | "monthly" | "annual" | "unknown";
    annualizedMidpointUsd: number | null;
    source: "post" | "comment";
    kind?: "actual_spend" | "hypothetical_budget";
  }>;
  actualSpendSignalCount?: number;
  hypotheticalBudgetSignalCount?: number;
  hasWillingnessToPay?: boolean;
  budgetSignalSummary?: string | null;
  cluster?: {
    id: string;
    sourceCount?: number;
    estimatedTamUsdAnnual: number | null;
    budgetSignalCount: number;
    competitorIntel?: CompetitorIntel[];
  } | null;
  switchingCosts?: string;
  triedSolutions?: string[];
  difficulty:
    "weekend_project" | "side_project" | "startup_mvp" | "vc_scale_moat";
  postUrl: string | null;
  communityVoiceUrls?: Array<string | null>;
  evidenceQuotes?: Array<{
    quote: string;
    source: "post" | "comment";
    verified?: boolean;
    url?: string | null;
  }>;
  counterEvidence?: Array<{
    quote: string;
    source: "post" | "comment";
    verified?: boolean;
    url?: string | null;
  }>;
}

interface ReportData {
  isTeaser?: boolean;
  isDemo?: boolean;
  reportId: string;
  title: string;
  date: string;
  saved: boolean;
  category: string;
  miningDepth?: "basic" | "deep" | "advanced";
  aiModel?: string;
  timeWindow?: "24h" | "7d" | "30d" | "90d";
  timeWindowLabel?: string;
  trend?: {
    direction: "up" | "down" | "flat" | "new";
    delta: number;
    percentChange: number;
    previous: number | null;
    current: number;
    label: string;
  } | null;
  customPatterns?: string[];
  metrics: {
    label: string;
    value: string;
    sub: string;
    icon: string;
    color: string;
    bg: string;
  }[];
  topPainPoints: PainPoint[];
  scanDiagnostics?: ScanDiagnostics;
  communityEvidence?: CommunityEvidenceItem[];
  saasOpportunities?: {
    title: string;
    problemStatement: string;
    targetCustomer: string;
    valueProposition: string;
    launchAngle: string;
    score: number;
  }[];
}

type IntensityFilter = "all" | "high" | "medium";
type SentimentFilter = "all" | "frustrated" | "neutral";

function toTitleCase(value: string) {
  return value
    .split(/\s+/)
    .map((part) =>
      part.length <= 2
        ? part.toUpperCase()
        : part.charAt(0).toUpperCase() + part.slice(1),
    )
    .join(" ");
}

function formatCompactCount(value: number) {
  return Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function safeRedditHref(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const candidate = trimmed.startsWith("/")
    ? `https://www.reddit.com${trimmed}`
    : trimmed;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (
      url.hostname !== "reddit.com" &&
      !url.hostname.endsWith(".reddit.com")
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function normalizeQuoteMatchText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"')
    .replace(/[>*_`~#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function resolveCommunityVoiceUrl(pain: PainPoint, voice: string): string {
  const normalizedVoice = normalizeQuoteMatchText(voice);
  const quotes = [
    ...(pain.evidenceQuotes ?? []),
    ...(pain.counterEvidence ?? []),
  ];
  for (const quote of quotes) {
    const href = safeRedditHref(quote.url);
    if (!href) continue;
    const normalizedQuote = normalizeQuoteMatchText(quote.quote);
    if (!normalizedQuote) continue;
    const fragments = normalizedQuote
      .split(/\s*\.\.\.\s*/)
      .filter((fragment) => fragment.length >= 8);
    if (
      normalizedVoice.includes(normalizedQuote) ||
      normalizedQuote.includes(normalizedVoice) ||
      fragments.some(
        (fragment) =>
          normalizedVoice.includes(fragment) || fragment.includes(normalizedVoice),
      )
    ) {
      return href;
    }
  }
  return safeRedditHref(pain.postUrl) ?? "";
}

function deriveScore(pain: PainPoint): string {
  return pain.validationScore
    ? (pain.validationScore / 10).toFixed(1)
    : (pain.intensity * 0.7 + (pain.monetization || 5) * 0.3).toFixed(1);
}

function deriveIdeaTitle(pain: PainPoint): string {
  let title = pain.title.trim();
  // Clean prefixes if any
  title = title.replace(/^lack of\s+/i, "Automated ");
  title = title.replace(/^inability to\s+/i, "Instant ");
  title = title.replace(/^difficulty in\s+/i, "Streamlined ");
  if (title.length > 70) {
    title = title.slice(0, 67).trim() + "...";
  }
  return toTitleCase(title);
}

const SUBREDDIT_PERSONA_MAP: Record<string, string> = {
  reactjs: "React & Next.js Developers",
  webdev: "Full-Stack Web Developers",
  javascript: "Frontend & Full-Stack Engineers",
  python: "Python Developers & Data Engineers",
  programming: "Software Engineers & Tech Teams",
  startups: "Startup Founders & Operators",
  entrepreneur: "Small Business Owners & Founders",
  indiehackers: "Solo Founders & Indie Builders",
  saas: "B2B SaaS Founders & Product Teams",
  smallbusiness: "Small Business Owners",
  shopify: "Shopify & E-Commerce Merchants",
  ecommerce: "Online Brand Operators & Merchants",
  marketing: "Digital Marketers & Growth Leads",
  seo: "SEO Specialists & Content Strategists",
  copywriting: "Copywriters & Content Agencies",
  devops: "DevOps & Cloud Engineers",
  sysadmin: "Systems & Infrastructure Admins",
  cybersecurity: "Security Engineers & Analysts",
  freelance: "Independent Freelancers & Consultants",
  notion: "Knowledge Workers & Notion Power Users",
  sales: "B2B Sales Reps & Account Execs",
};

function deriveCustomer(pain: PainPoint): string {
  if (pain.subreddits && pain.subreddits.length > 0) {
    const rawSub = pain.subreddits[0].replace(/^r\//i, "").toLowerCase();
    if (SUBREDDIT_PERSONA_MAP[rawSub]) {
      return SUBREDDIT_PERSONA_MAP[rawSub];
    }
    return `${toTitleCase(rawSub)} Practitioners & Teams`;
  }
  return "Operators & Specialized Teams";
}

function deriveMarket(pain: PainPoint, reportCategory?: string): string {
  if (reportCategory && reportCategory !== "Uncategorized") {
    return `B2B • ${reportCategory} Software`;
  }
  if (pain.subreddits && pain.subreddits.length > 0) {
    const sub = pain.subreddits[0].replace(/^r\//i, "").toLowerCase();
    if (
      [
        "reactjs",
        "webdev",
        "javascript",
        "python",
        "programming",
        "devops",
        "sysadmin",
      ].includes(sub)
    ) {
      return "B2B • Developer Tools";
    }
    if (["shopify", "ecommerce"].includes(sub)) {
      return "B2B • E-commerce Tech";
    }
    if (["marketing", "seo", "copywriting", "growth"].includes(sub)) {
      return "B2B • Growth & Marketing";
    }
    return `B2B • ${toTitleCase(sub)} SaaS`;
  }
  return "B2B • Micro-SaaS";
}

function deriveRevenueCeiling(pain: PainPoint): string {
  const tam = pain.cluster?.estimatedTamUsdAnnual;
  if (tam && tam > 1_000_000) {
    const low = Math.max(1, Math.round((tam * 0.3) / 1_000_000));
    const high = Math.max(low + 2, Math.round(tam / 1_000_000));
    return `$${low}M-$${high}M ARR`;
  }
  const mon = Math.max(3, pain.monetization || 5);
  const low = mon <= 5 ? 2 : mon <= 7 ? 5 : 10;
  const high = low * 3;
  return `$${low}M-$${high}M ARR`;
}

function deriveCompetition(pain: PainPoint): string {
  if (pain.triedSolutions && pain.triedSolutions.length > 0) {
    const filtered = pain.triedSolutions.filter(
      (s) =>
        s &&
        !s.toLowerCase().includes("none") &&
        !s.toLowerCase().includes("n/a"),
    );
    if (filtered.length > 0) {
      return filtered.slice(0, 2).join(" &");
    }
  }
  if (
    pain.cluster?.competitorIntel &&
    pain.cluster.competitorIntel.length > 0
  ) {
    return pain.cluster.competitorIntel
      .map((c) => c.name)
      .slice(0, 2)
      .join(" &");
  }
  return "Manual Workarounds & Ad-hoc Scripts";
}

function deriveDemand(pain: PainPoint): string {
  const mentions = Math.max(1, pain.mentions || 1);
  if (mentions >= 100) return `${mentions} thread signals`;
  return `${mentions} verified mentions`;
}

function derivePricing(pain: PainPoint): string {
  // Prefer what buyers already pay over hypothetical willingness to pay.
  const signal = pickPrimaryBudgetSignal(pain.budgetSignals);
  if (signal) {
    const amount = formatBudgetSignalAmount(signal);
    if (amount) return amount;
  }
  const mon = pain.monetization || 5;
  if (mon >= 8) return "$49-$149/mo";
  if (mon >= 5) return "$29-$79/mo";
  return "$19-$39/mo";
}

function deriveYear1ARR(pain: PainPoint): string {
  const mon = pain.monetization || 6;
  if (mon >= 8) return "$120K-$250K ARR";
  if (mon >= 6) return "$60K-$120K ARR";
  return "$30K-$75K ARR";
}

function deriveDifficultyLabel(difficulty: PainPoint["difficulty"]): string {
  const map: Record<PainPoint["difficulty"], string> = {
    weekend_project: "Easy",
    side_project: "Moderate",
    startup_mvp: "Medium",
    vc_scale_moat: "Complex",
  };
  return map[difficulty] || "Moderate";
}

function formatNarrativeIdea(pain: PainPoint): string[] {
  const desc = pain.description.replace(/\r\n/g, "\n").trim();
  const rawParts = desc
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 30);

  if (rawParts.length >= 2) {
    return rawParts;
  }

  const cleanSub = pain.subreddits?.[0]
    ? `r/${pain.subreddits[0].replace(/^r\//i, "")}`
    : "online communities";
  const customer = deriveCustomer(pain);
  const competitor = deriveCompetition(pain);
  const pricing = derivePricing(pain);
  const title = pain.title.trim();

  const p1 = `Across ${cleanSub}, ${customer.toLowerCase()} report recurring friction with ${title.toLowerCase()}. As highlighted in community threads: "${desc || pain.communityVoices?.[0] || title}".`;

  const p2 = `Existing options like ${competitor} fail to address the core requirements, forcing teams into complex manual steps or patchwork workarounds. When these workflows break down, operators face compounding delays and operational overhead.`;

  const p3 = `The opportunity is a streamlined, purpose-built SaaS solution designed specifically for ${customer}, priced around ${pricing}. By directly resolving this bottleneck, it provides immediate time savings and positive ROI without enterprise bloat.`;

  return [p1, p2, p3];
}

function deriveWhyNowSection(pain: PainPoint): {
  headline: string;
  paragraphs: string[];
} {
  const cleanSub = pain.subreddits?.[0]
    ? `r/${pain.subreddits[0].replace(/^r\//i, "")}`
    : "target communities";
  const competitor = deriveCompetition(pain);
  const pricing = derivePricing(pain);
  const title = pain.title.trim();
  const customer = deriveCustomer(pain);

  const headline = `Market demand for solving "${title}" is surging while legacy tools remain high-friction`;

  const paragraphs = [
    `Community sentiment across ${cleanSub} indicates an inflection point. Users are increasingly vocal about the limitations of existing approaches like ${competitor}, where dissatisfaction and urgency (rated ${pain.urgency || 7}/10) are driving active search for modern alternatives.`,
    `Modern developer tooling and API integrations now make it feasible to build a hyper-focused micro-SaaS in weeks rather than months. Lightweight architectures can deliver 10x faster setup and superior UX compared to legacy incumbents with bloated feature sets.`,
    `With strong willingness-to-pay indicators in the ${pricing} bracket, ${customer.toLowerCase()} are eager to adopt dedicated utilities that deliver fast, measurable workflow improvements.`,
  ];

  return { headline, paragraphs };
}

export default function ReportDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isExportingNotion, setIsExportingNotion] = useState(false);
  const [notionNotice, setNotionNotice] = useState<
    { type: "success"; url: string } | { type: "error"; message: string } | null
  >(null);
  const [selectedCategory, setSelectedCategory] = useState("Uncategorized");
  const [selectedPainIndex, setSelectedPainIndex] = useState(0);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [agentPromptCopied, setAgentPromptCopied] = useState(false);
  const [agentModalOpen, setAgentModalOpen] = useState(false);

  const [subredditMetadata, setSubredditMetadata] = useState<
    Record<string, number>
  >({});
  const [intensityFilterApplied, setIntensityFilterApplied] =
    useState<IntensityFilter>("all");
  const [sentimentFilterApplied, setSentimentFilterApplied] =
    useState<SentimentFilter>("all");

  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [planDialogMessage, setPlanDialogMessage] = useState(
    "A paid plan is required to continue. Please upgrade your account.",
  );

  useEffect(() => {
    async function fetchReportDetail() {
      try {
        const response = await fetch(`/api/reports/${id}`);
        if (!response.ok) throw new Error("Failed to fetch report details");
        const data = await response.json();
        setReportData(data);
        setSelectedCategory(data.category || "Uncategorized");
        setSelectedPainIndex(0);
        trackFunnelEvent("report_opened", {
          reportId: String(data.reportId ?? id),
          isDemo: Boolean(data.isDemo),
          painPoints: data.topPainPoints?.length ?? 0,
        });
      } catch (error) {
        console.error("Error fetching report details:", error);
      } finally {
        setIsLoading(false);
      }
    }
    if (id) fetchReportDetail();
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    async function loadMetadata() {
      if (!reportData) return;
      const allSubs = new Set<string>();
      reportData.topPainPoints.forEach((p) => {
        p.subreddits.forEach((s) => allSubs.add(s));
      });
      if (allSubs.size === 0) return;

      try {
        const query = Array.from(allSubs).join(",");
        const res = await fetch(`/api/subreddits/metadata?names=${query}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.subreddits) {
          const map: Record<string, number> = {};
          for (const sub of data.subreddits) {
            map[sub.name.toLowerCase()] = sub.subscriberCount;
          }
          setSubredditMetadata(map);
        }
      } catch {}
    }
    void loadMetadata();
    return () => {
      cancelled = true;
    };
  }, [reportData]);

  // Filtered pain points list
  const filteredPainPoints = useMemo(() => {
    if (!reportData) return [];
    return reportData.topPainPoints.filter((pain) => {
      const matchesIntensity =
        intensityFilterApplied === "all"
          ? true
          : intensityFilterApplied === "high"
            ? pain.intensity >= 8
            : pain.intensity >= 5;

      const normalizedSentiment = pain.sentiment.toLowerCase();
      const matchesSentiment =
        sentimentFilterApplied === "all"
          ? true
          : sentimentFilterApplied === "frustrated"
            ? normalizedSentiment.includes("frustrated") ||
              normalizedSentiment.includes("desperate")
            : normalizedSentiment.includes("neutral") ||
              normalizedSentiment.includes("explor");

      return matchesIntensity && matchesSentiment;
    });
  }, [reportData, intensityFilterApplied, sentimentFilterApplied]);

  // Current active pain point (Idea)
  const currentPainIndex = Math.min(
    selectedPainIndex,
    Math.max(0, filteredPainPoints.length - 1),
  );
  const currentPain = filteredPainPoints[currentPainIndex] || null;

  // Keyboard navigation
  const handleNextIdea = useCallback(() => {
    if (currentPainIndex < filteredPainPoints.length - 1) {
      setSelectedPainIndex(currentPainIndex + 1);
      setIsDescriptionExpanded(false);
    }
  }, [currentPainIndex, filteredPainPoints.length]);

  const handlePrevIdea = useCallback(() => {
    if (currentPainIndex > 0) {
      setSelectedPainIndex(currentPainIndex - 1);
      setIsDescriptionExpanded(false);
    }
  }, [currentPainIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (planDialogOpen || agentModalOpen) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            e.target.closest("button, a, [role='dialog']") !== null))
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        handleNextIdea();
      } else if (e.key === "ArrowLeft") {
        handlePrevIdea();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNextIdea, handlePrevIdea, planDialogOpen, agentModalOpen]);

  const activeIdeaRef = useRef<HTMLButtonElement | null>(null);
  const ideaListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const list = ideaListRef.current;
    const el = activeIdeaRef.current;
    if (!list || !el) return;
    const target = el.offsetLeft - (list.clientWidth - el.clientWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [currentPainIndex, filteredPainPoints.length]);

  async function handleSaveToggle(
    nextSaved: boolean,
    categoryOverride?: string,
  ) {
    if (!id || !reportData) return;
    if (reportData.isTeaser) {
      setPlanDialogMessage(
        "Saving reports is available on paid plans. Upgrade to Growth or Pro to save and organize your investigations.",
      );
      setPlanDialogOpen(true);
      return;
    }
    setIsSaving(true);
    const categoryToPersist = categoryOverride ?? selectedCategory;
    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          saved: nextSaved,
          category: categoryToPersist,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to update report");
      }
      const data = await response.json();
      setReportData((prev) =>
        prev
          ? {
              ...prev,
              saved: data.reportSaved,
              category: data.reportCategory || categoryToPersist,
            }
          : prev,
      );
      toast.success(
        nextSaved ? "Idea saved to My Stuff." : "Idea removed from saved.",
      );
    } catch (error) {
      console.error("Error updating report:", error);
      toast.error("Unable to update report.");
    } finally {
      setIsSaving(false);
    }
  }

  const getAgentPromptInput = () => {
    if (!currentPain || !reportData) return null;
    return {
      reportId: reportData.reportId,
      reportTitle: reportData.title,
      reportCategory: reportData.category,
      reportDate: reportData.date,
      miningDepth: reportData.miningDepth,
      timeWindowLabel: reportData.timeWindowLabel,
      ideaTitle: deriveIdeaTitle(currentPain),
      customer: deriveCustomer(currentPain),
      market: deriveMarket(currentPain, selectedCategory),
      pricing: derivePricing(currentPain),
      competitor: deriveCompetition(currentPain),
      difficultyLabel: deriveDifficultyLabel(currentPain.difficulty),
      year1ARR: deriveYear1ARR(currentPain),
      revenueCeiling: deriveRevenueCeiling(currentPain),
      validationScore: deriveScore(currentPain),
      whyNow: deriveWhyNowSection(currentPain),
      pain: currentPain,
    };
  };

  const generateAgentPrompt = () => {
    const input = getAgentPromptInput();
    return input ? buildAgentPrompt(input) : "";
  };

  const handleCopyAgentPrompt = () => {
    const prompt = generateAgentPrompt();
    if (!prompt) return;
    navigator.clipboard.writeText(prompt);
    setAgentPromptCopied(true);
    toast.success("Agent Prompt copied to clipboard!");
    trackFunnelEvent("spec_copied", {
      reportId: reportData?.reportId ?? id,
      idea: currentPain ? deriveIdeaTitle(currentPain) : "unknown",
    });
    setTimeout(() => setAgentPromptCopied(false), 2000);
  };

  const handleDownloadAgentPrompt = () => {
    const prompt = generateAgentPrompt();
    if (!prompt || !currentPain) return;
    const slug =
      deriveIdeaTitle(currentPain)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48) || "idea";
    trackFunnelEvent("spec_downloaded", {
      reportId: reportData?.reportId ?? id,
      idea: deriveIdeaTitle(currentPain),
    });
    const blob = new Blob([prompt], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug}-build-spec.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Build spec downloaded.");
  };

  const handleExportReport = (format: "csv" | "json") => {
    if (!reportData) return;
    const payload = {
      reportId: reportData.reportId,
      title: reportData.title,
      date: reportData.date,
      category: reportData.category,
      miningDepth: reportData.miningDepth ?? null,
      timeWindowLabel: reportData.timeWindowLabel ?? null,
      painPoints: reportData.topPainPoints,
    };
    const content =
      format === "csv" ? buildReportCsv(payload) : buildReportJson(payload);
    const blob = new Blob([content], {
      type:
        format === "csv"
          ? "text/csv;charset=utf-8"
          : "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = buildReportExportFilename(payload, format);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success(`Report exported as ${format.toUpperCase()}.`);
  };

  const handleExportToNotion = async () => {
    if (!reportData || isExportingNotion) return;
    setIsExportingNotion(true);
    setNotionNotice(null);
    try {
      const response = await fetch("/api/export/notion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: reportData.reportId }),
      });
      let payload: { url?: string; message?: string; error?: string } | null =
        null;
      try {
        payload = (await response.json()) as {
          url?: string;
          message?: string;
          error?: string;
        };
      } catch {
        payload = null;
      }
      if (!response.ok) {
        throw new Error(
          payload?.message || payload?.error || "Unable to export to Notion.",
        );
      }
      if (!payload?.url) {
        throw new Error("Notion did not return a page link.");
      }
      setNotionNotice({ type: "success", url: payload.url });
      toast.success("Report exported to Notion.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to export to Notion.";
      setNotionNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setIsExportingNotion(false);
    }
  };

  if (isLoading) {
    return <ReportDetailSkeleton />;
  }

  if (!reportData) {
    return (
      <div className="w-full px-4 py-10 sm:px-10">
        <EmptyState
          title="Idea Report Not Found"
          description="The requested idea archive could not be retrieved or has been removed."
          actionLabel="Browse All Reports"
          actionHref="/dashboard/reports"
          secondaryActionLabel="Start New Scan"
          secondaryActionHref="/dashboard/search"
          icon="reports"
          variant="hero"
        />
      </div>
    );
  }

  const reportIsEmpty = (reportData.topPainPoints?.length ?? 0) === 0;
  const hasActiveFilters =
    intensityFilterApplied !== "all" || sentimentFilterApplied !== "all";
  const scanDiagnostics: ScanDiagnostics = reportData.scanDiagnostics ?? {
    keyword: reportData.title,
    subreddits: [],
    status: "completed",
    postsFetched: 0,
    postsMatched: 0,
    postsSkipped: 0,
    commentsFetched: 0,
    creditRefunded: false,
  };

  // Derived values for active idea
  const ideaTitle = currentPain ? deriveIdeaTitle(currentPain) : "";
  const customer = currentPain ? deriveCustomer(currentPain) : "";
  const market = currentPain ? deriveMarket(currentPain, selectedCategory) : "";
  const revenueCeiling = currentPain ? deriveRevenueCeiling(currentPain) : "";
  const competition = currentPain ? deriveCompetition(currentPain) : "";
  const demand = currentPain ? deriveDemand(currentPain) : "";
  const pricing = currentPain ? derivePricing(currentPain) : "";
  const year1ARR = currentPain ? deriveYear1ARR(currentPain) : "";
  const difficultyLabel = currentPain
    ? deriveDifficultyLabel(currentPain.difficulty)
    : "Moderate";
  const whyNow = currentPain
    ? deriveWhyNowSection(currentPain)
    : { headline: "", paragraphs: [] };
  const narrativeParagraphs = currentPain
    ? formatNarrativeIdea(currentPain)
    : [];

  const scoreFormatted = currentPain ? deriveScore(currentPain) : "7.3";

  const uniqueSubreddits = currentPain
    ? Array.from(
        new Set(
          currentPain.subreddits.map((sub) => sub.trim().replace(/^r\//i, "")),
        ),
      ).filter(Boolean)
    : [];

  const blueprintSteps = currentPain
    ? [
        `Single-purpose dashboard tailored for ${customer}`,
        `Automated workflow resolving "${currentPain.title}"`,
        `Direct displacement alternative to ${competition} at ${pricing}`,
      ]
    : [];

  const displayedParagraphs = isDescriptionExpanded
    ? narrativeParagraphs
    : narrativeParagraphs.slice(0, 2);
  const subredditSummary = uniqueSubreddits
    .map((sub) => {
      const count = subredditMetadata[sub.toLowerCase()];
      return count ? `r/${sub} (${formatCompactCount(count)})` : `r/${sub}`;
    })
    .join(" · ");

  const mentionCount = currentPain ? Math.max(1, currentPain.mentions || 1) : 1;
  const demandUnit =
    mentionCount >= 100 ? "thread signals" : "verified mentions";
  const budgetPartition = partitionBudgetSignals(
    currentPain?.budgetSignals ?? [],
  );
  const budgetSignalGroups = [
    {
      key: "actual",
      title: "Actual spending",
      description: "Counted in the annual spend estimate.",
      isActual: true,
      signals: budgetPartition.actualSpend,
    },
    {
      key: "hypothetical",
      title: "Hypothetical budgets",
      description: "Stated willingness to pay. Not counted in TAM.",
      isActual: false,
      signals: budgetPartition.hypothetical,
    },
  ].filter((group) => group.signals.length > 0);

  const agentPromptInput = agentModalOpen ? getAgentPromptInput() : null;
  const agentPromptDetails = agentPromptInput
    ? buildAgentPromptDetails(agentPromptInput)
    : null;
  const agentPromptText = agentPromptDetails?.prompt ?? "";
  const agentBlueprintLabel = agentPromptDetails?.blueprint.label ?? "";
  const agentPromptWordCount = agentPromptText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const agentPromptTokenEstimate = Math.ceil(agentPromptText.length / 4);

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Plan Dialog */}
      <Dialog open={planDialogOpen} onOpenChange={setPlanDialogOpen}>
        <DialogContent className="max-w-md border border-neutral-200 bg-white text-neutral-900">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-medium tracking-tight">
              Plan Upgrade Required
            </DialogTitle>
            <DialogDescription className="text-sm text-neutral-500">
              {planDialogMessage}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2 sm:gap-2">
            <button
              type="button"
              onClick={() => setPlanDialogOpen(false)}
              className={cn(secondaryBtn, "px-3.5 py-1.5 text-xs")}
            >
              Cancel
            </button>
            <Link
              href="/dashboard/billing"
              onClick={() =>
                trackFunnelEvent("upgrade_clicked", {
                  location: "report_plan_dialog",
                })
              }
              className={cn(primaryBtn, "px-3.5 py-1.5 text-xs")}
            >
              Upgrade Plan
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Build with Agent Modal */}
      <Dialog open={agentModalOpen} onOpenChange={setAgentModalOpen}>
        <DialogContent className="border border-neutral-200 bg-white text-neutral-900 sm:max-w-3xl">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  iconTile,
                  "size-8 rounded-lg bg-orange-400 text-neutral-900",
                )}
              >
                <Zap className="size-4" strokeWidth={2.5} />
              </span>
              <DialogTitle className="font-display text-lg font-medium tracking-tight">
                Build &quot;{ideaTitle}&quot; with AI Agent
              </DialogTitle>
            </div>
            <DialogDescription className="pt-1 text-sm text-neutral-500">
              Paste this build specification into Cursor, Claude, ChatGPT, or
              any AI coding assistant. It is tailored to this idea with its own
              core object, workflow, features, templates, routes, schema,
              prompts, tests, and acceptance criteria.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Build spec
                </span>
                <span className="text-neutral-300">·</span>
                <span className="font-mono text-[11px] text-neutral-500">
                  {agentPromptWordCount.toLocaleString("en-US")} words · ~
                  {agentPromptTokenEstimate.toLocaleString("en-US")} tokens
                </span>
                {agentBlueprintLabel ? (
                  <>
                    <span className="text-neutral-300">·</span>
                    <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.08em] text-neutral-600 uppercase">
                      {agentBlueprintLabel}
                    </span>
                  </>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadAgentPrompt}
                  className={cn(secondaryBtn, "px-3 py-1.5 text-xs")}
                >
                  <Download className="size-3.5" />
                  <span>Download .md</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyAgentPrompt}
                  className={cn(primaryBtn, "px-3 py-1.5 text-xs")}
                >
                  {agentPromptCopied ? (
                    <>
                      <Check className="size-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <pre
              tabIndex={0}
              aria-label="Agent build specification"
              className="max-h-[52vh] min-h-[240px] overflow-y-auto rounded-xl border border-neutral-800 bg-neutral-900 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-neutral-200 selection:bg-orange-500/30 focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:outline-none"
            >
              {agentPromptText}
            </pre>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <button
              type="button"
              onClick={() => setAgentModalOpen(false)}
              className={cn(secondaryBtn, "px-3.5 py-1.5 text-xs")}
            >
              Close
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Page Header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="flex items-center gap-1.5 text-xs text-neutral-500">
              <Link
                href="/dashboard/reports"
                className="inline-flex items-center gap-1 font-medium transition-colors hover:text-[#c2410c]"
              >
                <ChevronLeft className="size-3.5" />
                Research Dossiers
              </Link>
            </nav>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleExportReport("csv")}
                className={cn(secondaryBtn, "px-3 py-1.5 text-xs")}
              >
                <Download className="size-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => handleExportReport("json")}
                className={cn(secondaryBtn, "px-3 py-1.5 text-xs")}
              >
                <Download className="size-3.5" />
                <span>Export JSON</span>
              </button>
              {!reportData.isDemo && (
                <button
                  type="button"
                  onClick={handleExportToNotion}
                  disabled={isExportingNotion}
                  className={cn(
                    secondaryBtn,
                    "px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  <ExternalLink className="size-3.5" />
                  <span>
                    {isExportingNotion ? "Exporting..." : "Export to Notion"}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSaveToggle(!reportData.saved)}
                disabled={isSaving}
                className={cn(
                  secondaryBtn,
                  "px-3.5 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50",
                )}
              >
                <Bookmark
                  className={cn("size-3.5", reportData.saved && "fill-current")}
                />
                <span>{reportData.saved ? "Saved" : "Bookmark"}</span>
              </button>
              {notionNotice && (
                <div className="flex w-full flex-wrap items-center justify-end gap-2 text-xs">
                  {notionNotice.type === "success" ? (
                    <a
                      href={notionNotice.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#c2410c] underline decoration-orange-300 underline-offset-4 transition-colors hover:text-[#9a3412]"
                    >
                      Open Notion page
                      <ExternalLink className="size-3.5" />
                    </a>
                  ) : (
                    <p role="alert" className="text-rose-700">
                      {notionNotice.message}{" "}
                      <Link
                        href="/dashboard/settings#settings-integrations"
                        className="font-medium underline underline-offset-2"
                      >
                        Open Settings
                      </Link>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 max-w-3xl sm:mt-10">
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
                <Radar className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                {reportData.category}
              </span>
            </div>

            <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
              {reportData.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm text-neutral-500">
              <span>{reportData.date}</span>
              {reportData.miningDepth ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-neutral-600">
                  <span className="size-1.5 rounded-full bg-[#c2410c]" />
                  {reportData.miningDepth} scan
                </span>
              ) : null}
              {reportData.timeWindowLabel ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-neutral-600">
                  <Clock className="size-3.5 text-neutral-500" />
                  {reportData.timeWindowLabel}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {/* Idea switcher strip */}
      {!reportIsEmpty && (
        <section className="border-y border-[#e5e5e5] bg-neutral-50">
          <div className="px-4 py-4 sm:px-10 sm:py-5">
            <div className="flex items-center gap-3">
              <span className="hidden shrink-0 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase sm:block">
                Ideas
              </span>

              <div
                ref={ideaListRef}
                role="tablist"
                aria-label="Report ideas"
                className="scrollbar-none relative flex min-w-0 flex-1 items-center gap-2 overflow-x-auto"
              >
                {filteredPainPoints.map((p, idx) => {
                  const active = idx === currentPainIndex;
                  const pScore = deriveScore(p);

                  return (
                    <button
                      key={p.id}
                      ref={active ? activeIdeaRef : undefined}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setSelectedPainIndex(idx);
                        setIsDescriptionExpanded(false);
                      }}
                      className={cn(
                        "group flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                        active
                          ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                          : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-4 items-center justify-center rounded-sm border border-black/5 text-[9px] font-bold drop-shadow-sm transition-transform group-hover:scale-110",
                          active
                            ? "bg-orange-400 text-neutral-900"
                            : "bg-neutral-200 text-neutral-700",
                        )}
                      >
                        {idx + 1}
                      </span>
                      <span className="max-w-[140px] truncate">
                        {deriveIdeaTitle(p)}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-neutral-500">
                        ★ {pScore}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center gap-1 border-l border-neutral-200 pl-3">
                <button
                  type="button"
                  onClick={handlePrevIdea}
                  disabled={currentPainIndex === 0}
                  className="cursor-pointer rounded-lg border border-neutral-200 bg-white p-1.5 text-neutral-600 shadow-xs transition-colors hover:border-neutral-400 disabled:cursor-not-allowed disabled:opacity-30"
                  title="Previous idea (Left Arrow)"
                  aria-label="Previous idea"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <span className="px-1 font-mono text-xs font-medium text-neutral-500 tabular-nums">
                  {filteredPainPoints.length > 0
                    ? `${currentPainIndex + 1}/${filteredPainPoints.length}`
                    : "0/0"}
                </span>
                <button
                  type="button"
                  onClick={handleNextIdea}
                  disabled={currentPainIndex >= filteredPainPoints.length - 1}
                  className="cursor-pointer rounded-lg border border-neutral-200 bg-white p-1.5 text-neutral-600 shadow-xs transition-colors hover:border-neutral-400 disabled:cursor-not-allowed disabled:opacity-30"
                  title="Next idea (Right Arrow)"
                  aria-label="Next idea"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-200 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Intensity
                </span>
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "high", label: "High 8+" },
                    { id: "medium", label: "Medium 5+" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={intensityFilterApplied === opt.id}
                    onClick={() => {
                      setIntensityFilterApplied(opt.id);
                      setSelectedPainIndex(0);
                      setIsDescriptionExpanded(false);
                    }}
                    className={cn(
                      "flex cursor-pointer items-center rounded-lg border px-2.5 py-1.5 text-xs leading-none font-medium whitespace-nowrap transition-colors duration-150",
                      intensityFilterApplied === opt.id
                        ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                        : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Sentiment
                </span>
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "frustrated", label: "Frustrated" },
                    { id: "neutral", label: "Neutral" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={sentimentFilterApplied === opt.id}
                    onClick={() => {
                      setSentimentFilterApplied(opt.id);
                      setSelectedPainIndex(0);
                      setIsDescriptionExpanded(false);
                    }}
                    className={cn(
                      "flex cursor-pointer items-center rounded-lg border px-2.5 py-1.5 text-xs leading-none font-medium whitespace-nowrap transition-colors duration-150",
                      sentimentFilterApplied === opt.id
                        ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                        : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="px-4 py-10 sm:px-10 sm:py-14">
        {reportIsEmpty ? (
          <EmptyScanReport
            reportId={reportData.reportId}
            diagnostics={scanDiagnostics}
            evidence={reportData.communityEvidence ?? []}
            timeWindowLabel={reportData.timeWindowLabel}
          />
        ) : (
          <>
            {/* Empty filter state */}
            {filteredPainPoints.length === 0 ? (
              <div className="flex flex-col items-center rounded-xl border border-neutral-200 bg-white px-6 py-16 text-center shadow-xs">
                <span
                  className={cn(
                    iconTile,
                    "size-6 rounded-md bg-orange-400 text-neutral-900",
                  )}
                >
                  <Filter className="size-3.5" strokeWidth={2.5} />
                </span>
                <h2 className="font-display mt-4 text-2xl leading-[1.2] font-medium text-neutral-900">
                  No ideas match these filters
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
                  Try a wider intensity or sentiment range to see more ideas
                  from this report.
                </p>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIntensityFilterApplied("all");
                      setSentimentFilterApplied("all");
                      setSelectedPainIndex(0);
                      setIsDescriptionExpanded(false);
                    }}
                    className={cn(secondaryBtn, "mt-6")}
                  >
                    <RotateCcw className="size-4" />
                    <span>Clear filters</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* Main dossier */}
            {currentPain && (
              <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-12">
                {/* Main column */}
                <div className="min-w-0">
                  {/* Idea hero */}
                  <section>
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              iconTile,
                              "bg-orange-400 text-neutral-900",
                            )}
                          >
                            <Sparkles className="size-2.5" strokeWidth={2.5} />
                          </span>
                          <span className="text-xs font-medium text-neutral-600">
                            Idea {currentPainIndex + 1} of{" "}
                            {filteredPainPoints.length}
                          </span>
                        </div>

                        <h2 className="font-display mt-3 max-w-2xl text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl">
                          {ideaTitle}
                        </h2>

                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-500">
                          {currentPain.sentiment ? (
                            <span className="inline-flex items-center gap-1.5 text-neutral-600">
                              <span className="size-1.5 rounded-full bg-[#c2410c]" />
                              <span className="capitalize">
                                {currentPain.sentiment}
                              </span>
                            </span>
                          ) : null}
                          <MetricTooltip metric="urgency">
                            <span className="inline-flex items-center gap-1.5">
                              Urgency {currentPain.urgency || 7}/10
                            </span>
                          </MetricTooltip>
                          {subredditSummary ? (
                            <span className="min-w-0">{subredditSummary}</span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:w-[188px]">
                        <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                          Validation score
                        </span>
                        <MetricTooltip metric="validationScore">
                          <span className="font-mono text-[40px] leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
                            {scoreFormatted}
                            <span className="text-sm font-normal tracking-normal text-neutral-500">
                              /10
                            </span>
                          </span>
                        </MetricTooltip>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-neutral-200 ring-inset">
                          <div
                            className="h-full rounded-full bg-[#c2410c]"
                            style={{
                              width: `${Math.min(100, Math.max(0, Number(scoreFormatted) * 10))}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setAgentModalOpen(true)}
                        className={cn(primaryBtn, "h-10 px-5 text-sm")}
                      >
                        <Sparkles className="size-4" />
                        <span>Build this with your agent</span>
                        <ArrowRight className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyAgentPrompt}
                        className={cn(secondaryBtn, "h-10 px-5 text-sm")}
                      >
                        {agentPromptCopied ? (
                          <>
                            <Check className="size-4 text-[#1c6b30]" />
                            <span className="text-[#1c6b30]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-4" />
                            <span>Copy Spec</span>
                          </>
                        )}
                      </button>
                    </div>
                  </section>

                  {/* The idea */}
                  <section className="mt-10 border-t border-neutral-200 pt-8 sm:mt-12 sm:pt-10">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(iconTile, "bg-blue-400 text-blue-900")}
                      >
                        <Lightbulb className="size-2.5" strokeWidth={2.5} />
                      </span>
                      <span className="text-xs font-medium text-neutral-600">
                        Opportunity brief
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                      The idea
                    </h3>
                    <div className="mt-4 space-y-4 text-base leading-relaxed text-pretty text-neutral-600 sm:text-lg sm:leading-relaxed">
                      {displayedParagraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                      {narrativeParagraphs.length > 2 &&
                        !isDescriptionExpanded && (
                          <button
                            type="button"
                            onClick={() => setIsDescriptionExpanded(true)}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
                          >
                            Keep reading →
                          </button>
                        )}
                      {isDescriptionExpanded &&
                        narrativeParagraphs.length > 2 && (
                          <button
                            type="button"
                            onClick={() => setIsDescriptionExpanded(false)}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
                          >
                            Show less ↑
                          </button>
                        )}
                    </div>
                  </section>

                  {/* Key facts */}
                  <section
                    aria-label="Key facts"
                    className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-neutral-200 py-6 sm:mt-10 sm:grid-cols-4"
                  >
                    {[
                      { label: "Customer", value: customer },
                      { label: "Market", value: market },
                      { label: "Revenue ceiling", value: revenueCeiling },
                      { label: "Competition", value: competition },
                    ].map((fact) => (
                      <div key={fact.label}>
                        <span className="block font-mono text-[11px] leading-none tracking-[0.12em] text-neutral-500 uppercase">
                          {fact.label}
                        </span>
                        <p className="mt-2.5 text-sm leading-snug font-medium text-neutral-900">
                          {fact.value}
                        </p>
                      </div>
                    ))}
                  </section>

                  {/* Signal metrics */}
                  <section
                    aria-label="Signal metrics"
                    className="grid grid-cols-1 gap-4 pt-8 sm:grid-cols-2 sm:pt-10"
                  >
                    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                      <div className="flex items-start justify-between gap-3">
                        <MetricTooltip
                          metric="marketMaturity"
                          title="Solution Demand"
                          explanation="Calculated demand score based on search velocity, user complaints, and alternative queries."
                        >
                          <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                            Solution demand
                          </span>
                        </MetricTooltip>
                        <span
                          className={cn(
                            iconTile,
                            "size-8 rounded-lg bg-blue-400 text-blue-900",
                          )}
                        >
                          <TrendingUp className="size-4" strokeWidth={2.5} />
                        </span>
                      </div>
                      <p className="mt-4 font-mono text-[26px] leading-[1.05] font-medium tracking-[-0.03em] text-[#c2410c]">
                        {mentionCount}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                        {demandUnit}
                        {uniqueSubreddits.length > 0
                          ? ` across ${uniqueSubreddits.length} ${
                              uniqueSubreddits.length === 1
                                ? "community"
                                : "communities"
                            }`
                          : ""}
                      </p>
                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                      <div className="flex items-start justify-between gap-3">
                        <MetricTooltip metric="painIntensity">
                          <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                            Pain
                          </span>
                        </MetricTooltip>
                        <span
                          className={cn(
                            iconTile,
                            "size-8 rounded-lg bg-orange-400 text-neutral-900",
                          )}
                        >
                          <Activity className="size-4" strokeWidth={2.5} />
                        </span>
                      </div>
                      <p className="mt-4 font-mono text-[26px] leading-[1.05] font-medium tracking-[-0.03em] text-[#c2410c]">
                        {currentPain.intensity}
                        <span className="text-sm font-normal tracking-normal text-neutral-500">
                          /10
                        </span>
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                        r/
                        {currentPain.subreddits[0]?.replace(/^r\//i, "") ||
                          "reddit"}{" "}
                        and {currentPain.mentions} more feel it
                      </p>
                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                      <div className="flex items-start justify-between gap-3">
                        <MetricTooltip
                          metric="urgency"
                          title="Market Timing"
                          explanation="Why the window is open now: AI turn latencies, API cost drops, and incumbent bloat."
                        >
                          <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                            Timing
                          </span>
                        </MetricTooltip>
                        <span
                          className={cn(
                            iconTile,
                            "size-8 rounded-lg bg-green-400 text-green-900",
                          )}
                        >
                          <Clock className="size-4" strokeWidth={2.5} />
                        </span>
                      </div>
                      <p className="mt-4 font-mono text-[26px] leading-[1.05] font-medium tracking-[-0.03em] text-[#c2410c]">
                        {currentPain.maturity ?? 8}
                        <span className="text-sm font-normal tracking-normal text-neutral-500">
                          /10
                        </span>
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                        Why the window is open now
                      </p>
                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                      <div className="flex items-start justify-between gap-3">
                        <MetricTooltip
                          metric="monetization"
                          title="Year 1 ARR Potential"
                          explanation="Estimated ARR range reachable in year 1 with focused execution and modern pricing."
                        >
                          <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                            Year 1, done right
                          </span>
                        </MetricTooltip>
                        <span
                          className={cn(
                            iconTile,
                            "size-8 rounded-lg bg-purple-400 text-purple-900",
                          )}
                        >
                          <CircleDollarSign
                            className="size-4"
                            strokeWidth={2.5}
                          />
                        </span>
                      </div>
                      <p className="mt-4 font-mono text-[26px] leading-[1.05] font-medium tracking-[-0.03em] text-[#c2410c]">
                        {year1ARR}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                        Ceiling{" "}
                        <span className="font-medium text-[#1c6b30]">
                          {revenueCeiling}
                        </span>
                      </p>
                    </div>
                  </section>

                  {/* Why now */}
                  <section className="mt-8 border-t border-neutral-200 pt-8 sm:mt-10 sm:pt-10">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          iconTile,
                          "bg-orange-400 text-neutral-900",
                        )}
                      >
                        <Flame className="size-2.5" strokeWidth={2.5} />
                      </span>
                      <span className="text-xs font-medium text-neutral-600">
                        Market timing
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-pretty text-neutral-900 sm:text-3xl">
                      {whyNow.headline}
                    </h3>
                    <div className="mt-4 space-y-3 text-base leading-relaxed text-neutral-500">
                      {whyNow.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </section>

                  {/* Community voices */}
                  <section className="mt-8 border-t border-neutral-200 pt-8 sm:mt-10 sm:pt-10">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          iconTile,
                          "bg-purple-400 text-purple-900",
                        )}
                      >
                        <Quote className="size-2.5" strokeWidth={2.5} />
                      </span>
                      <span className="text-xs font-medium text-neutral-600">
                        Verified evidence
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                        Community voices
                      </h3>
                      {currentPain.postUrl ? (
                        <a
                          href={currentPain.postUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
                        >
                          View Reddit thread
                          <ExternalLink className="size-3.5" />
                        </a>
                      ) : null}
                    </div>

                    <div className="mt-6 space-y-4">
                      {currentPain.communityVoices.map((voice, idx) => {
                        const voiceUrl =
                          safeRedditHref(
                            currentPain.communityVoiceUrls?.[idx],
                          ) || resolveCommunityVoiceUrl(currentPain, voice);
                        const cardClass =
                          "block rounded-xl border border-neutral-200 bg-white p-5 shadow-xs";
                        const cardBody = (
                          <>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3.5">
                              <div className="flex items-center gap-1.5 text-xs">
                                <span className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-neutral-600">
                                  r/
                                  {currentPain.subreddits.length > 0
                                    ? currentPain.subreddits[
                                        idx % currentPain.subreddits.length
                                      ]?.replace(/^r\//i, "") || "reddit"
                                    : "reddit"}
                                </span>
                                <span className="text-neutral-300">·</span>
                                <span className="text-neutral-500">
                                  Verified community quote
                                </span>
                              </div>
                              {voiceUrl ? (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600">
                                  View comment
                                  <ExternalLink className="size-3" />
                                </span>
                              ) : null}
                            </div>
                            <p className="text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                              &ldquo;{voice}&rdquo;
                            </p>
                          </>
                        );
                        return voiceUrl ? (
                          <a
                            key={idx}
                            href={voiceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              cardClass,
                              "transition-colors hover:border-neutral-400",
                            )}
                          >
                            {cardBody}
                          </a>
                        ) : (
                          <article key={idx} className={cardClass}>
                            {cardBody}
                          </article>
                        );
                      })}
                    </div>
                  </section>

                  {/* Willingness to pay */}
                  {currentPain.hasWillingnessToPay &&
                    currentPain.budgetSignals &&
                    currentPain.budgetSignals.length > 0 && (
                      <section className="mt-8 border-t border-neutral-200 pt-8 sm:mt-10 sm:pt-10">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              iconTile,
                              "bg-green-400 text-green-900",
                            )}
                          >
                            <DollarSign
                              className="size-2.5"
                              strokeWidth={2.5}
                            />
                          </span>
                          <span className="text-xs font-medium text-neutral-600">
                            Buyer budgets
                          </span>
                        </div>
                        <h3 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                          Willingness to pay signals
                        </h3>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-500">
                          Actual spending is money people already pay, or a
                          budget they have committed. Hypothetical budgets are
                          what people say they would pay. Hypothetical budgets
                          do not count toward the market estimate.
                        </p>
                        <div className="mt-6 space-y-8">
                          {budgetSignalGroups.map((group) => (
                            <div key={group.key}>
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                <h4 className="text-sm font-medium text-neutral-900">
                                  {group.title} ({group.signals.length})
                                </h4>
                                <span className="text-xs text-neutral-500">
                                  {group.description}
                                </span>
                              </div>
                              <div className="mt-3 space-y-4">
                                {group.signals.map((signal, sIdx) => (
                                  <article
                                    key={sIdx}
                                    className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs"
                                  >
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3.5">
                                      <span className="text-xs font-medium text-neutral-900 capitalize">
                                        {signal.source} signal
                                      </span>
                                      {group.isActual ? (
                                        signal.annualizedMidpointUsd ? (
                                          <span className="rounded-md bg-[#e8f5ec] px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-[#1c6e30]">
                                            $
                                            {signal.annualizedMidpointUsd.toLocaleString()}{" "}
                                            annualized value
                                          </span>
                                        ) : null
                                      ) : (
                                        <span className="rounded-md bg-neutral-100 px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-neutral-600">
                                          Not counted in TAM
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                                      &ldquo;{signal.quote}&rdquo;
                                    </p>
                                  </article>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                  {/* Buyer language */}
                  {currentPain.userLanguage && (
                    <section className="mt-8 border-t border-neutral-200 pt-8 sm:mt-10 sm:pt-10">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(iconTile, "bg-blue-400 text-blue-900")}
                        >
                          <MessageSquare
                            className="size-2.5"
                            strokeWidth={2.5}
                          />
                        </span>
                        <span className="text-xs font-medium text-neutral-600">
                          Messaging
                        </span>
                      </div>
                      <h3 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                        Natural buyer language &amp; copy angles
                      </h3>
                      <p className="mt-4 text-base leading-relaxed text-neutral-500">
                        {currentPain.userLanguage.overview}
                      </p>
                      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {currentPain.userLanguage.sections.map((sec, sIdx) => (
                          <div
                            key={sIdx}
                            className="rounded-xl border border-neutral-200 bg-neutral-50 p-5"
                          >
                            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                              {sec.label}
                            </span>
                            <ul className="mt-3 space-y-2">
                              {sec.examples.map((ex, eIdx) => (
                                <li
                                  key={eIdx}
                                  className="text-sm leading-relaxed text-neutral-600"
                                >
                                  &ldquo;{ex}&rdquo;
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* Sticky rail */}
                <aside className="space-y-5 xl:sticky xl:top-20">
                  <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                    <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                      At a glance
                    </span>
                    <div className="mt-4 divide-y divide-neutral-200">
                      <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
                        <MetricTooltip
                          metric="marketMaturity"
                          title="Solution Demand"
                          explanation="Calculated demand score based on search velocity, user complaints, and alternative queries."
                        >
                          <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                            Solution demand
                          </span>
                        </MetricTooltip>
                        <span className="max-w-[140px] text-right text-sm leading-snug font-medium text-neutral-900">
                          {demand}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3">
                        <MetricTooltip metric="willingnessToPay">
                          <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                            Pricing
                          </span>
                        </MetricTooltip>
                        <span className="text-right text-sm font-medium text-neutral-900">
                          {pricing}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3">
                        <MetricTooltip metric="difficulty">
                          <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                            Difficulty
                          </span>
                        </MetricTooltip>
                        <span className="text-right text-sm font-medium text-neutral-900">
                          {difficultyLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
                        <MetricTooltip
                          metric="marketMaturity"
                          title="Incumbents & Competitors"
                          explanation="The existing alternatives and legacy solutions currently dominating the workflow."
                        >
                          <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-500 uppercase">
                            Up against
                          </span>
                        </MetricTooltip>
                        <span
                          className="max-w-[140px] truncate text-right text-sm font-medium text-neutral-900"
                          title={competition}
                        >
                          {competition}
                        </span>
                      </div>
                    </div>
                  </section>

                  <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                    <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                      MVP blueprint
                    </span>
                    <h3 className="font-display mt-2 text-xl leading-snug font-medium text-neutral-900">
                      What to build
                    </h3>
                    <div className="mt-4 border-t border-neutral-200">
                      {blueprintSteps.map((step, idx) => (
                        <div
                          key={idx}
                          className="flex gap-3 border-b border-neutral-200 py-4 last:border-b-0 last:pb-0"
                        >
                          <span className="font-mono text-sm font-medium text-[#c2410c]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="text-sm leading-relaxed text-neutral-600">
                            {step}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </aside>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
