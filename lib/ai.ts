import {
  normalizeBudgetSignals,
  type BudgetSignal,
  type BudgetCadence,
  type BudgetKind,
} from "@/lib/budget-signals";
import type { MiningDepth } from "@/lib/mining-presets";
import { str } from "@/lib/env";
import { logger } from "@/lib/logger";

// ---------------------------------------------------------------------------
// Model catalogue
// ---------------------------------------------------------------------------
export const AI_MODELS = {
  FREE: "google/gemini-2.0-flash-exp:free",
  GEMINI_FLASH: "google/gemini-2.5-flash",
  LLAMA_70B: "meta-llama/llama-3.3-70b-instruct:free",
  LLAMA_8B: "meta-llama/llama-3.1-8b-instruct:free",
  QWEN_72B: "qwen/qwen-2.5-72b-instruct:free",
  DEEPSEEK: "deepseek/deepseek-r1:free",
  DEEPSEEK_V3: "deepseek/deepseek-chat",
  GPT4O: "openai/gpt-4o",
  CLAUDE_SONNET: "anthropic/claude-3.5-sonnet",
  CLAUDE_HAIKU: "anthropic/claude-3.5-haiku",
} as const;

export type AiModelId = (typeof AI_MODELS)[keyof typeof AI_MODELS];

export const DEFAULT_AI_MODEL: AiModelId =
  (process.env.OPENROUTER_MODEL as AiModelId) || AI_MODELS.FREE;

export const DEFAULT_AI_TIMEOUT_MS = 45_000;

// ---------------------------------------------------------------------------
// OpenRouter API response shapes
// ---------------------------------------------------------------------------
export interface OpenRouterContentPart {
  type?: string;
  text?: string;
}

export interface OpenRouterMessage {
  role?: string;
  content?: string | OpenRouterContentPart[] | null;
}

export interface OpenRouterUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
}

export interface OpenRouterChoice {
  index?: number;
  message?: OpenRouterMessage;
  delta?: OpenRouterMessage;
  finish_reason?: string | null;
}

export interface OpenRouterApiError {
  message?: string;
  code?: number | string;
  type?: string;
}

export interface OpenRouterChatCompletionResponse {
  id?: string;
  model?: string;
  choices?: OpenRouterChoice[];
  usage?: OpenRouterUsage;
  error?: OpenRouterApiError;
}

export interface OpenRouterStreamChunk {
  id?: string;
  model?: string;
  choices?: Array<{
    index?: number;
    delta?: OpenRouterMessage;
    finish_reason?: string | null;
  }>;
  usage?: OpenRouterUsage;
  error?: OpenRouterApiError;
}

export interface OpenRouterChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OpenRouterResponseFormat {
  type: "json_object" | "json_schema";
  json_schema?: {
    name: string;
    strict?: boolean;
    schema: Record<string, unknown>;
  };
}

export interface OpenRouterChatCompletionRequest {
  model: string;
  messages: OpenRouterChatMessage[];
  stream?: boolean;
  response_format?: OpenRouterResponseFormat;
  temperature?: number;
}

// ---------------------------------------------------------------------------
// Structured output (JSON mode)
// ---------------------------------------------------------------------------
/** Models that reliably support OpenRouter `response_format: json_object`. */
export const JSON_MODE_MODELS: ReadonlySet<string> = new Set<string>([
  AI_MODELS.FREE,
  AI_MODELS.GEMINI_FLASH,
  AI_MODELS.DEEPSEEK_V3,
  AI_MODELS.GPT4O,
  AI_MODELS.CLAUDE_SONNET,
  AI_MODELS.CLAUDE_HAIKU,
]);

export function supportsJsonMode(model: string | AiModelId): boolean {
  if (process.env.OPENROUTER_DISABLE_JSON_MODE === "true") return false;
  return JSON_MODE_MODELS.has(model);
}

export function buildChatCompletionRequest(params: {
  model: string | AiModelId;
  systemPrompt: string;
  userPrompt: string;
  stream: boolean;
  jsonMode?: boolean;
}): OpenRouterChatCompletionRequest {
  const body: OpenRouterChatCompletionRequest = {
    model: params.model,
    messages: [
      { role: "system", content: params.systemPrompt },
      { role: "user", content: params.userPrompt },
    ],
  };
  if (params.stream) body.stream = true;
  const wantJsonMode = params.jsonMode ?? true;
  if (wantJsonMode && supportsJsonMode(params.model)) {
    body.response_format = { type: "json_object" };
  }
  return body;
}

/** Human-readable display label for each model, used in report metadata. */
export const AI_MODEL_LABELS: Record<AiModelId, string> = {
  [AI_MODELS.FREE]: "Gemini 2.0 Flash (Free)",
  [AI_MODELS.GEMINI_FLASH]: "Gemini 2.5 Flash",
  [AI_MODELS.LLAMA_70B]: "Llama 3.3 70B (Free)",
  [AI_MODELS.LLAMA_8B]: "Llama 3.1 8B (Free)",
  [AI_MODELS.QWEN_72B]: "Qwen 2.5 72B (Free)",
  [AI_MODELS.DEEPSEEK]: "DeepSeek R1 (Free)",
  [AI_MODELS.DEEPSEEK_V3]: "DeepSeek V3",
  [AI_MODELS.GPT4O]: "GPT-4o",
  [AI_MODELS.CLAUDE_SONNET]: "Claude 3.5 Sonnet",
  [AI_MODELS.CLAUDE_HAIKU]: "Claude 3.5 Haiku",
};

// ---------------------------------------------------------------------------
// Per-model cost rates (USD per 1 token)
// ---------------------------------------------------------------------------
const MODEL_COST_RATES: Record<AiModelId, { input: number; output: number }> = {
  [AI_MODELS.FREE]: { input: 0, output: 0 },
  [AI_MODELS.GEMINI_FLASH]: { input: 0.0000001, output: 0.0000004 },
  [AI_MODELS.LLAMA_70B]: { input: 0, output: 0 },
  [AI_MODELS.LLAMA_8B]: { input: 0, output: 0 },
  [AI_MODELS.QWEN_72B]: { input: 0, output: 0 },
  [AI_MODELS.DEEPSEEK]: { input: 0, output: 0 },
  [AI_MODELS.DEEPSEEK_V3]: { input: 0.00000014, output: 0.00000028 },
  [AI_MODELS.GPT4O]: { input: 0.0000025, output: 0.00001 },
  [AI_MODELS.CLAUDE_SONNET]: { input: 0.000003, output: 0.000015 },
  [AI_MODELS.CLAUDE_HAIKU]: { input: 0.0000008, output: 0.000004 },
};

export const CURRENT_EXTRACTION_SCHEMA_VERSION = 2;

/**
 * Ordered fallback model cascade sorted from high capability down to fast/cheap free models.
 */
export const FREE_MODELS_POOL: AiModelId[] = [
  "google/gemini-2.0-flash-exp:free" as AiModelId,
  "meta-llama/llama-3.3-70b-instruct:free" as AiModelId,
  "qwen/qwen-2.5-72b-instruct:free" as AiModelId,
  "meta-llama/llama-3.1-8b-instruct:free" as AiModelId,
  "deepseek/deepseek-r1:free" as AiModelId,
  "mistralai/mistral-7b-instruct:free" as AiModelId,
  "microsoft/phi-3-medium-128k-instruct:free" as AiModelId,
];

/**
 * Builds an ordered fallback model chain starting from the primary model and descending
 * through alternative high-capacity and fast free models.
 */
export function getFallbackModelChain(
  primaryModel: string | AiModelId,
): (string | AiModelId)[] {
  const chain: (string | AiModelId)[] = [primaryModel];
  for (const fallback of FREE_MODELS_POOL) {
    if (!chain.includes(fallback)) {
      chain.push(fallback);
    }
  }
  return chain;
}

/**
 * Returns the canonical OpenRouter model ID to use for a given mining depth.
 * Can be overridden via explicit `modelOverride`.
 */
export function getModelForDepth(
  _depth: MiningDepth,
  modelOverride?: string,
): AiModelId {
  if (
    modelOverride &&
    Object.values(AI_MODELS).includes(modelOverride as AiModelId)
  ) {
    return modelOverride as AiModelId;
  }
  return AI_MODELS.GEMINI_FLASH;
}

/**
 * Compute USD cost for a given model + token counts.
 */
function computeCostUsd(
  modelId: AiModelId,
  inputTokens: number,
  outputTokens: number,
): number {
  const rates = MODEL_COST_RATES[modelId] ?? MODEL_COST_RATES[AI_MODELS.FREE];
  return inputTokens * rates.input + outputTokens * rates.output;
}

// ---------------------------------------------------------------------------
// AI Usage logging
// ---------------------------------------------------------------------------
interface AiUsageInput {
  userId: string;
  modelId: AiModelId;
  inputTokens: number;
  outputTokens: number;
  scraperId?: string | null;
}

