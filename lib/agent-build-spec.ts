import {
  buildAgentPromptDetails,
  type AgentPromptCompetitor,
  type AgentPromptInput,
  type AgentPromptPainPoint,
} from "@/lib/agent-prompt";
import {
  formatBudgetSignalAmount,
  normalizeBudgetSignals,
  pickPrimaryBudgetSignal,
} from "@/lib/budget-signals";

type Difficulty = AgentPromptPainPoint["difficulty"];

const DIFFICULTIES: Difficulty[] = [
  "weekend_project",
  "side_project",
  "startup_mvp",
  "vc_scale_moat",
];

export type AgentReportPainPoint = Omit<
  AgentPromptPainPoint,
  "difficulty" | "budgetSignals" | "cluster"
> & {
  id?: string;
  validationScore?: number;
  description: string;
  urgency: string;
  intensity: number;
  monetization: number;
  maturity: number;
  mentions: number;
  subreddits: string[];
  sentiment: string;
  communityVoices: string[];
  difficulty?: string;
  budgetSignals?: AgentPromptPainPoint["budgetSignals"];
  hasWillingnessToPay?: boolean;
  budgetSignalSummary?: string | null;
  cluster?: {
    id?: string;
    estimatedTamUsdAnnual?: number | null;
    budgetSignalCount?: number;
    competitorIntel?: AgentPromptCompetitor[] | null;
  } | null;
};

export type AgentReportPayload = {
  reportId: string;
  title: string;
  category?: string | null;
  date?: string | null;
  miningDepth?: string | null;
  timeWindowLabel?: string | null;
  topPainPoints?: AgentReportPainPoint[];
  [key: string]: unknown;
};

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

function deriveScore(pain: AgentReportPainPoint): string {
  return pain.validationScore
    ? (pain.validationScore / 10).toFixed(1)
    : (pain.intensity * 0.7 + (pain.monetization || 5) * 0.3).toFixed(1);
}

function deriveIdeaTitle(pain: AgentReportPainPoint): string {
  let title = pain.title.trim();
  title = title.replace(/^lack of\s+/i, "Automated ");
  title = title.replace(/^inability to\s+/i, "Instant ");
  title = title.replace(/^difficulty in\s+/i, "Streamlined ");
  if (title.length > 70) {
    title = title.slice(0, 67).trim() + "...";
  }
  return toTitleCase(title);
}