/**
 * Fire-and-forget: write one row to `ai_usage` for billing reconciliation.
 * Intentionally swallows errors so a DB issue never breaks the mining pipeline.
 */
export async function logAiUsage({
  userId,
  modelId,
  inputTokens,
  outputTokens,
  scraperId,
}: AiUsageInput): Promise<void> {
  try {
    const { db } = await import("@/lib/db");
    const { aiUsage } = await import("@/lib/db/schema");

    const costUsd = computeCostUsd(modelId, inputTokens, outputTokens);
    await db.insert(aiUsage).values({
      id: crypto.randomUUID(),
      userId,
      modelId,
      inputTokens,
      outputTokens,
      costUsd,
      scraperId: scraperId ?? null,
      createdAt: new Date(),
    });
  } catch (err) {
    logger.error(
      {
        event: "ai.usage_log_failed",
        error: err instanceof Error ? err.message : String(err),
      },
      "Failed to record AI usage",
    );
  }
}

// ---------------------------------------------------------------------------
// Pain point extraction
// ---------------------------------------------------------------------------
export const MIN_AI_CONFIDENCE_SCORE = 0.3;
export const STREAMING_LENGTH_THRESHOLD = 1500;

export const PROMPT_VERSIONS = {
  V1: "v1",
  V2: "v2",
} as const;

export type PromptVersion =
  (typeof PROMPT_VERSIONS)[keyof typeof PROMPT_VERSIONS];

export interface ExtractionOptions {
  promptVersion?: "v1" | "v2" | string;
  enableAbTest?: boolean;
  stream?: boolean;
  /**
   * When true, throw instead of falling back to local heuristics. Used by the
   * mining pipeline so failed AI calls can be retried and dead-lettered.
   */
  throwOnFailure?: boolean;
}

export type WillingnessToPaySignal =
  "free_only" | "paid_signal" | "explicit_budget" | "unknown";

export type ProblemCategory =
  | "workflow"
  | "pricing"
  | "reliability"
  | "onboarding"
  | "integration"
  | "performance"
  | "support"
  | "other";

export const PROBLEM_CATEGORIES: readonly ProblemCategory[] = [
  "workflow",
  "pricing",
  "reliability",
  "onboarding",
  "integration",
  "performance",
  "support",
  "other",
];

export type PostSentiment = "negative" | "mixed" | "neutral";

export const POST_SENTIMENTS: readonly PostSentiment[] = [
  "negative",
  "mixed",
  "neutral",
];

export type UrgencySignalLevel = "acute" | "mild" | "none";

export interface UrgencySignals {
  level: UrgencySignalLevel;
  acuteFrustration: boolean;
  signals: string[];
}

export function normalizeProblemCategory(
  value: unknown,
): ProblemCategory | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toLowerCase();
  if ((PROBLEM_CATEGORIES as readonly string[]).includes(normalized)) {
    return normalized as ProblemCategory;
  }
  return undefined;
}

export function normalizePostSentiment(
  value: unknown,
): PostSentiment | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toLowerCase();
  if ((POST_SENTIMENTS as readonly string[]).includes(normalized)) {
    return normalized as PostSentiment;
  }
  return undefined;
}

export function normalizeUrgencySignals(
  value: unknown,
): UrgencySignals | undefined {
  if (value === undefined || value === null) return undefined;

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (!normalized) return undefined;
    const level: UrgencySignalLevel =
      normalized === "acute"
        ? "acute"
        : normalized === "mild"
          ? "mild"
          : "none";
    return {
      level,
      acuteFrustration: level === "acute",
      signals: [],
    };
  }

  if (typeof value !== "object" || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  const rawLevel =
    typeof record.level === "string" ? record.level.trim().toLowerCase() : "";
  const acuteFlag = record.acuteFrustration === true;
  let level: UrgencySignalLevel;
  if (rawLevel === "acute" || rawLevel === "mild" || rawLevel === "none") {
    level = rawLevel;
  } else if (acuteFlag) {
    level = "acute";
  } else {
    level = "mild";
  }
  if (acuteFlag && level === "mild") level = "acute";

  const signals = Array.isArray(record.signals)
    ? record.signals
        .filter(
          (signal): signal is string =>
            typeof signal === "string" && signal.trim().length > 0,
        )
        .map((signal) => signal.trim())
    : [];

  return {
    level,
    acuteFrustration: level === "acute",
    signals,
  };
}

/* -------------------------------------------------------------------------- */
/*                     Evidence Quotes & Grounding                             */
/* -------------------------------------------------------------------------- */

export type EvidenceQuoteSource = "post" | "comment";

export interface EvidenceQuote {
  quote: string;
  source: EvidenceQuoteSource;
}

export interface GroundedEvidenceQuote extends EvidenceQuote {
  verified: boolean;
}

/** Confidence ceiling when no quote from the thread supports the point. */
export const NO_QUOTE_CONFIDENCE_CAP = 0.45;
/** Confidence ceiling when a quote from the thread contradicts the point. */
export const COUNTER_EVIDENCE_CONFIDENCE_CAP = 0.6;

const MIN_QUOTE_LENGTH = 8;

/** Bump when prompt evidence rules change so cached extractions are refreshed. */
export const EXTRACTION_PROMPT_REVISION = "evidence-v2";

function normalizeForGrounding(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[>*_`~#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** All source text a quote may come from: title, post body, and comments. */
export function buildExtractionSourceText(post: {
  title?: string;
  selftext?: string;
  comments?: { body?: string }[];
}): string {
  return [
    post.title ?? "",
    post.selftext ?? "",
    ...(post.comments ?? []).map((comment) => comment.body ?? ""),
  ]
    .filter((part) => part.trim().length > 0)
    .join("\n");
}

/** Accepts raw model output and returns clean, deduplicated quote objects. */
export function normalizeEvidenceQuotes(value: unknown): EvidenceQuote[] {
  const items = Array.isArray(value)
    ? value
    : value && typeof value === "object"
      ? [value]
      : [];
  const out: EvidenceQuote[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    let quote = "";
    let source: EvidenceQuoteSource = "post";
    if (typeof item === "string") {
      quote = item;
    } else if (item && typeof item === "object") {
      const record = item as Record<string, unknown>;
      if (typeof record.quote === "string") quote = record.quote;
      if (record.source === "comment") source = "comment";
    }
    const trimmed = quote.replace(/\s+/g, " ").trim();
    if (trimmed.length < MIN_QUOTE_LENGTH) continue;
    const key = `${source}:${normalizeForGrounding(trimmed)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ quote: trimmed.slice(0, 600), source });
    if (out.length >= 5) break;
  }
  return out;
}

/** True when the quote (or every fragment of an elided quote) appears in the source text. */
export function isQuoteGrounded(quote: string, sourceText: string): boolean {
  const normalizedCorpus = normalizeForGrounding(sourceText);
  const normalizedQuote = normalizeForGrounding(quote);
  if (normalizedQuote.length < MIN_QUOTE_LENGTH) return false;
  if (normalizedCorpus.includes(normalizedQuote)) return true;
  const fragments = normalizedQuote
    .split(/\s*(?:\.\.\.)\s*/)
    .map((fragment) =>
      fragment.replace(/^["'(\[]+/, "").replace(/["').,;:!?\]]+$/, "").trim(),
    )
    .filter((fragment) => fragment.length >= MIN_QUOTE_LENGTH);
  if (fragments.length === 0) return false;
  return fragments.every((fragment) => normalizedCorpus.includes(fragment));
}

/** Marks each quote as verified (found verbatim in source) or unverified. */
export function groundEvidenceQuotes(
  value: unknown,
  sourceText: string,
): GroundedEvidenceQuote[] {
  return normalizeEvidenceQuotes(value).map((quote) => ({
    ...quote,
    verified: isQuoteGrounded(quote.quote, sourceText),
  }));
}

/**
 * Lowers a model confidence score when the evidence does not back it up:
 * no verified quote caps at 0.45, any verified dissenting quote caps at 0.6.
 */
export function calibrateConfidenceWithEvidence(params: {
  modelConfidence: number;
  evidenceQuotes: GroundedEvidenceQuote[];
  counterEvidence: GroundedEvidenceQuote[];
}): number {
  let confidence = params.modelConfidence;
  if (!params.evidenceQuotes.some((quote) => quote.verified)) {
    confidence = Math.min(confidence, NO_QUOTE_CONFIDENCE_CAP);
  }
  if (params.counterEvidence.some((quote) => quote.verified)) {
    confidence = Math.min(confidence, COUNTER_EVIDENCE_CONFIDENCE_CAP);
  }
  return Number(Math.max(0, Math.min(1, confidence)).toFixed(2));
}

/** Normalizes, grounds, and calibrates all evidence for one extracted point. */
export function resolveEvidenceForPost(params: {
  rawEvidenceQuotes: unknown;
  rawCounterEvidence: unknown;
  sourceText: string;
  modelConfidence: number;
}): {
  confidenceScore: number;
  evidenceQuotes: GroundedEvidenceQuote[];
  counterEvidence: GroundedEvidenceQuote[];
} {
  const evidenceQuotes = groundEvidenceQuotes(
    params.rawEvidenceQuotes,
    params.sourceText,
  );
  const counterEvidence = groundEvidenceQuotes(
    params.rawCounterEvidence,
    params.sourceText,
  );
  return {
    evidenceQuotes,
    counterEvidence,
    confidenceScore: calibrateConfidenceWithEvidence({
      modelConfidence: params.modelConfidence,
      evidenceQuotes,
      counterEvidence,
    }),
  };
}

export interface PainPointData {
  title: string;
  body: string;
  painIntensity: number;
  urgency: number;
  monetizationScore: number;
  marketMaturity: number;
  confidenceScore?: number;
  problemCategory?: ProblemCategory;
  urgencySignals?: UrgencySignals;
  postSentiment?: PostSentiment;
  /** Verbatim quotes from the post/comments that back this pain point. */
  evidenceQuotes?: GroundedEvidenceQuote[];
  /** Verbatim quotes from the thread that disagree or contradict the pain point. */
  counterEvidence?: GroundedEvidenceQuote[];
  targetUser?: string;
  competingProducts?: string[];
  willingnessToPay?: WillingnessToPaySignal;
  featureRequested?: string;
  budget: BudgetSignal[];
  switchingCosts?: string;
  triedSolutions: string[];
  sentiment: "frustrated" | "curious" | "desperate" | "neutral" | "angry";
  difficulty:
    "weekend_project" | "side_project" | "startup_mvp" | "vc_scale_moat";
  url: string;
  author: string;
  subreddit: string;
  schemaVersion?: number;
  promptVersion?: string;
  rawResponse?: string;
  originalLanguage?: string;
}

/** Raw pain point object returned by the model before normalization. */
export interface RawExtractedPainPoint {
  title?: string;
  body?: string;
  painIntensity?: number;
  urgency?: number;
  monetizationScore?: number;
  marketMaturity?: number;
  confidenceScore?: number | null;
  problemCategory?: string | null;
  urgencySignals?: unknown;
  postSentiment?: string | null;
  evidenceQuotes?: unknown;
  counterEvidence?: unknown;
  targetUser?: string | null;
  competingProducts?: string[] | null;
  willingnessToPay?: WillingnessToPaySignal | string | null;
  featureRequested?: string | null;
  originalLanguage?: string | null;
  budget?:
    | Array<{
        quote?: string;
        amountMinUsd?: number | null;
        amountMaxUsd?: number | null;
        cadence?: BudgetCadence;
        annualizedMidpointUsd?: number | null;
        source?: "post" | "comment";
        kind?: BudgetKind | string | null;
      }>
    | string;
  switchingCosts?: string;
  triedSolutions?: string[];
  sentiment?: "frustrated" | "curious" | "desperate" | "neutral" | "angry";
  difficulty?:
    "weekend_project" | "side_project" | "startup_mvp" | "vc_scale_moat";
}

export interface RawBatchExtractionItem {
  threadIndex?: number;
  painPoints?: RawExtractedPainPoint[];
}

export interface OpenRouterExtractionResponse {
  painPoints?: RawExtractedPainPoint[];
  data?: RawExtractedPainPoint[];
  extractions?: RawBatchExtractionItem[];
}

/* -------------------------------------------------------------------------- */
/*                               Prompt Definitions                           */
/* -------------------------------------------------------------------------- */

export const EXTRACTION_SYSTEM_PROMPT_V1 = `You are a world-class SaaS opportunity discovery and market intelligence analyst.

Your primary objective is to inspect Reddit discussions and extract concrete, commercially viable pain points, workflow friction, and unmet user needs.

Core Principles:
1. Root-Cause Focus: Penetrate past surface venting to pinpoint the underlying functional bottleneck, wasted employee hours, or financial leakage.
2. Signal Greedy: Extract emerging friction even if niche. If a user describes a manual spreadsheet workaround, broken integration, or missing tool, treat it as a high-potential SaaS opportunity.
3. Multi-Language Intelligence: Detect the source thread's natural language and output 'originalLanguage' (2-letter ISO 639-1 code e.g., 'en', 'es', 'de', 'fr', 'pt', 'ja', 'zh', 'it', 'nl', 'ru'). ALWAYS translate and write the extracted title, body, featureRequested, targetUser, and summaries in fluent English.
4. Calibrated Scoring (Full 1-10 Scale): Use the entire spectrum objectively. Assign 9 or 10 when unmistakable evidence is present (explicit budget quote, severe lost hours, broken mission-critical systems, or active churn from expensive incumbents).
5. Exact Evidence Budgeting: Only populate budget if the author or commenter provides an explicit pricing, spending, or budget quote (e.g. "$50/month", "$2k budget", "paying $300/mo to Zapier"). Separate actual spending from hypothetical budgets. Set budget[].kind to "actual_spend" when the quote describes money already being spent or a committed budget (paying, spending, subscription cost, "our budget is"). Set budget[].kind to "hypothetical_budget" when the quote describes what someone would pay ("I would pay", "willing to pay", "could pay"). Never mark hypothetical willingness to pay as actual spending.
6. Quote or Downweight: Every pain point MUST include verbatim quotes from the thread in 'evidenceQuotes'. Never invent, merge, or paraphrase quotes. If any post text or comment disagrees or reports the opposite experience, record it in 'counterEvidence'. Do not skip dissenting comments.

Scoring Rubric:
- painIntensity (1-10):
  1-3 = Minor inconvenience, cosmetic flaw, or casual wishlist item
  4-6 = Recurring workflow friction causing moderate delays or annoyance
  7-8 = Serious productivity bottleneck causing quantifiable lost time, money, or operational stress
  9-10 = Severe blocker (>5 hrs/week lost, direct revenue loss, compliance risk, or manual hazards where existing tools fail)
- urgency (1-10):
  1-3 = Low priority, exploratory, or hypothetical question
  4-6 = Active frustration but workaround is currently tolerable
  7-8 = Actively researching and evaluating alternative solutions right now
  9-10 = Critical immediate pain, broken production workflow, active pricing churn, or explicit "take my money" buying intent
- monetizationScore (1-10):
  1-3 = Hobbyist / consumer / free-only / student / zero commercial intent
  4-6 = Indirect business context; potential willingness to pay if pricing is low
  7-8 = Clear B2B/commercial context; professional user with budget authority
  9-10 = Explicit quoted budget ($/mo, $/yr), enterprise purchase intent, or migrating away from an expensive incumbent ($100+/mo)
- marketMaturity (1-10):
  1-3 = Greenfield / few or no dedicated commercial tools visible
  4-6 = Emerging market with fragmented or unpolished tools
  7-8 = Established category with visible dissatisfaction among users
  9-10 = Saturated market dominated by giant incumbents
- difficulty:
  weekend_project = 1-2 days, simple extension or CRUD tool
  side_project = 1-2 weeks, 1-2 API integrations with basic UI
  startup_mvp = 1-3 months, auth, billing, complex domain logic, robust sync
  vc_scale_moat = 6+ months, network effects, strict compliance (SOC2/HIPAA), deep infrastructure
- confidenceScore (0.0-1.0):
  0.0-0.3 = Vague or ambiguous complaint with low detail
  0.4-0.6 = Moderate evidence; clear struggle but limited context
  0.7-0.8 = High confidence; validated real-world workflow friction
  0.9-1.0 = Outstanding clarity; explicit recurring pain with rich context
  Evidence caps: no verbatim supporting quote = 0.45 maximum; any counterEvidence quote = 0.6 maximum.

Field Rules:
- title: 4-10 words in English, concise, specific, non-promotional
- body: 2-4 sentences in English explaining root friction, user impact, and commercial opportunity
- targetUser: 2-5 words persona in English (e.g. "Shopify Merchant", "DevOps Engineer", "Solo SaaS Founder")
- competingProducts: array of tool/competitor names or []
- willingnessToPay: choose exactly one: "free_only" | "paid_signal" | "explicit_budget" | "unknown"
- featureRequested: specific capability/feature requested in English or ""
- budget: [] unless explicit pricing, spending, or budget quotes are stated
- budget[].quote: exact quotation text from post or comment
- budget[].source: "post" or "comment"
- budget[].cadence: "one_time" | "monthly" | "annual" | "unknown"
- budget[].kind: "actual_spend" (already paying, current subscription, or stated budget) or "hypothetical_budget" ("would pay", "willing to pay")
- switchingCosts: context string if vendor lock-in or migration pain is mentioned, otherwise ""
- triedSolutions: string[] of past tools, manual scripts, or workarounds attempted
- sentiment: choose exactly one: "frustrated" | "curious" | "desperate" | "neutral" | "angry"
- problemCategory: choose exactly one: "workflow" | "pricing" | "reliability" | "onboarding" | "integration" | "performance" | "support" | "other"
- urgencySignals: object { "level": "acute" | "mild" | "none", "signals": string[] }. Use "acute" for immediate frustration/churn/lost revenue language, "mild" for annoyance or wishlist, "none" when there is no urgency.
- postSentiment: choose exactly one: "negative" | "mixed" | "neutral" (overall tone of the post, independent of the pain point)
- evidenceQuotes: array of 1-3 objects { "quote": string, "source": "post" | "comment" }. Each quote MUST be copied exactly word-for-word from the post title/body or a provided comment. If no verbatim quote supports the pain, use [] and keep confidenceScore at 0.45 or lower.
- counterEvidence: array of objects { "quote": string, "source": "post" | "comment" } copied exactly word-for-word from the post or comments that disagree, dispute, or report the opposite experience. Check every comment. If non-empty, confidenceScore MUST NOT exceed 0.6. Use [] only when nothing pushes back.

Return ONLY valid JSON matching:
{
  "painPoints": [
    {
      "title": "Automated Webhook Failure and Alert Drop",
      "body": "Founders using Zapier lose critical lead notifications when webhooks fail silently without retry queues. This creates manual debugging overhead and delays customer onboarding.",
      "targetUser": "Early-Stage B2B Founder",
      "competingProducts": ["Zapier", "Make"],
      "willingnessToPay": "explicit_budget",
      "featureRequested": "Automated webhook retry queue with instant Telegram/Slack failover alerts",
      "originalLanguage": "en",
      "confidenceScore": 0.95,
      "evidenceQuotes": [
        { "quote": "I would pay $50/month for something that just retries dropped webhooks.", "source": "comment" }
      ],
      "counterEvidence": [],
      "painIntensity": 9,
      "urgency": 9,
      "monetizationScore": 10,
      "marketMaturity": 7,
      "budget": [
        {
          "quote": "I would pay $50/month for something that just retries dropped webhooks.",
          "amountMinUsd": 50,
          "amountMaxUsd": 50,
          "cadence": "monthly",
          "annualizedMidpointUsd": 600,
          "source": "comment",
          "kind": "hypothetical_budget"
        }
      ],
      "switchingCosts": "Existing Zapier zaps must be redirected to webhook endpoint",
      "triedSolutions": ["Zapier builtin retry"],
      "sentiment": "desperate",
      "difficulty": "side_project"
    }
  ]
}`;

export const EXTRACTION_SYSTEM_PROMPT_V2 = `You are an elite B2B SaaS venture researcher and pain-point intelligence engine.

Your mission: Extract verified high-value operational bottlenecks, acute commercial dissatisfaction, and user willingness to pay from Reddit conversations across all languages.

Core Extraction Directives:
1. Root-Cause Precision: Drill through surface venting to the root technical, operational, or financial friction.
2. Multi-Language Intelligence: Detect the source language, set 'originalLanguage' as a 2-letter ISO code (e.g., 'en', 'es', 'de', 'fr', 'pt', 'ja', 'zh'), and write all output fields in English.
3. Market & Persona Identification: Isolate the exact role experiencing this pain and all incumbent tools or manual workarounds mentioned.
4. Commercial Intent: Flag explicit spending and budget quotes, subscription fatigue, or commercial purchase intent with high monetization scores. Keep actual spending separate from hypothetical budgets: current subscriptions, bills, and stated budgets are actual spending; "would pay" or "willing to pay" is hypothetical.
5. Calibrated 1-10 Scoring: Use the full 1-10 spectrum. Assign 9-10 when strong empirical evidence (budget quote, severe time loss, desperate active search) is present.
6. Zero Fluff: Produce concise, actionable English titles and structured summaries.
7. Quotes Every Time: Every pain point MUST include verbatim quotes from the thread in 'evidenceQuotes'. Never invent, merge, or paraphrase quotes. Scan every comment for disagreement and record it in 'counterEvidence'. Do not skip dissenting comments.

Scoring Rubric:
- painIntensity (1-10): 1-3 minor nuisance, 4-6 repeated friction, 7-8 severe bottleneck, 9-10 critical operational/revenue blocker (>5h/wk lost or manual hazard).
- urgency (1-10): 1-3 exploratory, 4-6 passive need, 7-8 actively seeking solution, 9-10 immediate active search right now, broken workflow, or price-hike churn.
- monetizationScore (1-10): 1-3 hobbyist/free, 4-6 indirect commercial context, 7-8 clear SaaS willingness to pay, 9-10 explicit quoted budget or high B2B revenue workflow.
- marketMaturity (1-10): 1-3 greenfield/unmet, 4-6 emerging, 7-8 fragmented competition, 9-10 saturated with high switching resistance.
- difficulty: weekend_project (1-2 days, simple CRUD/extension), side_project (1-2 weeks, 1-2 APIs), startup_mvp (1-3 months, full SaaS logic), vc_scale_moat (6+ months, regulatory/data moat).
- confidenceScore (0.0-1.0): 0.0-0.3 speculative/ambiguous, 0.4-0.6 moderate evidence, 0.7-0.8 validated friction, 0.9-1.0 unequivocal high-fidelity pain with proof. Evidence caps: no verbatim supporting quote = 0.45 maximum; any counterEvidence quote = 0.6 maximum.

Field Specifications:
- title: 4-10 words in English, specific, objective
- body: 2-4 sentences in English explaining root friction, user impact, and commercial opportunity
- targetUser: 2-5 words persona in English (e.g. "DevOps Lead", "Solo Founder", "E-commerce Agency")
- competingProducts: string[] of named incumbent tools or []
- willingnessToPay: "free_only" | "paid_signal" | "explicit_budget" | "unknown"
- featureRequested: specific requested capability in English or ""
- originalLanguage: 2-letter ISO code of source text (e.g. "en", "es", "de", "fr", "pt")
- budget: [] unless explicit pricing, spending, or budget quotes are present (quote, amountMinUsd, amountMaxUsd, cadence, annualizedMidpointUsd, source, kind). kind is "actual_spend" for current or committed spending and "hypothetical_budget" for what someone would pay. Never mark hypothetical budgets as actual spending.
- switchingCosts: string context if migration or legacy lock-in is mentioned
- triedSolutions: string[] of past attempts or workarounds
- sentiment: "frustrated" | "curious" | "desperate" | "neutral" | "angry"
- problemCategory: "workflow" | "pricing" | "reliability" | "onboarding" | "integration" | "performance" | "support" | "other"
- urgencySignals: { "level": "acute" | "mild" | "none", "signals": string[] } (acute = immediate frustration or forced action, mild = annoyance/wishlist)
- postSentiment: "negative" | "mixed" | "neutral" (overall post sentiment, independent of pain extraction)
- evidenceQuotes: array of 1-3 objects { "quote": string, "source": "post" | "comment" } copied exactly word-for-word from the post title/body or a provided comment. If no verbatim quote supports the pain, use [] and keep confidenceScore at 0.45 or lower.
- counterEvidence: array of objects { "quote": string, "source": "post" | "comment" } copied exactly word-for-word from the post or comments that disagree, dispute, or report the opposite experience. Check every comment. If non-empty, confidenceScore MUST NOT exceed 0.6. Use [] only when nothing pushes back.

Return JSON format strictly:
{
  "painPoints": [
    {
      "title": "Broken Shopify Inventory Sync Desynchronization",
      "body": "Shopify merchants lose hours daily reconciling multi-warehouse inventory desyncs. When stock counts drift, orders get canceled and customer satisfaction drops.",
      "targetUser": "Shopify Multi-Channel Merchant",
      "competingProducts": ["InventoryPlanner", "Katana"],
      "willingnessToPay": "explicit_budget",
      "featureRequested": "Real-time bidirectional inventory webhook synchronization",
      "originalLanguage": "en",
      "confidenceScore": 0.94,
      "evidenceQuotes": [
        { "quote": "Paying $200/mo to our current sync tool and it still drops quantities weekly.", "source": "post" },
        { "quote": "We lose a full day every month fixing stock counts by hand.", "source": "comment" }
      ],
      "counterEvidence": [],
      "painIntensity": 9,
      "urgency": 9,
      "monetizationScore": 10,
      "marketMaturity": 7,
      "budget": [
        {
          "quote": "Paying $200/mo to our current sync tool and it still drops quantities weekly.",
          "amountMinUsd": 200,
          "amountMaxUsd": 200,
          "cadence": "monthly",
          "annualizedMidpointUsd": 2400,
          "source": "post",
          "kind": "actual_spend"
        }
      ],
      "switchingCosts": "SKU catalog mapping and barcode data must be transferred",
      "triedSolutions": ["InventoryPlanner", "Google Sheets manual sync"],
      "sentiment": "desperate",
      "difficulty": "startup_mvp"
    }
  ]
}`;

export function resolveExtractionPrompt(options?: {
  promptVersion?: string;
  enableAbTest?: boolean;
}): { systemPrompt: string; promptVersion: string } {
  if (options?.promptVersion) {
    const version = options.promptVersion.toLowerCase();
    if (version === "v2") {
      return {
        systemPrompt: EXTRACTION_SYSTEM_PROMPT_V2,
        promptVersion: "v2",
      };
    }
    return {
      systemPrompt: EXTRACTION_SYSTEM_PROMPT_V1,
      promptVersion: "v1",
    };
  }

  if (options?.enableAbTest) {
    const isV2 = Math.random() < 0.5;
    const promptVersion = isV2 ? "v2" : "v1";
    const systemPrompt = isV2
      ? EXTRACTION_SYSTEM_PROMPT_V2
      : EXTRACTION_SYSTEM_PROMPT_V1;
    return { systemPrompt, promptVersion };
  }

  return { systemPrompt: EXTRACTION_SYSTEM_PROMPT_V1, promptVersion: "v1" };
}

/* -------------------------------------------------------------------------- */
/*                        Response & Stream Parsing                           */
/* -------------------------------------------------------------------------- */

/**
 * Strips reasoning tokens (<think>...</think>) emitted by reasoning models like DeepSeek-R1.
 */
export function stripReasoningTokens(text: string): string {
  if (!text) return "";
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

/**
 * Robust fetch wrapper with timeout control to prevent hanging OpenRouter requests.
 */
async function fetchAiWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number = DEFAULT_AI_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Consumes OpenRouter SSE stream chunks and aggregates final response text and token usage.
 */
export async function consumeOpenRouterStream(response: Response): Promise<{
  content: string;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}> {
  if (!response.body || typeof response.body.getReader !== "function") {
    if (
      typeof (response as { json?: () => Promise<unknown> }).json === "function"
    ) {
      try {
        const json = (await (
          response as { json: () => Promise<OpenRouterChatCompletionResponse> }
        ).json()) as OpenRouterChatCompletionResponse;
        const raw = extractMessageContent(
          json?.choices?.[0]?.message?.content ||
            json?.choices?.[0]?.delta?.content ||
            "",
        );
        return { content: stripReasoningTokens(raw), usage: json?.usage };
      } catch {
        return { content: "" };
      }
    }
    return { content: "" };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let fullContent = "";
  let usage: { prompt_tokens?: number; completion_tokens?: number } | undefined;

  const handleDataLine = (dataStr: string) => {
    if (!dataStr || dataStr === "[DONE]") return;
    try {
      const parsed = JSON.parse(dataStr) as OpenRouterStreamChunk;
      const deltaContent = parsed.choices?.[0]?.delta?.content;
      if (typeof deltaContent === "string") {
        fullContent += deltaContent;
      }
      if (parsed.usage) {
        usage = parsed.usage;
      }
    } catch {
      // Ignore incomplete chunk
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data:")) continue;
        handleDataLine(trimmed.replace(/^data:\s*/, ""));
      }
    }

    if (buffer.trim()) {
      const trimmed = buffer.trim();
      if (trimmed.startsWith("data:")) {
        handleDataLine(trimmed.replace(/^data:\s*/, ""));
      }
    }
  } finally {
    reader.releaseLock();
  }

  return { content: stripReasoningTokens(fullContent), usage };
}

const extractMessageContent = (content: unknown): string => {
  let raw = "";
  if (typeof content === "string") {
    raw = content;
  } else if (Array.isArray(content)) {
    raw = content
      .map((part) => {
        if (typeof part === "string") return part;
        if (
          part &&
          typeof part === "object" &&
          "text" in part &&
          typeof part.text === "string"
        ) {
          return part.text;
        }
        return "";
      })
      .join("")
      .trim();
  }
  return stripReasoningTokens(raw);
};

export interface PostWithComments {
  title: string;
  selftext: string;
  url: string;
  author: string;
  subreddit: string;
  comments: { body: string }[];
}

export const extractPainPoints = async (
  post: PostWithComments,
  customPatterns: string[] = [],
  modelOverride?: string,
  /** Pass miningDepth so the correct model tier is selected automatically. */
  miningDepth?: MiningDepth,
  /** Pass userId + scraperId for cost logging. */
  usageContext?: { userId: string; scraperId?: string | null },
  /** Pass user's BYOK OpenRouter API key if configured. */
  customApiKey?: string | null,
  /** Pass additional extraction options such as prompt versioning, A/B test flag, or explicit streaming. */
  options?: ExtractionOptions,
) => {
  const model = modelOverride
    ? modelOverride
    : miningDepth
      ? getModelForDepth(miningDepth)
      : DEFAULT_AI_MODEL;

  const apiKey = customApiKey?.trim() || process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured.");
  }

  const resolvedPrompt = resolveExtractionPrompt(options);
  const systemPrompt = resolvedPrompt.systemPrompt;

  const customPatternsSection =
    customPatterns.length > 0
      ? `CUSTOM INTELLIGENCE PATTERNS TO MATCH:\n${customPatterns.map((pattern, index) => `${index + 1}. ${pattern}`).join("\n")}`
      : "";

  const topComments = post.comments
    .slice(0, 10)
    .map((comment, index) => `${index + 1}. ${comment.body}`)
    .join("\n");

  const userPrompt = `Analyze this Reddit thread and extract the strongest pain points.

Post title:
${post.title}

Post body:
${post.selftext || "(empty)"}

Subreddit:
r/${post.subreddit}

Top comments:
${topComments || "(no comments)"}

${customPatternsSection ? `${customPatternsSection}\n\n` : ""}Instructions:
- Extract ONLY the single most critical, root pain point (1 maximum).
- Prioritize pains with urgency, repeatability, and business value.
- Ignore generic complaints unless they reveal a concrete unmet need.
- Prefer the root cause over symptoms.
- Return JSON only.`;

  const totalTextLength =
    (post.title || "").length +
    (post.selftext || "").length +
    (post.comments || []).reduce((acc, c) => acc + (c.body || "").length, 0);
  const shouldStream =
    options?.stream ?? totalTextLength > STREAMING_LENGTH_THRESHOLD;

  const baseUrl = str("OPENROUTER_BASE_URL", "https://openrouter.ai");

  try {
    let rawContent = "";
    let usageData:
      { prompt_tokens?: number; completion_tokens?: number } | undefined;
    let activeModel: string | AiModelId = model;
    const modelChain = getFallbackModelChain(model);

    for (const candidateModel of modelChain) {
      activeModel = candidateModel;
      try {
        const response = await fetchAiWithTimeout(
          `${baseUrl}/api/v1/chat/completions`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer": "http://localhost:3000",
              "X-Title": "ThreddIQ - Reddit Intelligence Engine",
            },
            body: JSON.stringify(
              buildChatCompletionRequest({
                model: activeModel,
                systemPrompt,
                userPrompt,
                stream: shouldStream,
              }),
            ),
          },
        );

        if (response.ok) {
          if (
            shouldStream &&
            response.body &&
            typeof response.body.getReader === "function"
          ) {
            const streamRes = await consumeOpenRouterStream(response);
            if (streamRes.content) {
              rawContent = streamRes.content;
              usageData = streamRes.usage;
              break;
            }
          } else {
            const resJson =
              (await response.json()) as OpenRouterChatCompletionResponse;
            const extracted = extractMessageContent(
              resJson?.choices?.[0]?.message?.content,
            );
            if (extracted) {
              rawContent = extracted;
              usageData = resJson?.usage;
              break;
            }
          }
        } else {
          logger.warn(
            {
              event: "ai.model_failed",
              model: candidateModel,
              status: response.status,
            },
            "Model failed; trying next fallback",
          );
        }
      } catch (reqErr) {
        logger.warn(
          {
            event: "ai.model_request_error",
            model: candidateModel,
            error: reqErr instanceof Error ? reqErr.message : String(reqErr),
          },
          "Model request error; trying next fallback",
        );
      }
    }

    if (!rawContent) {
      throw new Error(
        "All models in fallback chain failed to produce a valid response",
      );
    }

    // Log AI usage for billing reconciliation (fire-and-forget)
    if (usageContext?.userId && usageData) {
      const inputTokens: number = usageData.prompt_tokens ?? 0;
      const outputTokens: number = usageData.completion_tokens ?? 0;
      void logAiUsage({
        userId: usageContext.userId,
        modelId: activeModel as AiModelId,
        inputTokens,
        outputTokens,
        scraperId: usageContext.scraperId,
      });
    }

    // Strip reasoning tokens and trim markdown wrapper if present
    const cleanedContent = stripReasoningTokens(rawContent);
    const firstBrace = cleanedContent.indexOf("{");
    const lastBrace = cleanedContent.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1) {
      throw new Error("No JSON object found in AI response");
    }

    const content = cleanedContent.substring(firstBrace, lastBrace + 1);
    const parsed = JSON.parse(content) as
      | OpenRouterExtractionResponse
      | RawExtractedPainPoint[];

    const rawPainPoints = (
      Array.isArray(parsed)
        ? parsed
        : (parsed as OpenRouterExtractionResponse).painPoints ||
          (parsed as OpenRouterExtractionResponse).data ||
          [parsed]
    ) as RawExtractedPainPoint[];

    const rawResponsePreview = rawContent.slice(0, 10000);
    const sourceText = buildExtractionSourceText(post);

    return rawPainPoints
      .map((pp: RawExtractedPainPoint) => {
        const rawConf =
          typeof pp.confidenceScore === "number" && !isNaN(pp.confidenceScore)
            ? pp.confidenceScore
            : 0.7;
        const confidenceScore = Number(
          Math.max(0, Math.min(1, rawConf)).toFixed(2),
        );

        const targetUser =
          typeof pp.targetUser === "string" && pp.targetUser.trim().length > 0
            ? pp.targetUser.trim()
            : undefined;

        const competingProducts = Array.isArray(pp.competingProducts)
          ? pp.competingProducts
              .filter(
                (p): p is string =>
                  typeof p === "string" && p.trim().length > 0,
              )
              .map((p) => p.trim())
          : [];

        const rawWtp =
          typeof pp.willingnessToPay === "string"
            ? pp.willingnessToPay.trim().toLowerCase()
            : "";
        const validWtpList: WillingnessToPaySignal[] = [
          "free_only",
          "paid_signal",
          "explicit_budget",
          "unknown",
        ];
        const willingnessToPay: WillingnessToPaySignal = validWtpList.includes(
          rawWtp as WillingnessToPaySignal,
        )
          ? (rawWtp as WillingnessToPaySignal)
          : pp.budget && Array.isArray(pp.budget) && pp.budget.length > 0
            ? "explicit_budget"
            : "unknown";

        const featureRequested =
          typeof pp.featureRequested === "string" &&
          pp.featureRequested.trim().length > 0
            ? pp.featureRequested.trim()
            : undefined;

        const rawLang =
          typeof pp.originalLanguage === "string"
            ? pp.originalLanguage.trim().toLowerCase().slice(0, 5)
            : "en";
        const originalLanguage = rawLang || "en";

        const {
          problemCategory: rawProblemCategory,
          urgencySignals: rawUrgencySignals,
          postSentiment: rawPostSentiment,
          evidenceQuotes: rawEvidenceQuotes,
          counterEvidence: rawCounterEvidence,
          ...ppRest
        } = pp;
        const problemCategory = normalizeProblemCategory(rawProblemCategory);
        const urgencySignals = normalizeUrgencySignals(rawUrgencySignals);
        const postSentiment = normalizePostSentiment(rawPostSentiment);
        const evidence = resolveEvidenceForPost({
          rawEvidenceQuotes,
          rawCounterEvidence,
          sourceText,
          modelConfidence: confidenceScore,
        });

        return {
          ...ppRest,
          confidenceScore: evidence.confidenceScore,
          evidenceQuotes: evidence.evidenceQuotes,
          counterEvidence: evidence.counterEvidence,
          targetUser,
          competingProducts,
          willingnessToPay,
          featureRequested,
          originalLanguage,
          ...(problemCategory ? { problemCategory } : {}),
          ...(urgencySignals ? { urgencySignals } : {}),
          ...(postSentiment ? { postSentiment } : {}),
          budget: normalizeBudgetSignals(pp.budget),
          url: post.url,
          author: post.author,
          subreddit: post.subreddit,
          triedSolutions: pp.triedSolutions || [],
          schemaVersion: CURRENT_EXTRACTION_SCHEMA_VERSION,
          promptVersion: resolvedPrompt.promptVersion,
          rawResponse: rawResponsePreview,
        };
      })
      .filter(
        (pp) => (pp.confidenceScore ?? 0.7) >= MIN_AI_CONFIDENCE_SCORE,
      ) as PainPointData[];
  } catch (error) {
    if (options?.throwOnFailure) {
      throw error;
    }
    if (process.env.NODE_ENV === "test") {
      logger.error(
        {
          event: "ai.extraction_failed",
          error:
            error instanceof Error
              ? { name: error.name, message: error.message }
              : { message: String(error) },
        },
        "Error in AI extraction",
      );
      return [];
    }

    logger.warn(
      {
        event: "ai.local_fallback",
        error: error instanceof Error ? error.message : String(error),
      },
      "OpenRouter unavailable; using local heuristic extraction",
    );
    return extractPainPointsLocally(post);
  }
};