function deriveCustomer(pain: AgentReportPainPoint): string {
  if (pain.subreddits && pain.subreddits.length > 0) {
    const rawSub = pain.subreddits[0].replace(/^r\//i, "").toLowerCase();
    if (SUBREDDIT_PERSONA_MAP[rawSub]) {
      return SUBREDDIT_PERSONA_MAP[rawSub];
    }
    return `${toTitleCase(rawSub)} Practitioners & Teams`;
  }
  return "Operators & Specialized Teams";
}

function deriveMarket(
  pain: AgentReportPainPoint,
  reportCategory?: string | null,
): string {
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

function deriveRevenueCeiling(pain: AgentReportPainPoint): string {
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

function deriveCompetition(pain: AgentReportPainPoint): string {
  if (pain.triedSolutions && pain.triedSolutions.length > 0) {
    const filtered = pain.triedSolutions.filter(
      (solution) =>
        solution &&
        !solution.toLowerCase().includes("none") &&
        !solution.toLowerCase().includes("n/a"),
    );
    if (filtered.length > 0) {
      return filtered.slice(0, 2).join(" & ");
    }
  }
  if (
    pain.cluster?.competitorIntel &&
    pain.cluster.competitorIntel.length > 0
  ) {
    return pain.cluster.competitorIntel
      .map((competitor) => competitor.name)
      .slice(0, 2)
      .join(" & ");
  }
  return "Manual Workarounds & Ad-hoc Scripts";
}

function derivePricing(pain: AgentReportPainPoint): string {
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

function deriveYear1ARR(pain: AgentReportPainPoint): string {
  const mon = pain.monetization || 6;
  if (mon >= 8) return "$120K-$250K ARR";
  if (mon >= 6) return "$60K-$120K ARR";
  return "$30K-$75K ARR";
}

function deriveDifficultyLabel(difficulty: Difficulty): string {
  const map: Record<Difficulty, string> = {
    weekend_project: "Easy",
    side_project: "Moderate",
    startup_mvp: "Medium",
    vc_scale_moat: "Complex",
  };
  return map[difficulty] || "Moderate";
}

function deriveWhyNowSection(pain: AgentReportPainPoint): {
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

  const rawUrgency = String(pain.urgency ?? "").trim();
  const urgencyPhrase = !rawUrgency
    ? "(urgency rating unavailable)"
    : /^\d+(\.\d+)?$/.test(rawUrgency)
      ? `(rated ${rawUrgency}/10)`
      : `(rated ${rawUrgency})`;

  const paragraphs = [
    `Community sentiment across ${cleanSub} indicates an inflection point. Users are increasingly vocal about the limitations of existing approaches like ${competitor}, where dissatisfaction and urgency ${urgencyPhrase} are driving active search for modern alternatives.`,
    `Modern developer tooling and API integrations now make it feasible to build a hyper-focused micro-SaaS in weeks rather than months. Lightweight architectures can deliver 10x faster setup and superior UX compared to legacy incumbents with bloated feature sets.`,
    `With strong willingness-to-pay indicators in the ${pricing} bracket, ${customer.toLowerCase()} are eager to adopt dedicated utilities that deliver fast, measurable workflow improvements.`,
  ];

  return { headline, paragraphs };
}

export function normalizeAgentPainPoint(
  pain: AgentReportPainPoint,
): AgentPromptPainPoint {
  const difficulty = DIFFICULTIES.includes(pain.difficulty as Difficulty)
    ? (pain.difficulty as Difficulty)
    : "side_project";

  return {
    ...pain,
    communityVoices: pain.communityVoices ?? [],
    subreddits: pain.subreddits ?? [],
    evidenceQuotes: pain.evidenceQuotes ?? [],
    counterEvidence: pain.counterEvidence ?? [],
    difficulty,
    budgetSignals: normalizeBudgetSignals(pain.budgetSignals ?? []),
    hasWillingnessToPay: Boolean(pain.hasWillingnessToPay),
    budgetSignalSummary: pain.budgetSignalSummary ?? null,
    cluster: pain.cluster
      ? {
          estimatedTamUsdAnnual: pain.cluster.estimatedTamUsdAnnual ?? null,
          budgetSignalCount: pain.cluster.budgetSignalCount ?? 0,
          competitorIntel: pain.cluster.competitorIntel ?? [],
        }
      : null,
  };
}

export function buildAgentPromptInputFromReport(
  report: AgentReportPayload,
  pain: AgentReportPainPoint,
): AgentPromptInput {
  const normalizedPain = normalizeAgentPainPoint(pain);
  const reportCategory = report.category || "Uncategorized";

  return {
    reportId: report.reportId,
    reportTitle: report.title || "Unknown Investigation",
    reportCategory,
    reportDate: report.date || "",
    miningDepth: report.miningDepth ?? undefined,
    timeWindowLabel: report.timeWindowLabel ?? undefined,
    ideaTitle: deriveIdeaTitle(pain),
    customer: deriveCustomer(pain),
    market: deriveMarket(pain, reportCategory),
    pricing: derivePricing(pain),
    competitor: deriveCompetition(pain),
    difficultyLabel: deriveDifficultyLabel(normalizedPain.difficulty),
    year1ARR: deriveYear1ARR(pain),
    revenueCeiling: deriveRevenueCeiling(pain),
    validationScore: deriveScore(pain),
    whyNow: deriveWhyNowSection(pain),
    pain: normalizedPain,
  };
}

export type AgentBuildSpec = {
  reportId: string;
  painPointId: string | null;
  ideaTitle: string;
  markdown: string;
  wordCount: number;
  blueprintLabel: string;
};

export class AgentBuildSpecError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "AgentBuildSpecError";
    this.code = code;
  }
}

export function buildAgentSpecFromReport(
  report: AgentReportPayload,
  options: { painPointId?: string; painPointIndex?: number } = {},
): AgentBuildSpec {
  const painPoints = report.topPainPoints ?? [];
  if (painPoints.length === 0) {
    throw new AgentBuildSpecError(
      "NO_PAIN_POINTS",
      "This report does not contain any pain points yet.",
    );
  }

  let pain: AgentReportPainPoint | undefined;
  if (options.painPointId) {
    pain = painPoints.find((point) => point.id === options.painPointId);
    if (!pain) {
      throw new AgentBuildSpecError(
        "PAIN_POINT_NOT_FOUND",
        "No pain point with that id exists in this report.",
      );
    }
  } else {
    const requestedIndex = options.painPointIndex ?? 0;
    if (
      !Number.isInteger(requestedIndex) ||
      requestedIndex < 0 ||
      requestedIndex >= painPoints.length
    ) {
      throw new AgentBuildSpecError(
        "PAIN_POINT_NOT_FOUND",
        `Pain point index must be between 0 and ${painPoints.length - 1}.`,
      );
    }
    pain = painPoints[requestedIndex];
  }

  const input = buildAgentPromptInputFromReport(report, pain);
  const details = buildAgentPromptDetails(input);
  const wordCount = details.prompt.trim().split(/\s+/).filter(Boolean).length;

  return {
    reportId: report.reportId,
    painPointId: pain.id ?? null,
    ideaTitle: input.ideaTitle,
    markdown: details.prompt,
    wordCount,
    blueprintLabel: details.blueprint.label,
  };
}