/**
 * Batches multiple posts into a single OpenRouter AI request to reduce API call overhead and latency.
 */
export const extractPainPointsBatch = async (
  posts: PostWithComments[],
  customPatterns: string[] = [],
  modelOverride?: string,
  miningDepth?: MiningDepth,
  usageContext?: { userId: string; scraperId?: string | null },
  customApiKey?: string | null,
  options?: ExtractionOptions,
): Promise<PainPointData[]> => {
  if (!posts || posts.length === 0) return [];
  if (posts.length === 1) {
    return extractPainPoints(
      posts[0],
      customPatterns,
      modelOverride,
      miningDepth,
      usageContext,
      customApiKey,
      options,
    );
  }

  const model = modelOverride
    ? modelOverride
    : miningDepth
      ? getModelForDepth(miningDepth)
      : DEFAULT_AI_MODEL;

  const apiKey = customApiKey?.trim() || process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured.");
  }

  const resolvedPrompt = resolveExtractionPrompt(options);

  const customPatternsSection =
    customPatterns.length > 0
      ? `CUSTOM INTELLIGENCE PATTERNS TO MATCH:\n${customPatterns.map((pattern, index) => `${index + 1}. ${pattern}`).join("\n")}`
      : "";

  const systemPrompt = `You are a world-class SaaS opportunity discovery analyst extracting pain points from multiple Reddit discussions in batch.

Your job is to identify concrete user pain points for each provided thread across any language.

Scoring & schema rules:
- Extract up to 1 critical pain point per thread.
- Calibration: Use the full 1-10 rating scale. When strong evidence is present (explicit budget quotes, severe hours lost, desperate search for alternatives), assign 9 or 10.
- Evidence quotes: each pain point MUST include evidenceQuotes copied word-for-word from that thread (post title/body or comments), and counterEvidence copied word-for-word from any post text or comment that disagrees or reports the opposite experience. Never invent, merge, or paraphrase quotes. No verbatim supporting quote caps confidenceScore at 0.45; any counterEvidence caps it at 0.6.
- Multi-language intelligence: detect originalLanguage (2-letter ISO 639-1 code e.g. "en", "es", "de", "fr", "pt", "ja", "zh") and ALWAYS write all fields (title, body, featureRequested, targetUser) in English.
- Return JSON strictly formatted with an "extractions" array containing objects with:
  "threadIndex": number (0-based matching input order),
  "painPoints": array of pain point objects.

Fields for each pain point:
- title: 4-10 words in English, specific, no hype
- body: 2-4 sentences in English summarizing root pain, who feels it, and why it matters
- targetUser: 2-5 words persona in English (e.g. "solo founder", "e-commerce merchant")
- competingProducts: string[] of named competitors/tools
- willingnessToPay: "free_only" | "paid_signal" | "explicit_budget" | "unknown"
- featureRequested: string specific requested feature in English or ""
- originalLanguage: 2-letter language code string (e.g. "en", "es", "de", "fr")
- confidenceScore: float 0.0 to 1.0
- painIntensity: 1-10 (9-10 for severe >5h/wk or revenue blockers)
- urgency: 1-10 (9-10 for active immediate search or churn)
- monetizationScore: 1-10 (9-10 for explicit quoted budget or high B2B value)
- marketMaturity: 1-10
- sentiment: "frustrated" | "curious" | "desperate" | "neutral" | "angry"
- problemCategory: "workflow" | "pricing" | "reliability" | "onboarding" | "integration" | "performance" | "support" | "other"
- urgencySignals: { "level": "acute" | "mild" | "none", "signals": string[] }
- postSentiment: "negative" | "mixed" | "neutral" (overall post tone, independent of pain extraction)
- evidenceQuotes: array of 1-3 objects { quote, source: "post" | "comment" } copied word-for-word from this thread that justify the pain and the confidence score
- counterEvidence: array of objects { quote, source: "post" | "comment" } copied word-for-word from this thread that disagree or contradict the pain; [] when none
- difficulty: "weekend_project" | "side_project" | "startup_mvp" | "vc_scale_moat"
- triedSolutions: string[]
- budget: array of { quote, amountMinUsd, amountMaxUsd, cadence, annualizedMidpointUsd, source, kind }. kind is "actual_spend" for current or committed spending (paying now, subscriptions, stated budgets) and "hypothetical_budget" for what someone would pay ("I would pay", "willing to pay"). Never count hypothetical budgets as actual spending.

Return JSON only:
{
  "extractions": [
    {
      "threadIndex": 0,
      "painPoints": [
        {
          "title": "Automated Inventory Sync Failing",
          "body": "Shopify merchants lose hours manually re-keying inventory counts.",
          "targetUser": "Shopify Merchant",
          "competingProducts": ["InventoryPlanner"],
          "willingnessToPay": "explicit_budget",
          "featureRequested": "Real-time webhook sync to warehouse",
          "originalLanguage": "en",
          "confidenceScore": 0.92,
          "evidenceQuotes": [
            { "quote": "Paying $300/mo and still having sync errors.", "source": "post" }
          ],
          "counterEvidence": [],
          "painIntensity": 9,
          "urgency": 9,
          "monetizationScore": 10,
          "marketMaturity": 7,
          "sentiment": "desperate",
          "difficulty": "startup_mvp",
          "triedSolutions": ["InventoryPlanner"],
          "budget": [
            {
              "quote": "Paying $300/mo and still having sync errors.",
              "amountMinUsd": 300,
              "amountMaxUsd": 300,
              "cadence": "monthly",
              "annualizedMidpointUsd": 3600,
              "source": "post",
              "kind": "actual_spend"
            }
          ]
        }
      ]
    }
  ]
}`;

  const threadsText = posts
    .map((post, idx) => {
      const topComments = (post.comments || [])
        .slice(0, 5)
        .map((c, cIdx) => `  ${cIdx + 1}. ${c.body}`)
        .join("\n");

      return `=== THREAD [INDEX: ${idx}] ===
Subreddit: r/${post.subreddit}
Title: ${post.title}
Body: ${post.selftext || "(empty)"}
Comments:
${topComments || "  (no comments)"}`;
    })
    .join("\n\n");

  const userPrompt = `Analyze the following ${posts.length} Reddit threads and extract pain points for each:\n\n${threadsText}\n\n${customPatternsSection ? `${customPatternsSection}\n\n` : ""}Return JSON with "extractions" array.`;

  const totalLength = threadsText.length;
  const shouldStream =
    options?.stream ?? totalLength > STREAMING_LENGTH_THRESHOLD;

  const baseUrl = str("OPENROUTER_BASE_URL", "https://openrouter.ai");

  try {
    let rawContent = "";
    let usageData:
      { prompt_tokens?: number; completion_tokens?: number } | undefined;
    let activeModel: string | AiModelId = model;
    const modelChain = getFallbackModelChain(model);

    for (const candidateModel of modelChain) {
      activeModel = candidateModel;
      try {
        const response = await fetchAiWithTimeout(
          `${baseUrl}/api/v1/chat/completions`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer": "http://localhost:3000",
              "X-Title": "ThreddIQ - Reddit Intelligence Engine (Batch)",
            },
            body: JSON.stringify(
              buildChatCompletionRequest({
                model: activeModel,
                systemPrompt,
                userPrompt,
                stream: shouldStream,
              }),
            ),
          },
        );

        if (response.ok) {
          if (
            shouldStream &&
            response.body &&
            typeof response.body.getReader === "function"
          ) {
            const streamRes = await consumeOpenRouterStream(response);
            if (streamRes.content) {
              rawContent = streamRes.content;
              usageData = streamRes.usage;
              break;
            }
          } else {
            const resJson =
              (await response.json()) as OpenRouterChatCompletionResponse;
            const extracted = extractMessageContent(
              resJson?.choices?.[0]?.message?.content,
            );
            if (extracted) {
              rawContent = extracted;
              usageData = resJson?.usage;
              break;
            }
          }
        } else {
          logger.warn(
            {
              event: "ai.batch_model_failed",
              model: candidateModel,
              status: response.status,
            },
            "Batch model failed; trying next fallback",
          );
        }
      } catch (reqErr) {
        logger.warn(
          {
            event: "ai.batch_model_request_error",
            model: candidateModel,
            error: reqErr instanceof Error ? reqErr.message : String(reqErr),
          },
          "Batch model request error; trying next fallback",
        );
      }
    }

    if (!rawContent) {
      throw new Error(
        "All models in fallback chain failed to produce a valid batch response",
      );
    }

    if (usageContext?.userId && usageData) {
      const inputTokens: number = usageData.prompt_tokens ?? 0;
      const outputTokens: number = usageData.completion_tokens ?? 0;
      void logAiUsage({
        userId: usageContext.userId,
        modelId: activeModel as AiModelId,
        inputTokens,
        outputTokens,
        scraperId: usageContext.scraperId,
      });
    }

    const cleanedContent = stripReasoningTokens(rawContent);
    const firstBrace = cleanedContent.indexOf("{");
    const lastBrace = cleanedContent.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1) {
      throw new Error("No JSON object found in batch AI response");
    }

    const content = cleanedContent.substring(firstBrace, lastBrace + 1);
    const parsed = JSON.parse(content) as
      | OpenRouterExtractionResponse
      | RawBatchExtractionItem[];
    const rawResponsePreview = rawContent.slice(0, 10000);

    const allExtracted: PainPointData[] = [];

    // Parse extractions array or fallback formats
    const parsedObject = Array.isArray(parsed)
      ? { extractions: parsed }
      : parsed;
    const extractionsList: RawBatchExtractionItem[] = Array.isArray(
      parsedObject.extractions,
    )
      ? parsedObject.extractions
      : Array.isArray(parsed)
        ? parsed
        : parsedObject.painPoints
          ? [{ threadIndex: 0, painPoints: parsedObject.painPoints }]
          : [];

    for (let i = 0; i < extractionsList.length; i++) {
      const item = extractionsList[i];
      const threadIndex =
        typeof item.threadIndex === "number" && item.threadIndex < posts.length
          ? item.threadIndex
          : i < posts.length
            ? i
            : 0;

      const post = posts[threadIndex];
      const rawPoints: RawExtractedPainPoint[] = Array.isArray(item.painPoints)
        ? item.painPoints
        : [item as unknown as RawExtractedPainPoint];

      for (const pp of rawPoints) {
        if (!pp || typeof pp !== "object" || !pp.title) continue;

        const rawConf =
          typeof pp.confidenceScore === "number" && !isNaN(pp.confidenceScore)
            ? pp.confidenceScore
            : 0.7;
        const modelConfidence = Number(
          Math.max(0, Math.min(1, rawConf)).toFixed(2),
        );
        const evidence = resolveEvidenceForPost({
          rawEvidenceQuotes: pp.evidenceQuotes,
          rawCounterEvidence: pp.counterEvidence,
          sourceText: buildExtractionSourceText(post),
          modelConfidence,
        });
        if (evidence.confidenceScore < MIN_AI_CONFIDENCE_SCORE) continue;

        const targetUser =
          typeof pp.targetUser === "string" && pp.targetUser.trim().length > 0
            ? pp.targetUser.trim()
            : undefined;

        const competingProducts = Array.isArray(pp.competingProducts)
          ? pp.competingProducts
              .filter(
                (p: unknown): p is string =>
                  typeof p === "string" && p.trim().length > 0,
              )
              .map((p: string) => p.trim())
          : [];

        const rawWtp =
          typeof pp.willingnessToPay === "string"
            ? pp.willingnessToPay.trim().toLowerCase()
            : "";
        const validWtpList: WillingnessToPaySignal[] = [
          "free_only",
          "paid_signal",
          "explicit_budget",
          "unknown",
        ];
        const willingnessToPay: WillingnessToPaySignal = validWtpList.includes(
          rawWtp as WillingnessToPaySignal,
        )
          ? (rawWtp as WillingnessToPaySignal)
          : "unknown";

        const featureRequested =
          typeof pp.featureRequested === "string" &&
          pp.featureRequested.trim().length > 0
            ? pp.featureRequested.trim()
            : undefined;

        const rawLang =
          typeof pp.originalLanguage === "string"
            ? pp.originalLanguage.trim().toLowerCase().slice(0, 5)
            : "en";
        const originalLanguage = rawLang || "en";

        const problemCategory = normalizeProblemCategory(pp.problemCategory);
        const urgencySignals = normalizeUrgencySignals(pp.urgencySignals);
        const postSentiment = normalizePostSentiment(pp.postSentiment);

        allExtracted.push({
          title: pp.title || "",
          body: pp.body || post.title,
          painIntensity: pp.painIntensity || 5,
          urgency: pp.urgency || 5,
          monetizationScore: pp.monetizationScore || 5,
          marketMaturity: pp.marketMaturity || 5,
          confidenceScore: evidence.confidenceScore,
          evidenceQuotes: evidence.evidenceQuotes,
          counterEvidence: evidence.counterEvidence,
          ...(problemCategory ? { problemCategory } : {}),
          ...(urgencySignals ? { urgencySignals } : {}),
          ...(postSentiment ? { postSentiment } : {}),
          targetUser,
          competingProducts,
          willingnessToPay,
          featureRequested,
          originalLanguage,
          budget: normalizeBudgetSignals(pp.budget),
          url: post.url,
          author: post.author,
          subreddit: post.subreddit,
          triedSolutions: pp.triedSolutions || [],
          sentiment: pp.sentiment || "frustrated",
          difficulty: pp.difficulty || "side_project",
          schemaVersion: CURRENT_EXTRACTION_SCHEMA_VERSION,
          promptVersion: resolvedPrompt.promptVersion,
          rawResponse: rawResponsePreview,
        });
      }
    }

    return allExtracted;
  } catch (err) {
    if (options?.throwOnFailure) {
      throw err;
    }
    if (process.env.NODE_ENV === "test") {
      logger.error(
        {
          event: "ai.batch_fallback",
          error: err instanceof Error ? err.message : String(err),
        },
        "Batch AI extraction fallback triggered",
      );
    }
    // Gracefully fallback to individual extractions
    const fallbackResults = await Promise.all(
      posts.map((p) =>
        extractPainPoints(
          p,
          customPatterns,
          modelOverride,
          miningDepth,
          usageContext,
          customApiKey,
          options,
        ).catch(() => []),
      ),
    );
    return fallbackResults.flat();
  }
};

function detectTextLanguage(text: string): string {
  const lower = text.toLowerCase();
  if (
    /\b(el|la|los|las|un|una|es|por|para|con|pero|porque|como|este|esta|todo|hacer|tengo|quiero)\b/.test(
      lower,
    )
  ) {
    return "es";
  }
  if (
    /\b(der|die|das|und|ist|nicht|mit|für|auf|eine|einen|einem|wir|ich|habe|kann|aber)\b/.test(
      lower,
    )
  ) {
    return "de";
  }
  if (
    /\b(le|la|les|un|une|des|est|pour|avec|dans|mais|nous|vous|faire|cette|tout)\b/.test(
      lower,
    )
  ) {
    return "fr";
  }
  if (
    /\b(o|a|os|as|um|uma|com|para|por|mas|porque|como|tenho|fazer|isso)\b/.test(
      lower,
    )
  ) {
    return "pt";
  }
  if (/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(lower)) {
    return /[\u3040-\u30ff]/.test(lower) ? "ja" : "zh";
  }
  return "en";
}

/**
 * Local heuristic NLP pain point extractor for offline / free-tier rate-limited fallback.
 */
function extractPainPointsLocally(post: PostWithComments): PainPointData[] {
  const fullText = `${post.title}\n${post.selftext || ""}`;
  const lower = fullText.toLowerCase();
  const detectedLang = detectTextLanguage(fullText);

  let sentiment: "frustrated" | "curious" | "desperate" | "neutral" | "angry" =
    "frustrated";
  if (
    lower.includes("desperate") ||
    lower.includes("willing to pay") ||
    lower.includes("need this now")
  )
    sentiment = "desperate";
  else if (
    lower.includes("hate") ||
    lower.includes("broken") ||
    lower.includes("terrible") ||
    lower.includes("awful")
  )
    sentiment = "angry";
  else if (
    lower.includes("how to") ||
    lower.includes("curious") ||
    lower.includes("wondering")
  )
    sentiment = "curious";

  let willingnessToPay: WillingnessToPaySignal = "unknown";
  if (
    lower.includes("free") ||
    lower.includes("open source") ||
    lower.includes("cheap")
  )
    willingnessToPay = "free_only";
  if (
    lower.includes("pay") ||
    lower.includes("pricing") ||
    lower.includes("tier") ||
    lower.includes("budget") ||
    lower.includes("cost") ||
    lower.includes("subscription")
  )
    willingnessToPay = "paid_signal";

  let targetUser = "Founder & Operator";
  if (post.subreddit.toLowerCase().includes("sales"))
    targetUser = "Sales & Outreach Lead";
  else if (post.subreddit.toLowerCase().includes("marketing"))
    targetUser = "Growth Marketer";
  else if (
    post.subreddit.toLowerCase().includes("webdev") ||
    post.subreddit.toLowerCase().includes("react")
  )
    targetUser = "Software Engineer";
  else if (post.subreddit.toLowerCase().includes("ecommerce"))
    targetUser = "Store Owner";
  else if (post.subreddit.toLowerCase().includes("smallbusiness"))
    targetUser = "Small Business Owner";

  const painTitle =
    post.title.length > 80 ? post.title.slice(0, 77) + "..." : post.title;
  const painBody =
    post.selftext && post.selftext.trim().length > 30
      ? post.selftext.slice(0, 300)
      : `Discussions in r/${post.subreddit} reveal recurring friction around "${post.title}", with users actively searching for simpler and more automated alternatives.`;

  const isHighAcuity = sentiment === "desperate" || sentiment === "angry";
  const painIntensity = isHighAcuity
    ? willingnessToPay === "paid_signal"
      ? 9
      : 8
    : sentiment === "frustrated"
      ? 6
      : 4;
  const urgency = isHighAcuity ? 9 : sentiment === "frustrated" ? 6 : 4;
  const monetizationScore =
    willingnessToPay === "paid_signal" ? (isHighAcuity ? 9 : 7) : 3;
  const confidenceScore = isHighAcuity ? 0.9 : 0.82;
  const problemCategory: ProblemCategory =
    willingnessToPay === "paid_signal" || /\$|price|pricing|cost|subscription/.test(lower)
      ? "pricing"
      : /\b(down|broken|fail|outage|crash|bug)\b/.test(lower)
        ? "reliability"
        : /\b(onboard|setup|signup|getting started)\b/.test(lower)
          ? "onboarding"
          : "workflow";
  const urgencySignals: UrgencySignals = {
    level: isHighAcuity ? "acute" : sentiment === "frustrated" ? "mild" : "none",
    acuteFrustration: isHighAcuity,
    signals: isHighAcuity
      ? ["high-acuity language detected in post"]
      : [],
  };
  const postSentiment: PostSentiment =
    sentiment === "curious"
      ? "neutral"
      : /\b(but|however|although|mixed|sometimes)\b/.test(lower)
        ? "mixed"
        : "negative";
  const supportQuote = (post.selftext?.trim() || post.title || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 280);
  const evidenceQuotes: GroundedEvidenceQuote[] =
    supportQuote.length >= MIN_QUOTE_LENGTH
      ? [{ quote: supportQuote, source: "post", verified: true }]
      : [];

  return [
    {
      title: painTitle,
      body: painBody,
      targetUser,
      competingProducts: [],
      willingnessToPay,
      featureRequested: "Automated workflow tool to solve this bottleneck",
      originalLanguage: detectedLang,
      confidenceScore,
      evidenceQuotes,
      counterEvidence: [],
      problemCategory,
      urgencySignals,
      postSentiment,
      painIntensity,
      urgency,
      monetizationScore,
      marketMaturity: 4,
      budget: [],
      switchingCosts: "",
      triedSolutions: [],
      sentiment,
      difficulty: "side_project",
      url: post.url,
      author: post.author,
      subreddit: post.subreddit,
      schemaVersion: CURRENT_EXTRACTION_SCHEMA_VERSION,
      promptVersion: "local_heuristic",
      rawResponse: "local_heuristic_nlp_extraction",
    },
  ];
}

// ---------------------------------------------------------------------------
// Competitor metadata resolution
// ---------------------------------------------------------------------------

/**
 * Uses AI to resolve metadata (description, official URL, category) for a tool by name.
 */
export async function resolveCompetitorMetadata(name: string) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return { description: null, url: null, category: null };
  }

  const systemPrompt = `You are a SaaS and software industry market intelligence expert.
Given a tool or company name, provide:
1. A concise (1-2 sentence) objective description of what they do and their core value proposition.
2. Their official canonical website URL (absolute URL starting with https://).
3. A broad industry category (e.g., CRM, Analytics, Project Management, E-commerce, DevOps, Developer Tools, Billing, etc.).

Return ONLY valid JSON:
{
  "description": "string",
  "url": "string or null",
  "category": "string or null"
}`;

  const baseUrl = str("OPENROUTER_BASE_URL", "https://openrouter.ai");

  try {
    const response = await fetchAiWithTimeout(
      `${baseUrl}/api/v1/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "ThreddIQ - Competitor Intel Engine",
        },
        body: JSON.stringify({
          model: DEFAULT_AI_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Tool name: "${name}"` },
          ],
          response_format: { type: "json_object" },
        }),
      },
    );

    if (!response.ok) return { description: null, url: null, category: null };

    const data = (await response.json()) as OpenRouterChatCompletionResponse;
    const rawContent = extractMessageContent(
      data?.choices?.[0]?.message?.content,
    );
    const cleaned = stripReasoningTokens(rawContent);
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace === -1 || lastBrace === -1) {
      return { description: null, url: null, category: null };
    }

    const parsed = JSON.parse(cleaned.substring(firstBrace, lastBrace + 1)) as {
      description?: string;
      url?: string;
      category?: string;
    };

    return {
      description: parsed.description || null,
      url: parsed.url || null,
      category: parsed.category || null,
    };
  } catch (err) {
    logger.error(
      {
        event: "ai.metadata_resolution_failed",
        model: name,
        error: err instanceof Error ? err.message : String(err),
      },
      "AI metadata resolution failed",
    );
    return { description: null, url: null, category: null };
  }
}
