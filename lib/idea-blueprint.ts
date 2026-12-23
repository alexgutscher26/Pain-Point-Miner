/**
 * Per-idea product blueprints for the "Build this with your agent" spec.
 *
 * A blueprint turns the selected opportunity's own title, friction, evidence,
 * and buyer language into concrete build guidance: core domain object, workflow,
 * routes, schema, templates, metrics, integrations, and acceptance tests.
 */

export type IdeaBlueprintInput = {
  ideaTitle: string;
  customer: string;
  market: string;
  category?: string;
  pain: {
    title: string;
    description: string;
    subreddits?: string[];
    communityVoices?: string[];
    language?: string[];
    angles?: string[];
    triedSolutions?: string[];
    userLanguage?: {
      overview: string;
      sections: { label: string; summary?: string; examples?: string[] }[];
    } | null;
    cluster?: {
      competitorIntel?: { name: string }[] | null;
    } | null;
  };
};

export type BlueprintEntity = {
  singular: string;
  plural: string;
  routeSlug: string;
  tableName: string;
  foreignKey: string;
  eventPrefix: string;
};

export type BlueprintStep = { name: string; detail: string };
export type BlueprintFeature = { name: string; detail: string };
export type BlueprintTable = { name: string; columns: string };

export type IdeaBlueprintBase = {
  label: string;
  promise: string;
  entity: BlueprintEntity;
  coreObject: string;
  workflow: BlueprintStep[];
  coreFields: string[];
  relatedTables: BlueprintTable[];
  tailoredFeatures: BlueprintFeature[];
  templates: string[];
  aiOutput: string;
  copilotExamples: string[];
  dashboardMetrics: string[];
  integrations: string[];
  uiNotes: string[];
  northStar: string;
  supportMetrics: string[];
  events: string[];
  acceptanceCriteria: string[];
  securityNotes: string[];
  scoringFactors: string[];
  seedExamples: string[];
  alerts: string[];
};

export type IdeaBlueprint = IdeaBlueprintBase & {
  key: string;
  rationale: string;
  focusTerms: string[];
};

type BlueprintArchetype = IdeaBlueprintBase & {
  key: string;
  strong: string[];
  weak: string[];
};

function clean(value: string | null | undefined): string {
  return (value ?? "").replace(/\r\n/g, "\n").trim();
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasPhrase(haystack: string, phrase: string): boolean {
  const needle = normalizeText(phrase);
  if (!needle) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\b${escaped}(?:s|es)?\\b`, "i");
  return pattern.test(haystack);
}

function shorten(value: string, maxLength: number): string {
  const text = clean(value);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trim()}…`;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "for",
  "to",
  "of",
  "and",
  "or",
  "with",
  "without",
  "in",
  "on",
  "from",
  "by",
  "is",
  "are",
  "how",
  "why",
  "what",
  "when",
  "your",
  "you",
  "this",
  "that",
  "it",
  "but",
  "not",
  "no",
  "more",
  "most",
  "into",
  "over",
  "under",
  "than",
  "then",
  "all",
  "can",
  "will",
  "their",
  "they",
  "our",
  "out",
  "up",
  "about",
  "after",
  "before",
  "every",
  "tool",
  "app",
  "software",
  "platform",
  "saas",
  "automated",
  "automation",
  "instant",
  "streamlined",
  "simple",
  "best",
  "faster",
  "new",
  "using",
  "use",
  "need",
  "needs",
  "want",
  "wants",
  "make",
  "makes",
  "get",
  "gets",
  "manual",
]);

function fallbackEntity(input: IdeaBlueprintInput): BlueprintEntity {
  const text = normalizeText(
    `${input.ideaTitle} ${input.pain.title} ${input.pain.description}`,
  );
  const candidates: Array<[RegExp, BlueprintEntity]> = [
    [
      /\b(scope creep|change request|change order|revision|approval workflow)\b/,
      {
        singular: "Change Request",
        plural: "Change Requests",
        routeSlug: "change-requests",
        tableName: "change_requests",
        foreignKey: "change_request_id",
        eventPrefix: "change_request",
      },
    ],
    [
      /\b(habit|routine|streak)\b/,
      {
        singular: "Habit",
        plural: "Habits",
        routeSlug: "habits",
        tableName: "habits",
        foreignKey: "habit_id",
        eventPrefix: "habit",
      },
    ],
    [
      /\b(job application|applicant|resume|cv)\b/,
      {
        singular: "Application",
        plural: "Applications",
        routeSlug: "applications",
        tableName: "applications",
        foreignKey: "application_id",
        eventPrefix: "application",
      },
    ],
    [
      /\b(meeting|note|notes|transcript|summarizer|summary)\b/,
      {
        singular: "Note",
        plural: "Notes",
        routeSlug: "notes",
        tableName: "notes",
        foreignKey: "note_id",
        eventPrefix: "note",
      },
    ],
    [
      /\b(copy|headline|landing page|ad copy|funnel)\b/,
      {
        singular: "Copy Draft",
        plural: "Copy Drafts",
        routeSlug: "copy-drafts",
        tableName: "copy_drafts",
        foreignKey: "copy_draft_id",
        eventPrefix: "copy_draft",
      },
    ],
    [
      /\b(website|site builder|web page|homepage|builder)\b/,
      {
        singular: "Page",
        plural: "Pages",
        routeSlug: "pages",
        tableName: "pages",
        foreignKey: "page_id",
        eventPrefix: "page",
      },
    ],
    [
      /\b(planner|roadmap|blueprint|playbook)\b/,
      {
        singular: "Plan",
        plural: "Plans",
        routeSlug: "plans",
        tableName: "plans",
        foreignKey: "plan_id",
        eventPrefix: "plan",
      },
    ],
    [
      /\b(intake|intake form)\b/,
      {
        singular: "Request",
        plural: "Requests",
        routeSlug: "requests",
        tableName: "requests",
        foreignKey: "request_id",
        eventPrefix: "request",
      },
    ],
    [
      /\b(loyalty|reward|rewards|membership|punch card)\b/,
      {
        singular: "Member",
        plural: "Members",
        routeSlug: "members",
        tableName: "members",
        foreignKey: "member_id",
        eventPrefix: "member",
      },
    ],
    [
      /\b(invoice|billing|payment|receipt|bookkeeping|payable|receivable)\b/,
      {
        singular: "Invoice",
        plural: "Invoices",
        routeSlug: "invoices",
        tableName: "invoices",
        foreignKey: "invoice_id",
        eventPrefix: "invoice",
      },
    ],
    [
      /\b(report|analytics|dashboard|metric|summary|brief)\b/,
      {
        singular: "Report",
        plural: "Reports",
        routeSlug: "client-reports",
        tableName: "client_reports",
        foreignKey: "report_id",
        eventPrefix: "report",
      },
    ],
    [
      /\b(contract|document|policy|proposal|template|spec|doc)\b/,
      {
        singular: "Document",
        plural: "Documents",
        routeSlug: "documents",
        tableName: "documents",
        foreignKey: "document_id",
        eventPrefix: "document",
      },
    ],
    [
      /\b(campaign|newsletter|podcast|episode|clip|content|blog post|social post|video)\b/,
      {
        singular: "Asset",
        plural: "Assets",
        routeSlug: "assets",
        tableName: "content_assets",
        foreignKey: "asset_id",
        eventPrefix: "asset",
      },
    ],
    [
      /\b(project|workflow|task|initiative|sprint|deliverable)\b/,
      {
        singular: "Project",
        plural: "Projects",
        routeSlug: "projects",
        tableName: "projects",
        foreignKey: "project_id",
        eventPrefix: "project",
      },
    ],
    [
      /\b(request|ticket|intake|inquiry|order request|submission)\b/,
      {
        singular: "Request",
        plural: "Requests",
        routeSlug: "requests",
        tableName: "requests",
        foreignKey: "request_id",
        eventPrefix: "request",
      },
    ],
    [
      /\b(listing|product|catalog|sku|inventory|variant)\b/,
      {
        singular: "Listing",
        plural: "Listings",
        routeSlug: "listings",
        tableName: "listings",
        foreignKey: "listing_id",
        eventPrefix: "listing",
      },
    ],
    [
      /\b(lead|prospect|contact|deal|opportunity)\b/,
      {
        singular: "Deal",
        plural: "Deals",
        routeSlug: "deals",
        tableName: "deals",
        foreignKey: "deal_id",
        eventPrefix: "deal",
      },
    ],
    [
      /\b(monitor|alert|watch|signal|detector|tracker)\b/,
      {
        singular: "Monitor",
        plural: "Monitors",
        routeSlug: "monitors",
        tableName: "monitors",
        foreignKey: "monitor_id",
        eventPrefix: "monitor",
      },
    ],
    [
      /\b(job|booking|appointment|dispatch|visit|call)\b/,
      {
        singular: "Job",
        plural: "Jobs",
        routeSlug: "jobs",
        tableName: "jobs",
        foreignKey: "job_id",
        eventPrefix: "job",
      },
    ],
    [
      /\b(client|student|member|learner|participant|patient)\b/,
      {
        singular: "Client",
        plural: "Clients",
        routeSlug: "clients",
        tableName: "clients",
        foreignKey: "client_id",
        eventPrefix: "client",
      },
    ],
    [
      /\b(audit|review|check|finding|scan)\b/,
      {
        singular: "Finding",
        plural: "Findings",
        routeSlug: "findings",
        tableName: "findings",
        foreignKey: "finding_id",
        eventPrefix: "finding",
      },
    ],
    [
      /\b(plan|planner|roadmap|blueprint|playbook)\b/,
      {
        singular: "Plan",
        plural: "Plans",
        routeSlug: "plans",
        tableName: "plans",
        foreignKey: "plan_id",
        eventPrefix: "plan",
      },
    ],
  ];

  for (const [pattern, entity] of candidates) {
    if (pattern.test(text)) return entity;
  }

  return {
    singular: "Work Item",
    plural: "Work Items",
    routeSlug: "work-items",
    tableName: "work_items",
    foreignKey: "work_item_id",
    eventPrefix: "work_item",
  };
}

function createFallbackBlueprint(input: IdeaBlueprintInput): IdeaBlueprintBase {
  const friction =
    clean(input.pain.title) || clean(input.ideaTitle) || "the target problem";
  const idea = clean(input.ideaTitle) || friction;
  const customer = clean(input.customer) || "the target user";
  const entity = fallbackEntity(input);
  const singular = entity.singular.toLowerCase();
  const plural = entity.plural.toLowerCase();
  const shortIdea = shorten(idea, 44);
  const shortFriction = shorten(friction, 64);
  const focusPhrase =
    extractFocusTerms(input, []).slice(0, 3).join(" ") || singular;
  const notesTableName =
    entity.tableName === "notes"
      ? "note_comments"
      : `${entity.tableName}_notes`;

  return {
    label: "Focused workflow SaaS",
    promise: `resolve "${shortFriction}" in minutes with a clear ${singular} workflow`,
    entity,
    coreObject: `a ${singular} with the inputs, workflow state, AI output, and history needed to resolve "${shortFriction}"`,
    workflow: [
      {
        name: "Capture",
        detail: `Create or import a ${singular} with the minimum inputs needed for "${shortFriction}" (guided form, CSV import, or inbound webhook). Validate required fields and deduplicate submissions.`,
      },
      {
        name: "Process",
        detail: `Run a deterministic workflow tailored to "${shortFriction}": normalize inputs, enrich from allowed sources, track status (queued, running, needs review, completed, failed), retry transient errors, and store artifacts.`,
      },
      {
        name: "Enrich with AI",
        detail: `Generate an evidence-backed output for the ${singular} (summary, prioritized recommendations, next actions) with citations to the ${singular} inputs and buyer quotes. Allow regeneration and human edits.`,
      },
      {
        name: "Act",
        detail: `Let ${customer} review, approve, comment, export, share, or advance the ${singular}. Log every action in an activity timeline.`,
      },
      {
        name: "Measure",
        detail: `Show this idea's outcome metrics on the dashboard: ${plural} completed, time to first value, open items needing attention, and weekly trend.`,
      },
    ],
    coreFields: [
      "title",
      "summary",
      "source",
      "status enum queued/running/needs_review/completed/failed/archived",
      "priority",
      "score",
      "ai_output jsonb",
      "source_url nullable",
      "assigned_to",
      "due_at",
    ],
    relatedTables: [
      {
        name: `${entity.tableName}_events`,
        columns: `id, ${entity.foreignKey}, type, message, metadata jsonb, actor_id nullable, created_at`,
      },
      {
        name: `${notesTableName}`,
        columns: `id, ${entity.foreignKey}, author_id, body, created_at, updated_at`,
      },
    ],
    tailoredFeatures: [
      {
        name: "Idea-native outcome view",
        detail: `Design the primary ${singular} screen around "${shortFriction}" for ${customer}. A user must complete the core job end to end without leaving the ${singular} page; tailor fields, empty states, and sample output to "${shortIdea}" rather than shipping a generic CRUD dashboard.`,
      },
      {
        name: `${focusPhrase} outcome checklist`,
        detail: `Give every ${singular} a visible checklist that proves "${shortFriction}" was handled: capture the required ${focusPhrase} inputs, show the processing and AI result, and record approval so ${customer} can finish in one session.`,
      },
      {
        name: "Guided intake and import",
        detail: `A short ${singular} creation form plus CSV import and an inbound webhook so ${customer} can capture "${shortFriction}" from wherever it starts.`,
      },
      {
        name: "Resolution workflow with run history",
        detail: `Durable background processing tailored to "${shortFriction}" with step logs, retries, cancel/rerun, and clear failure reasons.`,
      },
      {
        name: "Evidence-grounded AI output",
        detail: `A structured AI result for each ${singular} that cites its inputs and buyer quotes, supports edits, and falls back deterministically when AI is unavailable.`,
      },
      {
        name: "Review, approval, and sharing loop",
        detail: `Assign, comment, approve, export, and share a read-only ${singular} view with expiry and revocation.`,
      },
      {
        name: "Idea-specific priority score",
        detail: `A transparent score for each ${singular} built from configurable factors (impact, urgency, confidence, effort) with a visible breakdown.`,
      },
      {
        name: "Attention queue and digest",
        detail: `Flag ${plural} that are stuck, failed, or high priority, and include them in a daily or weekly digest.`,
      },
    ],
    templates: [
      `${shortIdea} quick-start`,
      `${focusPhrase} resolution flow`,
      `Weekly ${singular} review`,
    ],
    aiOutput: `a structured summary and prioritized next actions for the ${singular} with citations to the inputs and buyer quotes`,
    copilotExamples: [
      `What needs attention in my ${plural} this week?`,
      `Draft ${focusPhrase} next steps for this ${singular} using the evidence.`,
      `Which ${plural} are at risk and why?`,
    ],
    dashboardMetrics: [
      `Completed ${plural} this week`,
      `Time to complete a ${singular}`,
      `Open ${plural} needing attention`,
      `AI output approval rate`,
    ],
    integrations: [
      "CSV import/export",
      "Signed inbound webhook endpoint and REST API",
      "Slack notifications via webhook",
      "Email delivery via Resend",
    ],
    uiNotes: [
      `Use a filterable ${singular} table with status chips, a detail page with the AI result and citations, and a compact dashboard of open work.`,
    ],
    northStar: `completed ${plural} per active workspace per week`,
    supportMetrics: [
      `time to first completed ${singular}`,
      "onboarding completion rate",
      "trial-to-paid conversion",
      "weekly active workspaces",
      "AI fallback rate",
      "workflow failure rate",
    ],
    events: [
      `${entity.eventPrefix}_created`,
      `${entity.eventPrefix}_completed`,
      `${entity.eventPrefix}_shared`,
    ],
    acceptanceCriteria: [
      `A new user can create, process, and review a ${singular} end to end with seeded sample data.`,
      `The automated workflow for "${shortFriction}" records step logs, retries transient failures, and blocks completion on failed validation.`,
      "AI output cites workspace evidence, is editable, and falls back deterministically when the AI provider is unavailable.",
      `The dashboard shows ${plural} completed and time to complete a ${singular}, and updates after workflow actions.`,
    ],
    securityNotes: [
      "Validate and escape all imported content; encrypt source API tokens and webhook secrets; respect rate limits and terms on any connected source.",
    ],
    scoringFactors: ["impact", "urgency", "confidence", "effort"],
    seedExamples: [
      `New ${focusPhrase} ${singular} for "${shortFriction}" awaiting review`,
      `Completed ${singular} with an approved AI summary and two citations`,
      `${entity.singular} stuck in the workflow with a visible failure reason`,
    ],
    alerts: [
      `A high-priority ${singular} has not moved in 48 hours`,
      "A workflow run failed and needs attention",
      `Weekly digest of open and at-risk ${plural}`,
    ],
  };
}

function extractFocusTerms(
  input: IdeaBlueprintInput,
  matchedKeywords: string[],
): string[] {
  const text = normalizeText(`${input.ideaTitle} ${input.pain.title}`);
  const tokens = text
    .split(" ")
    .filter(
      (token) =>
        token.length >= 3 && !STOP_WORDS.has(token) && !/^\d+$/.test(token),
    );
  const result: string[] = [];
  for (const term of [...matchedKeywords, ...tokens]) {
    const cleaned = clean(term).toLowerCase();
    if (cleaned && !result.includes(cleaned)) result.push(cleaned);
    if (result.length >= 6) break;
  }
  return result;
}

export function buildIdeaBlueprint(input: IdeaBlueprintInput): IdeaBlueprint {
  const headline = normalizeText(`${input.ideaTitle} ${input.pain.title}`);
  const evidence = normalizeText(
    [
      input.pain.description,
      ...(input.pain.language ?? []),
      input.pain.userLanguage?.overview ?? "",
      ...(input.pain.userLanguage?.sections ?? []).flatMap((section) => [
        section.label,
        section.summary ?? "",
        ...(section.examples ?? []),
      ]),
    ].join(" "),
  );

  const formatOverride =
    /\b(website builder|site builder|page builder|landing page|web page)\b/.test(
      headline,
    );
  let best: BlueprintArchetype | null = null;
  let bestScore = 0;
  let bestStrongMatches = 0;
  let bestHeadlineStrong = 0;
  let bestMatches: string[] = [];

  for (const archetype of BLUEPRINTS) {
    let score = 0;
    let strongMatches = 0;
    let headlineStrong = 0;
    const matched: string[] = [];
    for (const keyword of archetype.strong) {
      if (hasPhrase(headline, keyword)) {
        score += 6;
        strongMatches += 1;
        headlineStrong += 1;
        matched.push(keyword);
      } else if (hasPhrase(evidence, keyword)) {
        score += 2;
        strongMatches += 1;
        matched.push(keyword);
      }
    }
    for (const keyword of archetype.weak) {
      if (hasPhrase(headline, keyword)) {
        score += 1.5;
      } else if (hasPhrase(evidence, keyword)) {
        score += 0.5;
      }
    }
    if (score > bestScore) {
      best = archetype;
      bestScore = score;
      bestStrongMatches = strongMatches;
      bestHeadlineStrong = headlineStrong;
      bestMatches = matched;
    }
  }

  if (
    !best ||
    bestStrongMatches === 0 ||
    bestScore < 3 ||
    (formatOverride && bestHeadlineStrong === 0)
  ) {
    const fallback = createFallbackBlueprint(input);
    return {
      ...fallback,
      key: "focused_workflow",
      rationale:
        "No single product pattern matched cleanly; this blueprint is derived from the idea title, friction, and buyer language.",
      focusTerms: extractFocusTerms(input, []),
    };
  }

  const { key, label, strong: _strong, weak: _weak, ...base } = best;
  const matchedKeywords = Array.from(new Set(bestMatches));
  const rationale =
    matchedKeywords.length > 0
      ? `Matched ${label.toLowerCase()} signals: ${matchedKeywords.slice(0, 5).join(", ")}.`
      : `Selected the ${label.toLowerCase()} blueprint from the idea title and friction.`;

  return {
    ...base,
    key,
    label,
    rationale,
    focusTerms: extractFocusTerms(input, matchedKeywords),
  };
}

const BLUEPRINTS: BlueprintArchetype[] = [
  {
    key: "deliverability",
    label: "Email deliverability & sending health",
    strong: [
      "deliverability",
      "inbox placement",
      "spam folder",
      "spf",
      "dkim",
      "dmarc",
      "sending domain",
      "warm up",
      "warmup",
      "email warmup",
      "dns record",
      "domain reputation",
      "bounce list",
      "hard bounce",
      "smtp relay",
    ],
    weak: [
      "bounce",
      "cold email",
      "outreach",
      "email",
      "mailbox",
      "sender",
      "dns",
      "domain",
      "sequence",
    ],
    promise:
      "restore inbox placement and fix sending authentication gaps before the next campaign",
    entity: {
      singular: "Sending Domain",
      plural: "Sending Domains",
      routeSlug: "domains",
      tableName: "sending_domains",
      foreignKey: "domain_id",
      eventPrefix: "domain",
    },
    coreObject:
      "a sending domain or mailbox group with its authentication records, warm-up state, and placement test history",
    workflow: [
      {
        name: "Capture",
        detail:
          "Add a sending domain or mailbox group, store its DNS/ESP provider details, and set target seed inboxes and daily volume limits.",
      },
      {
        name: "Process",
        detail:
          "Run SPF, DKIM, and DMARC checks, schedule inbox placement tests, ingest bounces and complaints, and detect DNS drift after setup.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Generate a deliverability diagnosis that cites failed checks and placement results, explains likely causes, and proposes fixes. Never invent DNS values or test outcomes.",
      },
      {
        name: "Act",
        detail:
          "Guide fix verification, pause risky domains, adjust warm-up limits, approve copy or sequence changes, and export shareable audits.",
      },
      {
        name: "Measure",
        detail:
          "Show domain health score, inbox placement rate, bounce rate, warm-up stage, and open recommendations on the dashboard.",
      },
    ],
    coreFields: [
      "domain_name",
      "provider",
      "dns_provider",
      "spf_status",
      "dkim_status",
      "dmarc_status",
      "warmup_stage",
      "daily_send_limit",
      "placement_rate",
      "bounce_rate",
      "health_score",
      "status enum active/warning/paused",
      "last_checked_at",
      "notes",
    ],
    relatedTables: [
      {
        name: "dns_checks",
        columns:
          "id, domain_id, record_type enum spf/dkim/dmarc/mx, status enum pass/warn/fail, observed_value, expected_value, checked_at",
      },
      {
        name: "placement_tests",
        columns:
          "id, domain_id, seed_mailbox, inbox_placement enum inbox/spam/missing, subject, sent_at, result jsonb",
      },
      {
        name: "warmup_steps",
        columns:
          "id, domain_id, day_number, target_volume, status enum pending/sent/skipped, completed_at",
      },
      {
        name: "deliverability_events",
        columns:
          "id, domain_id, type enum bounce/complaint/dns_change/placement_change, severity, payload jsonb, occurred_at",
      },
    ],
    tailoredFeatures: [
      {
        name: "Sending-domain inventory and authentication audit",
        detail:
          "Add each domain, run SPF/DKIM/DMARC checks, show observed vs expected records, and alert when DNS changes after setup.",
      },
      {
        name: "Inbox placement tests",
        detail:
          "Send controlled test messages to seed mailboxes and record whether each lands in inbox, spam, or missing, with headers or evidence stored.",
      },
      {
        name: "Warm-up scheduler",
        detail:
          "Generate a safe daily volume ramp, enforce caps, and pause sending automatically when bounce, complaint, or spam-placement thresholds are crossed.",
      },
      {
        name: "Bounce and complaint suppression",
        detail:
          "Ingest bounce and complaint events with reason codes, auto-add to a suppression list, and show which contacts should be removed.",
      },
      {
        name: "AI deliverability diagnosis",
        detail:
          "Explain why a domain is at risk using only failed checks and placement results, with a ranked fix checklist and draft DNS or formatting corrections for human approval.",
      },
      {
        name: "Pre-send preflight check",
        detail:
          "Before a campaign or sequence launches, check domain health, tracking domains, and listed copy risks, and block sending when critical checks fail.",
      },
    ],
    templates: [
      "New sending domain audit",
      "14-day mailbox warm-up ramp",
      "Inbox placement test",
    ],
    aiOutput:
      "a ranked deliverability diagnosis with cited DNS checks, placement results, and a fix checklist",
    copilotExamples: [
      "Why is this domain landing in spam?",
      "Draft a DNS fix checklist from the latest failed checks.",
      "Which domains should I pause before the next campaign?",
    ],
    dashboardMetrics: [
      "Domain health score",
      "Inbox placement rate",
      "Bounce rate",
      "Open deliverability issues",
    ],
    integrations: [
      "DNS provider APIs (Cloudflare, Route 53) for read-only record checks",
      "ESP/SMTP provider APIs (Postmark, SendGrid, Resend) for events and seed-test sending",
      "Seed mailbox providers (Google Workspace, Microsoft 365)",
      "Slack alerts via webhook",
      "CSV import for domains and suppression lists",
    ],
    uiNotes: [
      "A domain health table with SPF/DKIM/DMARC status chips and last-checked timestamps.",
      "A domain detail view with a placement-test matrix (inbox vs spam), DNS check history, and AI fix checklist.",
    ],
    northStar:
      "healthy sending domains with passing placement tests per active workspace per week",
    supportMetrics: [
      "time to first domain audit",
      "placement-test completion rate",
      "mean time to fix failed DNS checks",
      "trial-to-paid conversion",
      "weekly active workspaces",
    ],
    events: [
      "domain_added",
      "dns_check_failed",
      "placement_test_completed",
      "warmup_paused",
    ],
    acceptanceCriteria: [
      "A sending domain audit returns SPF, DKIM, and DMARC results with timestamps and alerts on later DNS drift.",
      "An inbox placement test records inbox, spam, or missing status for each seed mailbox.",
      "The warm-up scheduler enforces its daily cap and pauses when the bounce or complaint threshold is crossed.",
      "AI deliverability diagnosis cites the failed checks or placement results it references and never fabricates DNS values.",
    ],
    securityNotes: [
      "Encrypt ESP/DNS API tokens and webhook secrets at rest; request read-only scopes where possible.",
      "Redact seed mailbox addresses and message contents from logs; rate-limit test sends.",
    ],
    scoringFactors: [
      "inbox placement rate",
      "sending volume at risk",
      "fix urgency",
      "fix effort",
    ],
    seedExamples: [
      "Primary domain with DKIM passing and DMARC in monitor mode",
      "New domain on day 3 of a 14-day warm-up with a failing SPF record",
      "Mailbox group at 92% inbox placement with two open alerts",
    ],
    alerts: [
      "A sending domain SPF, DKIM, or DMARC check turns to fail",
      "A placement test lands in spam or goes missing",
      "Bounce or complaint rate crosses the warm-up pause threshold",
    ],
  },
  {
    key: "monitoring",
    label: "Monitoring, alerts & incident triage",
    strong: [
      "monitor",
      "monitoring",
      "alert",
      "incident",
      "uptime",
      "webhook failure",
      "silent fail",
      "silent failure",
      "dead letter",
      "status page",
      "churn signal",
      "price change",
      "competitor change",
      "outage",
      "drift detection",
      "watchlist",
      "heartbeat",
    ],
    weak: [
      "webhook",
      "failure",
      "failed",
      "downtime",
      "status",
      "logs",
      "watch",
      "tracking",
      "changes",
      "trigger",
    ],
    promise:
      "catch failures and meaningful changes in minutes and show exactly what broke and what to do next",
    entity: {
      singular: "Monitor",
      plural: "Monitors",
      routeSlug: "monitors",
      tableName: "monitors",
      foreignKey: "monitor_id",
      eventPrefix: "monitor",
    },
    coreObject:
      "a monitor with a source, check rules, check history, and linked incidents",
    workflow: [
      {
        name: "Capture",
        detail:
          "Create a monitor with its target source, check type, interval, and thresholds, or connect an inbound webhook heartbeat.",
      },
      {
        name: "Process",
        detail:
          "Run scheduled checks or ingest events, evaluate rules, deduplicate noise, and open or update an incident when thresholds break.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Explain what changed, cite the failed checks or payloads, rank severity, and propose remediation steps. Never fabricate check results.",
      },
      {
        name: "Act",
        detail:
          "Notify the right people, assign an owner, pause or adjust rules, acknowledge or resolve incidents, and keep an audit trail.",
      },
      {
        name: "Measure",
        detail:
          "Show active monitors, open incidents, mean time to acknowledge and resolve, and weekly reliability trend.",
      },
    ],
    coreFields: [
      "name",
      "target_source",
      "check_type enum uptime/webhook_heartbeat/page_change/custom",
      "interval_minutes",
      "rule_threshold",
      "is_active",
      "status enum healthy/degraded/failed/paused",
      "severity",
      "last_checked_at",
      "last_triggered_at",
      "incident_count",
      "owner_id",
      "notes",
    ],
    relatedTables: [
      {
        name: "monitor_checks",
        columns:
          "id, monitor_id, status enum ok/failed/degraded, latency_ms, details jsonb, checked_at",
      },
      {
        name: "incidents",
        columns:
          "id, monitor_id, title, severity, status enum open/acknowledged/resolved, summary, started_at, resolved_at, assigned_to",
      },
      {
        name: "alert_rules",
        columns:
          "id, monitor_id, condition, threshold, window_minutes, channel enum email/slack/webhook, is_enabled",
      },
      {
        name: "incident_events",
        columns:
          "id, incident_id, actor_id nullable, type, message, metadata jsonb, created_at",
      },
    ],
    tailoredFeatures: [
      {
        name: "Source monitors and inbound webhook watch",
        detail:
          "Support HTTP uptime/status checks with SSRF protection, inbound webhook heartbeats, and manual URL or RSS checks with clear setup validation.",
      },
      {
        name: "Threshold rule builder",
        detail:
          "Let users combine conditions (consecutive failures, error count, latency, content change) with testable previews and per-rule quiet hours.",
      },
      {
        name: "Incident timeline and deduplication",
        detail:
          "Group related failures into one incident, track status changes, and attach the raw check results or payloads that triggered it.",
      },
      {
        name: "Escalation and multi-channel alerts",
        detail:
          "Send in-app, email, Slack, or signed webhook alerts with acknowledgement, suppression, retries, and delivery logs.",
      },
      {
        name: "AI triage with evidence",
        detail:
          "Summarize what changed, which checks failed, and the likely cause; cite the exact checks or payloads and suggest evidence-backed next actions.",
      },
      {
        name: "Weekly reliability digest",
        detail:
          "Show incidents, mean time to acknowledge and resolve, noisy monitors, and the top repeated failure pattern.",
      },
    ],
    templates: [
      "Uptime and SSL check",
      "Inbound webhook heartbeat",
      "Scheduled page change watch",
    ],
    aiOutput:
      "an incident triage summary with cited checks, ranked likely causes, and suggested remediation steps",
    copilotExamples: [
      "What broke in the last 24 hours and why?",
      "Which monitors are too noisy?",
      "Summarize this incident and suggest next steps.",
    ],
    dashboardMetrics: [
      "Active monitors",
      "Open incidents",
      "Mean time to resolve",
      "Alert noise ratio",
    ],
    integrations: [
      "Outbound HTTP checks with SSRF protection",
      "Inbound webhooks for Make, Zapier, and custom services",
      "Slack and generic webhook alerts",
      "Email via Resend",
      "Status endpoint polling",
    ],
    uiNotes: [
      "A monitor list with status badges, last-check times, and open incident counts.",
      "An incident detail page with timeline, raw check evidence, and an AI triage panel.",
    ],
    northStar:
      "healthy active monitors and resolved incidents per active workspace per week",
    supportMetrics: [
      "time to first monitor",
      "percent of incidents acknowledged in 15 minutes",
      "mean time to resolve",
      "weekly active workspaces",
      "alert noise ratio",
    ],
    events: [
      "monitor_created",
      "incident_opened",
      "incident_acknowledged",
      "incident_resolved",
    ],
    acceptanceCriteria: [
      "A monitor runs on schedule, stores check results, and opens an incident when its rule threshold is met.",
      "Related failures are deduplicated into one incident and keep an auditable timeline.",
      "Alerts reach configured channels with retry and delivery logs and respect acknowledgement.",
      "AI triage cites the checks or payloads it summarizes and works when no AI key is configured.",
    ],
    securityNotes: [
      "Protect outbound checks against SSRF (block private IP ranges, allowlist schemes) and sign outbound webhooks.",
      "Encrypt webhook URLs and secrets; cap inbound webhook payload size and rate.",
    ],
    scoringFactors: [
      "severity",
      "number of affected users",
      "time open",
      "diagnosis confidence",
    ],
    seedExamples: [
      "Production API uptime monitor with two open incidents",
      "Zapier webhook heartbeat last seen 45 minutes ago",
      "Pricing page change monitor with one acknowledged alert",
    ],
    alerts: [
      "A monitor fails its rule threshold",
      "A webhook heartbeat misses its expected interval",
      "A scheduled check detects a page or price change",
    ],
  },
  {
    key: "pipeline",
    label: "Pipeline, CRM & outreach execution",
    strong: [
      "crm",
      "pipeline",
      "sponsorship",
      "sponsorship manager",
      "sponsorship pipeline",
      "sponsorship crm",
      "deal flow",
      "prospecting",
      "lead generation",
      "lead gen",
      "b2b prospecting",
      "contact data",
      "lead data",
      "outdated contact",
      "sales pipeline",
      "sponsorship management",
      "sales outreach",
      "closing deals",
      "quota",
    ],
    weak: [
      "lead",
      "prospect",
      "sponsor",
      "deal",
      "sales",
      "contact",
      "outreach",
      "enrichment",
    ],
    promise:
      "turn raw contacts and signals into qualified deals with a clear next step",
    entity: {
      singular: "Deal",
      plural: "Deals",
      routeSlug: "deals",
      tableName: "deals",
      foreignKey: "deal_id",
      eventPrefix: "deal",
    },
    coreObject:
      "a deal or sponsorship opportunity tied to a contact, source signals, activity history, and next actions",
    workflow: [
      {
        name: "Capture",
        detail:
          "Add or import contacts and deals one by one, from CSV, or through a signed inbound webhook; map columns and normalize emails and domains.",
      },
      {
        name: "Process",
        detail:
          "Deduplicate contacts, verify email/domain fields, score fit and intent, and place the deal in the right pipeline stage.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Recommend the next best action, draft personalized outreach from cited buyer language and activity history, and flag stale or low-confidence data.",
      },
      {
        name: "Act",
        detail:
          "Create follow-up tasks, send approved drafts through the user's email, log replies and notes, and advance or close the deal.",
      },
      {
        name: "Measure",
        detail:
          "Show pipeline value, qualified deals, reply or meeting rates, and deals stalled by stage.",
      },
    ],
    coreFields: [
      "name",
      "contact_name",
      "contact_email",
      "company",
      "source",
      "stage enum new/qualified/contacted/meeting/won/lost",
      "value_cents",
      "fit_score",
      "intent_score",
      "last_activity_at",
      "next_step_at",
      "owner_id",
      "data_confidence",
    ],
    relatedTables: [
      {
        name: "contacts",
        columns:
          "id, workspace_id, deal_id nullable, name, email, company, role, source_url, data_confidence, last_verified_at",
      },
      {
        name: "deal_activities",
        columns:
          "id, deal_id, type enum note/email/call/task/stage_change, subject, body, occurred_at, actor_id",
      },
      {
        name: "outreach_drafts",
        columns:
          "id, deal_id, subject, body, status enum draft/approved/sent, citations jsonb, created_at",
      },
      {
        name: "follow_up_tasks",
        columns: "id, deal_id, title, due_at, completed_at, assigned_to",
      },
    ],
    tailoredFeatures: [
      {
        name: "CSV and inbound lead capture with deduplication",
        detail:
          "Import contacts with column mapping, normalize emails and domains, merge duplicates, and flag low-confidence or outdated records.",
      },
      {
        name: "Signal-based qualification score",
        detail:
          "Score each deal on fit and intent using configurable factors (source quality, firmographic match, engagement) with a visible breakdown.",
      },
      {
        name: "Pipeline board with stale-deal alerts",
        detail:
          "Kanban and table views with stage changes, saved filters, and alerts for deals idle beyond a threshold.",
      },
      {
        name: "AI outreach drafts grounded in quotes",
        detail:
          "Draft personalized first-touch and follow-up messages using the deal's evidence, buyer language, and activity history; require approval before sending.",
      },
      {
        name: "Follow-up task cadence",
        detail:
          "Create next-step tasks with due dates, log email and call outcomes, and pause follow-ups when a reply arrives.",
      },
      {
        name: "Deal or sponsor brief export",
        detail:
          "Generate a one-page brief or sponsorship package from the deal record with deliverables, value, metrics, and activity summary.",
      },
    ],
    templates: [
      "Inbound lead qualification",
      "Sponsorship deal brief",
      "Outbound prospect follow-up",
    ],
    aiOutput:
      "next-step recommendations and approval-ready outreach drafts with citations to deal evidence and activity history",
    copilotExamples: [
      "Which deals are stuck and what should I do next?",
      "Draft a follow-up for this sponsor using our activity history.",
      "Why is this lead scored low?",
    ],
    dashboardMetrics: [
      "Pipeline value",
      "Qualified deals",
      "Reply or meeting rate",
      "Deals stalled over 7 days",
    ],
    integrations: [
      "CSV import/export",
      "Email sending via Resend with inbound reply webhook logging",
      "Google Calendar or Cal.com for meetings",
      "Slack notifications",
      "Signed inbound webhooks and REST API",
    ],
    uiNotes: [
      "A pipeline board with stage columns plus a sortable table view.",
      "A deal detail page with activity timeline, score breakdown, and draft approval panel.",
    ],
    northStar:
      "qualified deals advanced to the next stage per active workspace per week",
    supportMetrics: [
      "time to first imported deal",
      "qualification rate",
      "reply or meeting rate",
      "weekly active workspaces",
      "stale deal rate",
    ],
    events: [
      "deal_created",
      "contact_imported",
      "outreach_draft_approved",
      "deal_stage_changed",
    ],
    acceptanceCriteria: [
      "CSV import maps columns, deduplicates contacts, and flags low-confidence records.",
      "The qualification score shows its factor breakdown and can be edited per workspace.",
      "AI outreach drafts cite deal evidence and are sent only after explicit approval.",
      "Stale deals and due follow-ups appear as alerts and in the weekly digest.",
    ],
    securityNotes: [
      "Treat contact data as personal data: support export, deletion, and source/consent tracking.",
      "Encrypt email provider credentials and verify inbound email webhook signatures.",
    ],
    scoringFactors: ["fit", "intent", "deal value", "data confidence"],
    seedExamples: [
      "Inbound sponsor deal worth $4,500 with a meeting booked",
      "Outbound lead at 30% data confidence with a stale follow-up",
      "Won deal with an approved outreach sequence and activity log",
    ],
    alerts: [
      "A qualified deal has no activity for 7 days",
      "A follow-up task is overdue",
      "A newly imported lead matches an existing deal",
    ],
  },
  {
    key: "finance",
    label: "Invoicing, payments & reconciliation",
    strong: [
      "invoice",
      "invoicing",
      "reconcile",
      "reconciliation",
      "receipt",
      "bookkeeping",
      "quickbooks",
      "xero",
      "multi currency",
      "currency",
      "swift",
      "wire",
      "payment recovery",
      "failed payment",
      "expired card",
      "involuntary churn",
      "dunning",
      "chargeback",
      "payout",
      "accounting",
      "tax compliance",
      "stripe billing",
      "subscription billing",
    ],
    weak: [
      "payment",
      "stripe",
      "expense",
      "churn",
      "retention",
      "tax",
      "bank",
      "fees",
      "quote",
      "billing",
    ],
    promise:
      "stop revenue leakage with reconciled invoices, clear fee math, and on-time collection",
    entity: {
      singular: "Invoice",
      plural: "Invoices",
      routeSlug: "invoices",
      tableName: "invoices",
      foreignKey: "invoice_id",
      eventPrefix: "invoice",
    },
    coreObject:
      "an invoice or payment record with its customer, currency, line items, fees, and collection status",
    workflow: [
      {
        name: "Capture",
        detail:
          "Create an invoice, import a bank or Stripe payout CSV, or receive payment events through signed webhooks and API pulls.",
      },
      {
        name: "Process",
        detail:
          "Validate amounts, taxes, currencies, and fees; match payments to invoices; flag discrepancies, duplicates, and missing references.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Explain variances, draft collection or dispute messages, and cite the exact invoice lines and transactions used. Never change amounts automatically.",
      },
      {
        name: "Act",
        detail:
          "Send invoices and reminders, mark payments, record adjustments with a reason, export to accounting, and route exceptions for review.",
      },
      {
        name: "Measure",
        detail:
          "Show outstanding amount, recovered or reconciled value, days to payment, and discrepancy rate on the dashboard.",
      },
    ],
    coreFields: [
      "invoice_number",
      "customer_name",
      "customer_email",
      "currency",
      "subtotal_cents",
      "fees_cents",
      "tax_cents",
      "total_cents",
      "amount_paid_cents",
      "issue_date",
      "due_date",
      "status enum draft/sent/paid/overdue/disputed/void",
      "payment_reference",
      "notes",
    ],
    relatedTables: [
      {
        name: "invoice_line_items",
        columns:
          "id, invoice_id, description, quantity, unit_price_cents, tax_rate, total_cents",
      },
      {
        name: "payments",
        columns:
          "id, invoice_id nullable, provider, external_id unique, amount_cents, currency, fee_cents, paid_at, raw jsonb",
      },
      {
        name: "reconciliation_matches",
        columns:
          "id, invoice_id, payment_id, match_type enum exact/partial/suggested, confidence, confirmed_at",
      },
      {
        name: "reminders",
        columns:
          "id, invoice_id, type enum reminder/dunning/dispute, status, scheduled_at, sent_at",
      },
    ],
    tailoredFeatures: [
      {
        name: "Invoice and payment ingestion",
        detail:
          "Create invoices manually, import bank/payout CSVs, and receive signed payment webhooks with idempotent processing.",
      },
      {
        name: "Currency and fee calculator",
        detail:
          "Convert currencies with dated rates, apply processor and intermediary fees, and show the exact net amount with the calculation visible.",
      },
      {
        name: "Reconciliation workbench",
        detail:
          "Suggest invoice-to-payment matches by amount, reference, date, and customer; let users confirm, split, or reject matches.",
      },
      {
        name: "Discrepancy and overdue detection",
        detail:
          "Flag underpayments, duplicate payments, fee deductions, and overdue invoices with severity and a plain-language reason.",
      },
      {
        name: "AI collection and dispute drafts",
        detail:
          "Draft reminder, dunning, or dispute messages grounded in invoice lines and payment evidence; require approval before sending.",
      },
      {
        name: "Accounting export and audit trail",
        detail:
          "Export CSV/JSON (and an accounting-friendly ledger format) plus a full action log for every adjustment.",
      },
    ],
    templates: [
      "Cross-border invoice check",
      "Failed payment recovery",
      "Monthly payout reconciliation",
    ],
    aiOutput:
      "a variance explanation and approval-ready customer message citing the invoice, payment, and fee records",
    copilotExamples: [
      "Why is this payout shorter than the invoice total?",
      "Draft a payment reminder for this overdue invoice.",
      "Which invoices are unmatched this month?",
    ],
    dashboardMetrics: [
      "Outstanding amount",
      "Recovered or reconciled value",
      "Overdue invoices",
      "Unmatched payments",
    ],
    integrations: [
      "Stripe payouts and signed webhooks",
      "CSV bank and payment imports",
      "Accounting export format for QuickBooks or Xero",
      "Email reminders via Resend",
      "Slack alerts for large variances",
    ],
    uiNotes: [
      "An invoice table with status chips, amounts, and discrepancy flags.",
      "A reconciliation split view comparing invoice lines with matched payment records.",
    ],
    northStar: "invoices reconciled or recovered per active workspace per week",
    supportMetrics: [
      "time to first reconciled invoice",
      "reconciliation rate",
      "days to payment",
      "weekly active workspaces",
      "discrepancy rate",
    ],
    events: [
      "invoice_created",
      "payment_matched",
      "discrepancy_flagged",
      "reminder_sent",
    ],
    acceptanceCriteria: [
      "Payment webhooks are idempotent and never double-credit an invoice.",
      "Reconciliation shows the exact math for every match and lets users confirm, split, or reject suggestions.",
      "A currency conversion or fee discrepancy produces a visible explanation and a draft message with cited records.",
      "Exports produce valid CSV and JSON with currency and amounts stored in minor units.",
    ],
    securityNotes: [
      "Never store raw card numbers; rely on Stripe tokens and PCI-compliant providers.",
      "Encrypt bank and payment data, restrict access by role, and log every financial adjustment in the audit log.",
    ],
    scoringFactors: [
      "amount at risk",
      "age of issue",
      "dispute confidence",
      "manual effort to fix",
    ],
    seedExamples: [
      "Overdue invoice with an underpayment caused by wire fees",
      "Matched payout covering five invoices with one duplicate flagged",
      "Draft EUR invoice waiting for reconciliation",
    ],
    alerts: [
      "An invoice is overdue by 3 days",
      "A payment amount does not match the invoice total",
      "A failed payment or dispute needs review",
    ],
  },
  {
    key: "documents",
    label: "Document review, contracts & compliance evidence",
    strong: [
      "contract",
      "redline",
      "msa",
      "contract review",
      "compliance",
      "soc2",
      "soc 2",
      "evidence pack",
      "documentation drift",
      "api documentation",
      "api docs",
      "legal review",
      "template update",
      "document review",
      "version drift",
      "audit evidence",
      "sdk sync",
      "sdk",
      "code examples",
    ],
    weak: [
      "document",
      "documentation",
      "docs",
      "review",
      "template",
      "policy",
      "compliance",
      "version",
      "clause",
      "approval",
      "spec",
    ],
    promise:
      "cut review cycles from weeks to days with versioned documents, cited findings, and audit-ready approvals",
    entity: {
      singular: "Document",
      plural: "Documents",
      routeSlug: "documents",
      tableName: "documents",
      foreignKey: "document_id",
      eventPrefix: "document",
    },
    coreObject:
      "a versioned document under review with its checklist findings, comments, and approval state",
    workflow: [
      {
        name: "Capture",
        detail:
          "Upload or connect the contract, policy, or spec; choose a review checklist or template and assign reviewers.",
      },
      {
        name: "Process",
        detail:
          "Parse sections, store immutable versions, diff changes, run deterministic checks (required clauses, metadata, evidence coverage), and track status.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Summarize risks, gaps, or drift; cite exact sections and quotes; draft suggested edits or responses for human review. Never fabricate clause text.",
      },
      {
        name: "Act",
        detail:
          "Collect anchored comments, assign reviewers, request changes, approve a specific version, sync updates, and export a signed-off report.",
      },
      {
        name: "Measure",
        detail:
          "Show review cycle time, open high-risk findings, checklist coverage, and documents awaiting approval.",
      },
    ],
    coreFields: [
      "title",
      "doc_type enum contract/policy/spec/report/other",
      "version_label",
      "source_url",
      "content_text",
      "status enum draft/in_review/changes_requested/approved/rejected",
      "risk_level",
      "checklist_score",
      "owner_id",
      "due_at",
      "approved_at",
    ],
    relatedTables: [
      {
        name: "document_versions",
        columns:
          "id, document_id, version_number, content_text, content_hash, source, created_at",
      },
      {
        name: "document_findings",
        columns:
          "id, document_id, version_id, category, severity, summary, evidence_quote, status enum open/accepted/dismissed/resolved, resolved_by",
      },
      {
        name: "document_comments",
        columns:
          "id, document_id, version_id, author_id, body, anchor_text, resolved_at, created_at",
      },
      {
        name: "checklist_items",
        columns:
          "id, document_id, label, required, status enum missing/present/needs_review, evidence_quote",
      },
    ],
    tailoredFeatures: [
      {
        name: "Versioned upload and diff",
        detail:
          "Store every uploaded or synced version with hashes, show section-level diffs, and never overwrite prior versions.",
      },
      {
        name: "Checklist and clause coverage",
        detail:
          "Let users pick or build a checklist (for example MSA clauses, SOC2 evidence, API docs parity) and map each item to exact quoted evidence.",
      },
      {
        name: "AI review with citations",
        detail:
          "Summarize missing items, risky terms, or drift using only the document text and checklist; every finding cites a section or quote and stays editable.",
      },
      {
        name: "Review workflow",
        detail:
          "Assign reviewers, collect anchored comments, request changes, and require explicit approval on a specific version.",
      },
      {
        name: "Sync and drift checks",
        detail:
          "For specs and docs, compare a connected source (GitHub, URL, upload) against the approved version and flag drift with a readable diff.",
      },
      {
        name: "Export evidence pack",
        detail:
          "Generate a shareable read-only report or ZIP/PDF export with coverage, findings, quotes, approvals, and timestamps.",
      },
    ],
    templates: [
      "MSA redline review",
      "SOC2 evidence checklist",
      "API docs drift check",
    ],
    aiOutput:
      "a cited review memo with missing items, risky terms or drift, severity, and suggested edits tied to exact sections",
    copilotExamples: [
      "What changed between the last two versions?",
      "Which required checklist items are still missing?",
      "Draft a response to this redline citing the relevant section.",
    ],
    dashboardMetrics: [
      "Average review cycle time",
      "Open high-risk findings",
      "Checklist coverage",
      "Documents awaiting approval",
    ],
    integrations: [
      "File uploads (PDF, DOCX, Markdown)",
      "GitHub repository sync for docs and specs",
      "Google Drive or Notion import",
      "Email/Slack review notifications",
      "Signed webhooks for document updates",
    ],
    uiNotes: [
      "A document list with status, risk, and version chips.",
      "A review workspace with document viewer, checklist sidebar, and quoted findings.",
    ],
    northStar:
      "documents approved with complete checklist coverage per active workspace per week",
    supportMetrics: [
      "time to first reviewed document",
      "average review cycle time",
      "checklist coverage",
      "weekly active workspaces",
      "approval rate",
    ],
    events: [
      "document_uploaded",
      "review_started",
      "finding_accepted",
      "document_approved",
    ],
    acceptanceCriteria: [
      "Uploading a new version keeps old versions immutable and displays a readable diff.",
      "Every AI finding cites an exact section or quote from the selected version and can be edited or dismissed.",
      "Checklist coverage updates from cited evidence and blocks approval when required items are unresolved unless overridden with a reason.",
      "Export produces a complete evidence pack with version, findings, quotes, and approval timestamps.",
    ],
    securityNotes: [
      "Treat uploaded contracts and compliance evidence as confidential: encrypt at rest, restrict access by workspace role, and support retention and deletion.",
      "Sanitize parsed HTML/Markdown, cap upload size, and offer redaction before sending text to AI.",
    ],
    scoringFactors: [
      "risk severity",
      "deadline urgency",
      "missing evidence count",
      "review effort",
    ],
    seedExamples: [
      "MSA v2 with three open redlines and one high-risk clause",
      "SOC2 evidence checklist at 70% coverage",
      "API reference document with drift from the published spec",
    ],
    alerts: [
      "A review deadline is within 48 hours",
      "A high-risk finding is still open",
      "Connected documentation drifted from the approved version",
    ],
  },
  {
    key: "dispatch",
    label: "Dispatch, scheduling & client operations",
    strong: [
      "dispatch",
      "missed call",
      "answering service",
      "field service",
      "technician",
      "no show",
      "same day cancellation",
      "appointment",
      "booking",
      "patient intake",
      "turnover",
      "emergency call",
      "calendar slot",
      "job scheduling",
    ],
    weak: [
      "job",
      "calendar",
      "call",
      "patient",
      "client",
      "hvac",
      "plumber",
      "electrician",
      "contractor",
      "dental",
      "clinic",
      "doctor",
      "cleaner",
      "property management",
      "rental",
      "quote",
      "schedule",
      "sms",
    ],
    promise:
      "capture every job or call, fill the calendar, and cut no-shows without hiring a call center",
    entity: {
      singular: "Job",
      plural: "Jobs",
      routeSlug: "jobs",
      tableName: "jobs",
      foreignKey: "job_id",
      eventPrefix: "job",
    },
    coreObject:
      "a job or appointment with its customer, intake details, time slot, assignee, and completion status",
    workflow: [
      {
        name: "Capture",
        detail:
          "Create or receive a job from a call transcript, signed webhook, web form, or manual entry; capture contact, address, urgency, and preferred slot.",
      },
      {
        name: "Process",
        detail:
          "Triage service type, check service area and availability, offer or confirm slots, and schedule confirmations and reminders.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Summarize the request, flag missing details or urgent risk, and draft confirmation or reminder messages grounded in the intake record. Never invent transcript details.",
      },
      {
        name: "Act",
        detail:
          "Assign the job, sync the calendar, send confirmations and reminders, manage no-show or cancellation waitlist, mark complete, and share updates.",
      },
      {
        name: "Measure",
        detail:
          "Show booked jobs, filled cancellation slots, no-show rate, response time, and jobs at risk.",
      },
    ],
    coreFields: [
      "contact_name",
      "contact_phone",
      "contact_email",
      "address",
      "service_type",
      "urgency enum emergency/urgent/routine",
      "source enum call/form/manual/webhook",
      "status enum new/scheduled/in_progress/completed/cancelled/no_show",
      "scheduled_start",
      "scheduled_end",
      "assignee_id",
      "estimated_value_cents",
      "intake_summary",
      "recording_url nullable",
    ],
    relatedTables: [
      {
        name: "job_intake_events",
        columns:
          "id, job_id, channel enum phone/form/sms/webhook, transcript_text nullable, payload jsonb, created_at",
      },
      {
        name: "appointments",
        columns:
          "id, job_id, calendar_event_id, start_at, end_at, status enum held/confirmed/cancelled/completed/no_show, reminder_sent_at",
      },
      {
        name: "waitlist_entries",
        columns:
          "id, job_id, contact_name, contact_phone, window_start, window_end, status enum waiting/offered/booked/expired",
      },
      {
        name: "job_messages",
        columns:
          "id, job_id, direction enum outbound/inbound, channel enum sms/email, body, status, sent_at",
      },
    ],
    tailoredFeatures: [
      {
        name: "Intake inbox for calls, forms, and webhooks",
        detail:
          "Accept phone/VoIP webhooks with transcripts, web forms, SMS, and manual entries; merge duplicates and store the original event.",
      },
      {
        name: "AI triage and job summary",
        detail:
          "Extract service type, address, urgency, and missing fields from intake; cite the transcript or form field for every extracted value.",
      },
      {
        name: "Availability-aware scheduling",
        detail:
          "Let users define working hours, service areas, duration rules, and buffers; suggest slots and sync confirmed appointments with Google or Outlook Calendar.",
      },
      {
        name: "Confirmation, reminder, and waitlist automation",
        detail:
          "Send SMS/email confirmations and reminders, collect replies, and offer freed cancellation slots to matching waitlist contacts.",
      },
      {
        name: "No-show and cancellation risk flags",
        detail:
          "Flag jobs with missing confirmations, high no-show risk, unfilled slots, or unresolved customer replies.",
      },
      {
        name: "Completion and payment handoff",
        detail:
          "Mark jobs complete with notes, generate an invoice-ready summary, and send a Stripe payment link when configured.",
      },
    ],
    templates: [
      "Emergency call triage",
      "Recurring maintenance visit",
      "Same-day cancellation fill",
    ],
    aiOutput:
      "a structured intake summary and next-step recommendation with citations to the call transcript or form fields",
    copilotExamples: [
      "Which jobs need a confirmation call right now?",
      "Summarize this phone intake and list missing details.",
      "Who on the waitlist fits tomorrow's open slot?",
    ],
    dashboardMetrics: [
      "Jobs scheduled this week",
      "No-show rate",
      "Open emergency requests",
      "Filled cancellation slots",
    ],
    integrations: [
      "Google Calendar and Outlook Calendar sync",
      "SMS/voice webhook provider (Twilio-compatible)",
      "Email via Resend",
      "Stripe payment links",
      "Signed inbound webhook endpoint",
    ],
    uiNotes: [
      "A schedule/calendar view with safe status updates and a separate intake list view.",
      "A job detail page with transcript/intake evidence, confirmation status, and message timeline.",
    ],
    northStar:
      "jobs booked, confirmed, and completed per active workspace per week",
    supportMetrics: [
      "time to first scheduled job",
      "confirmation rate",
      "no-show rate",
      "weekly active workspaces",
      "waitlist fill rate",
    ],
    events: ["job_created", "job_scheduled", "reminder_sent", "job_completed"],
    acceptanceCriteria: [
      "An inbound call or form creates a job with an intake summary that cites the transcript or form fields.",
      "Scheduling respects working hours and service area and syncs confirmed slots with the calendar.",
      "Confirmations and reminders send through the configured provider and record delivery status.",
      "A cancellation can be offered to a matching waitlist contact and tracked to booking or expiry.",
    ],
    securityNotes: [
      "Treat call transcripts, phone numbers, and addresses as sensitive personal data; support deletion and export and redact logs.",
      "If serving medical or dental clinics, require a BAA with subprocessors before handling PHI; otherwise clearly avoid storing diagnosis data.",
    ],
    scoringFactors: [
      "urgency",
      "estimated job value",
      "travel and availability fit",
      "no-show risk",
    ],
    seedExamples: [
      "After-hours emergency HVAC call booked from a transcript",
      "Routine cleaning appointment with confirmation pending",
      "Same-day cancellation offered to two waitlisted clients",
    ],
    alerts: [
      "An emergency or urgent job has no owner",
      "A reminder failed to deliver",
      "A cancellation frees a slot with matching waitlist contacts",
    ],
  },
  {
    key: "coaching",
    label: "Coaching, programs & client accountability",
    strong: [
      "course completion",
      "student accountability",
      "lesson",
      "calorie tracking",
      "trainer",
      "coaching",
      "coach",
      "client check in",
      "accountability",
      "adherence",
      "workout plan",
    ],
    weak: [
      "client",
      "student",
      "course",
      "curriculum",
      "learner",
      "participant",
      "nutrition",
      "habit",
      "plan",
      "check in",
      "reminder",
      "module",
      "progress",
      "roster",
      "streak",
    ],
    promise:
      "keep clients and learners on track with simple plans, automatic nudges, and early risk flags",
    entity: {
      singular: "Client",
      plural: "Clients",
      routeSlug: "clients",
      tableName: "clients",
      foreignKey: "client_id",
      eventPrefix: "client",
    },
    coreObject:
      "a client or learner enrolled in a program with plans, check-ins, and adherence history",
    workflow: [
      {
        name: "Capture",
        detail:
          "Invite or import clients or students, assign a program or plan, and set goals, cadence, and preferred channel.",
      },
      {
        name: "Process",
        detail:
          "Schedule check-ins and lessons, track completion and adherence, calculate streaks, and flag missed or at-risk steps.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Draft personalized nudges, summaries, and coach talking points grounded in the client's own logs. Never give medical advice or invent check-ins.",
      },
      {
        name: "Act",
        detail:
          "Send approved nudges, record coach notes, adjust plans, celebrate wins, and schedule follow-ups while honoring opt-outs.",
      },
      {
        name: "Measure",
        detail:
          "Show active clients, adherence rate, at-risk clients, and completion or retention trends.",
      },
    ],
    coreFields: [
      "name",
      "email",
      "phone",
      "program_name",
      "goal",
      "start_date",
      "status enum invited/active/paused/completed/churned",
      "adherence_rate",
      "current_streak",
      "risk_level",
      "coach_id",
      "preferred_channel enum email/sms",
    ],
    relatedTables: [
      {
        name: "program_plans",
        columns:
          "id, workspace_id, name, description, duration_days, default_steps jsonb",
      },
      {
        name: "plan_assignments",
        columns: "id, client_id, plan_id, started_at, completed_at, status",
      },
      {
        name: "check_ins",
        columns:
          "id, client_id, due_at, submitted_at, status enum pending/completed/missed, responses jsonb, note",
      },
      {
        name: "client_messages",
        columns:
          "id, client_id, direction enum outbound/inbound, channel enum email/sms, body, sent_at, status",
      },
    ],
    tailoredFeatures: [
      {
        name: "Roster import and plan assignment",
        detail:
          "Import clients or students by CSV or invite link, assign a program template, and track enrollment status without spreadsheets.",
      },
      {
        name: "Plan builder with daily or weekly steps",
        detail:
          "Create reusable habit, lesson, or nutrition/exercise checklists with clear step cadence and completion rules.",
      },
      {
        name: "Automated check-ins and nudges",
        detail:
          "Send scheduled email/SMS check-ins, reminders, and gentle re-engagement messages; stop instantly on reply or opt-out.",
      },
      {
        name: "Adherence tracking and risk flags",
        detail:
          "Compute streaks and adherence from submitted check-ins, flag clients who miss two in a row, and list them in a coach action queue.",
      },
      {
        name: "AI coach copilot with safety guardrails",
        detail:
          "Summarize recent logs, draft supportive messages, and suggest plan adjustments; cite logged entries and include a non-medical disclaimer for health-related domains.",
      },
      {
        name: "Progress share and completion report",
        detail:
          "Generate a shareable progress summary for the client or coach with milestones, adherence, and next steps.",
      },
    ],
    templates: [
      "New client onboarding (7 days)",
      "Course lesson accountability track",
      "Habit reset after a missed week",
    ],
    aiOutput:
      "a client summary with cited check-ins, adherence trend, risk reason, and a draft nudge or coaching message",
    copilotExamples: [
      "Which clients are at risk of dropping out this week?",
      "Draft a supportive check-in for a client who missed two days.",
      "Summarize this client's progress for our next call.",
    ],
    dashboardMetrics: [
      "Active clients",
      "Adherence rate",
      "At-risk clients",
      "Check-in response rate",
    ],
    integrations: [
      "Email via Resend",
      "SMS provider via webhook/API",
      "Google Calendar for sessions",
      "CSV roster import",
      "Stripe payment links",
    ],
    uiNotes: [
      "A client roster with risk badges, adherence bars, and next check-in dates.",
      "A client detail view with a check-in timeline, plan steps, and approved message drafts.",
    ],
    northStar:
      "clients meeting their weekly adherence goal per active workspace per week",
    supportMetrics: [
      "time to first invited client",
      "check-in response rate",
      "adherence rate",
      "weekly active workspaces",
      "client retention rate",
    ],
    events: [
      "client_invited",
      "check_in_completed",
      "client_flagged_at_risk",
      "nudge_sent",
    ],
    acceptanceCriteria: [
      "A client can be invited or imported, assigned a plan, and receives the first scheduled check-in.",
      "Adherence and streak calculations match the submitted check-ins and expose their inputs.",
      "At-risk clients appear in an action queue after missed check-ins and never receive messages after opting out.",
      "AI messages cite the client's logged data and show a visible non-medical disclaimer when the domain is health-related.",
    ],
    securityNotes: [
      "Treat health, nutrition, and student data as sensitive: encrypt at rest, restrict by workspace role, and support deletion and export.",
      "Do not give medical diagnoses or treatment advice; capture consent for SMS/email and honor opt-outs immediately.",
    ],
    scoringFactors: [
      "adherence trend",
      "missed check-ins",
      "goal proximity",
      "engagement recency",
    ],
    seedExamples: [
      "Client on day 4 of a 14-day habit plan with two missed check-ins",
      "Student who completed 4 of 5 lessons and needs a nudge",
      "At-risk client with no reply for 5 days",
    ],
    alerts: [
      "A client misses two check-ins in a row",
      "A check-in is due today",
      "A client replies to a nudge and needs coach follow-up",
    ],
  },
  {
    key: "content",
    label: "Content production, clipping & publishing workflow",
    strong: [
      "podcast",
      "clipping",
      "clip",
      "hook moments",
      "youtube",
      "video editing",
      "video",
      "ad insertion",
      "sponsor ad copy",
      "episode",
      "repurpose",
      "repurposing",
      "repurposed",
      "timeline scrubbing",
      "content calendar",
      "thumbnail",
      "publishing",
    ],
    weak: [
      "content",
      "newsletter",
      "publish",
      "episode",
      "clip",
      "video",
      "editor",
      "sponsor",
      "calendar",
      "transcript",
    ],
    promise:
      "turn long recordings and raw ideas into approved clips, posts, and sponsor assets on schedule",
    entity: {
      singular: "Content Asset",
      plural: "Content Assets",
      routeSlug: "assets",
      tableName: "content_assets",
      foreignKey: "asset_id",
      eventPrefix: "asset",
    },
    coreObject:
      "a content asset (episode, clip, newsletter slot, or post) moving from source material to approval and publication",
    workflow: [
      {
        name: "Capture",
        detail:
          "Add a source asset by URL, upload, or RSS feed; record the campaign, channel, sponsor slot, and due date.",
      },
      {
        name: "Process",
        detail:
          "Ingest or transcribe source material, detect highlight moments with timestamps, split clips or sections, and track draft → review → approved → published.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Propose titles, hooks, clips, show notes, and sponsor copy with timestamps or source quotes; humans approve every edit. Never invent quotes.",
      },
      {
        name: "Act",
        detail:
          "Review and edit drafts, attach assets, schedule or publish through export/webhooks, and record live URLs and sponsor deadlines.",
      },
      {
        name: "Measure",
        detail:
          "Show assets shipped, cycle time, overdue approvals, and sponsor slots filled on time.",
      },
    ],
    coreFields: [
      "title",
      "format enum podcast/video/clip/newsletter/post",
      "source_url",
      "campaign",
      "sponsor_name nullable",
      "status enum idea/drafting/in_review/approved/scheduled/published",
      "due_at",
      "published_at",
      "published_url",
      "owner_id",
      "duration_seconds",
      "notes",
    ],
    relatedTables: [
      {
        name: "asset_sources",
        columns:
          "id, asset_id, source_type enum upload/url/rss, source_url, transcript_text, transcript_status, duration_seconds",
      },
      {
        name: "asset_clips",
        columns:
          "id, asset_id, title, start_seconds, end_seconds, hook_text, status enum suggested/approved/discarded, approved_by",
      },
      {
        name: "sponsor_slots",
        columns:
          "id, asset_id, sponsor_name, deliverable, due_at, approval_status enum pending/approved/rejected, approved_by, notes",
      },
      {
        name: "publish_tasks",
        columns:
          "id, asset_id, channel, scheduled_at, published_at, status, external_url",
      },
    ],
    tailoredFeatures: [
      {
        name: "Source ingestion and transcript",
        detail:
          "Import episodes or videos from URL, upload, or RSS; store source metadata and a searchable transcript with timestamps.",
      },
      {
        name: "Highlight and clip finder",
        detail:
          "Detect candidate hook moments from the transcript with start and end timestamps; let editors approve, trim, or reject suggestions.",
      },
      {
        name: "Review and approval pipeline",
        detail:
          "Kanban or table pipeline from idea to published with comments, assigned editors, due dates, and approval gates.",
      },
      {
        name: "Sponsor slot and deliverable tracker",
        detail:
          "Track sponsor copy, assets, approval status, deadlines, and publish dates for each slot; flag overdue items.",
      },
      {
        name: "AI titles, hooks, and show notes",
        detail:
          "Generate draft titles, descriptions, social posts, and sponsor read options grounded in the transcript; cite timestamps for each suggestion.",
      },
      {
        name: "Publishing calendar and export pack",
        detail:
          "Schedule assets on a calendar, export Markdown/JSON/CSV packages, and send signed webhooks to publishing tools.",
      },
    ],
    templates: [
      "Podcast episode to clip pack",
      "Newsletter sponsor slot",
      "Video premiere checklist",
    ],
    aiOutput:
      "timestamp-cited clip suggestions, title and hook options, show notes, and sponsor copy drafts",
    copilotExamples: [
      "Find the strongest 30-second hook in this episode.",
      "Which sponsor deliverables are overdue?",
      "Draft three titles for this clip.",
    ],
    dashboardMetrics: [
      "Assets published this month",
      "Average cycle time",
      "Overdue approvals",
      "Sponsor slots on schedule",
    ],
    integrations: [
      "RSS feed import",
      "Transcript and upload storage",
      "Google Drive or Dropbox links",
      "Signed webhook to publishing tools",
      "Social sharing links",
    ],
    uiNotes: [
      "A production board with stages and due dates plus a transcript/clip review view.",
      "A sponsor or publish checklist on each asset detail page.",
    ],
    northStar:
      "content assets approved and published on time per active workspace per week",
    supportMetrics: [
      "time to first asset",
      "average cycle time",
      "overdue approval rate",
      "weekly active workspaces",
      "sponsor slot on-time rate",
    ],
    events: [
      "asset_created",
      "clip_approved",
      "asset_published",
      "sponsor_slot_completed",
    ],
    acceptanceCriteria: [
      "A source URL, upload, or RSS item creates an asset with stored metadata and transcript status.",
      "Suggested clips include start and end timestamps and move to approved only after explicit review.",
      "Every sponsor slot shows its deliverable, deadline, and approval status, and overdue slots raise an alert.",
      "Published assets record a live URL and publish timestamp, and exports include source attribution.",
    ],
    securityNotes: [
      "Store uploaded media and transcripts securely with workspace-scoped signed URLs; respect copyright and platform terms when importing sources.",
      "Validate outbound publish webhooks and rate-limit uploads.",
    ],
    scoringFactors: [
      "hook strength",
      "sponsor deadline urgency",
      "audience fit",
      "production effort",
    ],
    seedExamples: [
      "Podcast episode with three suggested clips and one approved",
      "Newsletter issue with a sponsor slot awaiting approval",
      "Video asset scheduled for Tuesday with assets attached",
    ],
    alerts: [
      "A sponsor deliverable is due within 24 hours",
      "An asset is stuck in review past its due date",
      "A scheduled publish task is unassigned",
    ],
  },
  {
    key: "commerce",
    label: "E-commerce operations, inventory & returns",
    strong: [
      "inventory sync",
      "inventory syncing",
      "restocking",
      "serial returner",
      "wardrobing",
      "sku",
      "multi store",
      "product listing",
      "order sync",
      "app bloat",
      "app stacking",
      "javascript bloat",
      "app fatigue",
      "store operations",
      "shipping label",
    ],
    weak: [
      "shopify",
      "ecommerce",
      "e commerce",
      "tiktok shop",
      "inventory",
      "order",
      "return",
      "store",
      "product",
      "merchant",
      "warehouse",
      "stock",
      "variant",
    ],
    promise:
      "keep stock, listings, and returns in sync across every store and catch costly mismatches before customers do",
    entity: {
      singular: "SKU",
      plural: "SKUs",
      routeSlug: "skus",
      tableName: "skus",
      foreignKey: "sku_id",
      eventPrefix: "sku",
    },
    coreObject:
      "a product SKU or order return case with stock levels, store listings, and sync/exception history",
    workflow: [
      {
        name: "Capture",
        detail:
          "Connect stores or import product, order, and return CSVs; map SKUs and variants into one canonical catalog.",
      },
      {
        name: "Process",
        detail:
          "Sync stock, prices, and order statuses; detect mismatches, oversells, duplicate returns, or repeat return patterns.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Summarize the cause and financial impact of exceptions and draft next actions with cited order, sync, and return records.",
      },
      {
        name: "Act",
        detail:
          "Approve stock adjustments, restock or dispute returns, push updates to stores, and log every change.",
      },
      {
        name: "Measure",
        detail:
          "Show sync health, stock mismatches, return rate or dispute recovery, and exception resolution time.",
      },
    ],
    coreFields: [
      "sku_code",
      "title",
      "variant",
      "store",
      "external_product_id",
      "stock_on_hand",
      "stock_reserved",
      "reorder_point",
      "price_cents",
      "currency",
      "sync_status enum synced/pending/mismatch/error",
      "return_risk_score",
      "updated_at",
    ],
    relatedTables: [
      {
        name: "store_connections",
        columns:
          "id, workspace_id, provider enum shopify/tiktok_shop/csv, shop_domain, status, last_synced_at",
      },
      {
        name: "sync_events",
        columns:
          "id, sku_id, provider, event_type enum stock_update/price_update/order_created/error, direction, payload jsonb, status, error, created_at",
      },
      {
        name: "return_cases",
        columns:
          "id, sku_id, order_ref, customer_ref, reason, status enum open/approved/denied/restocked/disputed, refund_cents, restock_status, notes",
      },
      {
        name: "inventory_snapshots",
        columns: "id, sku_id, provider, stock_on_hand, captured_at",
      },
    ],
    tailoredFeatures: [
      {
        name: "Canonical SKU catalog and store mapping",
        detail:
          "Map SKUs and variants across stores, flag unmapped items, and keep one source of truth for stock and price.",
      },
      {
        name: "Inventory and order sync",
        detail:
          "Pull and push stock and orders through store adapters or CSV import, with idempotent sync runs, retry logs, and mismatch detection.",
      },
      {
        name: "Return and restock workflow",
        detail:
          "Track each return from request to restock or dispute, record reason codes, and flag repeat returners for manual review.",
      },
      {
        name: "Exception queue and impact math",
        detail:
          "Show oversells, sync failures, and return disputes with exact stock differences and estimated financial impact.",
      },
      {
        name: "AI ops summary and drafts",
        detail:
          "Explain what went wrong, cite the sync events and orders, and draft customer replies or supplier restock notes for approval.",
      },
      {
        name: "Scheduled health digests",
        detail:
          "Send a daily or weekly digest of sync errors, low stock against reorder points, and unresolved return cases.",
      },
    ],
    templates: [
      "Multi-store inventory sync audit",
      "Return and restock case",
      "Low-stock reorder alert",
    ],
    aiOutput:
      "an exception summary with cited orders and sync events, estimated impact, and approval-ready next actions",
    copilotExamples: [
      "Which SKUs are out of sync right now?",
      "Explain this return case and suggest approve, deny, or dispute.",
      "What should I reorder this week based on stock and sales?",
    ],
    dashboardMetrics: [
      "Sync health",
      "SKUs below reorder point",
      "Open return cases",
      "Mismatch value",
    ],
    integrations: [
      "Shopify Admin API",
      "TikTok Shop API or CSV import",
      "CSV order and product import",
      "Email supplier and customer drafts",
      "Signed webhooks for store events",
    ],
    uiNotes: [
      "A SKU table with store, stock, sync status, and mismatch badges.",
      "A return case drawer with order evidence, timeline, and financial summary.",
    ],
    northStar:
      "SKUs synced without mismatches and return cases resolved per active workspace per week",
    supportMetrics: [
      "time to first store sync",
      "mismatch resolution time",
      "return case resolution rate",
      "weekly active workspaces",
      "sync success rate",
    ],
    events: [
      "store_connected",
      "sync_mismatch_detected",
      "return_case_resolved",
      "stock_updated",
    ],
    acceptanceCriteria: [
      "Connecting a store or importing CSV creates mapped SKUs and records sync status.",
      "A stock mismatch between stores creates an exception with the exact difference and never silently overwrites stock.",
      "Return cases move through open, approved or denied, and restocked or disputed with a full timeline.",
      "AI summaries cite the orders and sync events used and require human approval before any store update.",
    ],
    securityNotes: [
      "Encrypt store OAuth tokens and webhook secrets; request the minimum scopes needed.",
      "Treat customer order data as personal data; support deletion and export and never store full payment details.",
    ],
    scoringFactors: [
      "revenue at risk",
      "mismatch size",
      "return risk",
      "resolution effort",
    ],
    seedExamples: [
      "SKU with a stock mismatch between Shopify and TikTok Shop",
      "Return case flagged as a repeat returner with restock pending",
      "SKU below reorder point with sales velocity rising",
    ],
    alerts: [
      "Stock sync fails or a mismatch exceeds the threshold",
      "A SKU falls below its reorder point",
      "A return case waits more than 48 hours for a decision",
    ],
  },
  {
    key: "security",
    label: "Code security & dependency hygiene",
    strong: [
      "vulnerability",
      "vulnerabilities",
      "dependency",
      "dependencies",
      "hallucinated package",
      "package names",
      "supply chain",
      "npm",
      "cve",
      "codebase",
      "repository",
      "pull request",
      "ai generated code",
      "dependency hygiene",
      "package hijacking",
      "security review",
      "secret leak",
    ],
    weak: [
      "package",
      "code",
      "security",
      "audit",
      "license",
      "github",
      "scan",
      "vulnerable",
      "patch",
    ],
    promise:
      "catch vulnerable or suspicious dependencies before they ship and give developers a clear fix path",
    entity: {
      singular: "Finding",
      plural: "Findings",
      routeSlug: "findings",
      tableName: "findings",
      foreignKey: "finding_id",
      eventPrefix: "finding",
    },
    coreObject:
      "a security finding tied to a repository, package or pull request, with severity, evidence, and remediation status",
    workflow: [
      {
        name: "Capture",
        detail:
          "Connect a repository read-only or upload a dependency manifest/lockfile; optionally import a pull request diff and record the commit SHA.",
      },
      {
        name: "Process",
        detail:
          "Scan packages against advisory and registry existence sources, detect hallucinated or typosquatted packages, check licenses, and group related findings.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Explain exploitability and impact, cite the package, version, advisory, and manifest location, and draft a safe fix or replacement. Require human approval before any PR.",
      },
      {
        name: "Act",
        detail:
          "Assign findings, open a fix checklist or draft PR, suppress with expiry and reason, re-scan to verify fixes, and export an audit report.",
      },
      {
        name: "Measure",
        detail:
          "Show open critical findings, median time to fix, repositories scanned, and newly introduced risky packages.",
      },
    ],
    coreFields: [
      "repository",
      "package_name",
      "package_version",
      "ecosystem enum npm/pypi/cargo/other",
      "advisory_id",
      "finding_type enum cve/hallucinated/typosquat/license/secret/outdated",
      "severity enum low/medium/high/critical",
      "status enum open/triaged/fixing/fixed/suppressed",
      "evidence_url",
      "detected_at",
      "resolved_at",
      "assigned_to",
    ],
    relatedTables: [
      {
        name: "repositories",
        columns:
          "id, workspace_id, provider enum github/gitlab/upload, full_name, default_branch, last_scanned_at, status",
      },
      {
        name: "scans",
        columns:
          "id, repository_id, commit_sha, status enum queued/running/completed/failed, summary jsonb, started_at, finished_at",
      },
      {
        name: "dependency_manifests",
        columns: "id, scan_id, filename, ecosystem, content jsonb",
      },
      {
        name: "remediation_actions",
        columns:
          "id, finding_id, action_type, status, pull_request_url, note, created_at",
      },
    ],
    tailoredFeatures: [
      {
        name: "Repository and manifest intake",
        detail:
          "Connect GitHub or GitLab read-only or upload package.json/lockfile; record commit SHA and scan scope.",
      },
      {
        name: "Package existence and vulnerability checks",
        detail:
          "Check packages against advisory data and registry existence; flag hallucinated names, typosquats, abandoned packages, and license issues.",
      },
      {
        name: "Prioritized findings queue",
        detail:
          "Rank findings by severity, exploitability evidence, direct versus transitive dependency, and fix effort; show exact package and version evidence.",
      },
      {
        name: "AI remediation with safe patches",
        detail:
          "Explain the issue in plain language, cite the advisory and manifest lines, and propose a fix or replacement; require developer approval before opening a PR.",
      },
      {
        name: "Re-scan verification and suppression",
        detail:
          "Verify fixes on the next scan, allow time-boxed suppression with a reason, and reopen if the issue returns.",
      },
      {
        name: "Audit-ready export",
        detail:
          "Export findings, evidence, statuses, and remediation timestamps to Markdown, CSV, and JSON for security reviews.",
      },
    ],
    templates: [
      "Dependency audit before release",
      "AI-generated package check",
      "Outdated and risky package review",
    ],
    aiOutput:
      "a plain-language finding summary citing the package, version, advisory, and manifest location, with a proposed safe fix",
    copilotExamples: [
      "Which critical packages should we fix first?",
      "Is this new dependency real or hallucinated?",
      "Draft a fix PR checklist for these findings.",
    ],
    dashboardMetrics: [
      "Open critical findings",
      "Median time to fix",
      "Repositories scanned",
      "New risky packages this week",
    ],
    integrations: [
      "GitHub read-only repository connection",
      "npm registry and OSV/advisory data sources",
      "Uploaded lockfiles and manifests",
      "Slack alerts",
      "Signed PR webhook triggers",
    ],
    uiNotes: [
      "A findings table with severity, package, status, and evidence links.",
      "A finding detail page with advisory evidence, manifest snippet, and AI remediation plan.",
    ],
    northStar:
      "high or critical findings remediated and verified per active workspace per week",
    supportMetrics: [
      "time to first scan",
      "median time to fix",
      "scan success rate",
      "weekly active workspaces",
      "suppression rate",
    ],
    events: [
      "repo_connected",
      "scan_completed",
      "finding_triaged",
      "finding_fixed",
    ],
    acceptanceCriteria: [
      "A scan stores the commit SHA, manifest files, and per-package findings with evidence.",
      "Hallucinated or nonexistent packages are flagged with the registry lookup result used.",
      "A fix is verified by a follow-up scan before status changes to fixed.",
      "AI remediation cites the advisory and manifest location and never opens a PR without explicit approval.",
    ],
    securityNotes: [
      "Use read-only repo tokens, encrypt them, and never store more source code than the scan needs.",
      "Use SSRF-safe registry lookups, verify PR webhook signatures, and isolate findings and tokens by workspace.",
    ],
    scoringFactors: [
      "exploitability",
      "severity",
      "reachability",
      "fix effort",
    ],
    seedExamples: [
      "Critical CVE in a direct production dependency",
      "Hallucinated package name not found in the registry",
      "Medium license finding suppressed for 30 days with a reason",
    ],
    alerts: [
      "A critical finding is detected on the default branch",
      "A scheduled scan fails",
      "A suppressed finding expires or reappears",
    ],
  },
  {
    key: "reporting",
    label: "Reporting, data extraction & client deliverables",
    strong: [
      "pdf metrics",
      "client deliverables",
      "client pdf",
      "weekly metrics",
      "status report",
      "survey",
      "feedback analysis",
      "research",
      "extraction",
      "scrape",
      "data extraction",
      "competitor teardown",
      "market research",
      "analytics",
      "reporting",
    ],
    weak: [
      "report",
      "data",
      "insights",
      "summary",
      "chart",
      "slide",
      "client",
      "weekly",
      "dataset",
      "dashboard",
    ],
    promise:
      "turn scattered source data into accurate, branded reports that ship on schedule",
    entity: {
      singular: "Report",
      plural: "Reports",
      routeSlug: "client-reports",
      tableName: "client_reports",
      foreignKey: "report_id",
      eventPrefix: "report",
    },
    coreObject:
      "a report or dataset tied to a source, its extracted data, narrative sections, and delivery schedule",
    workflow: [
      {
        name: "Capture",
        detail:
          "Connect a source (URL, CSV, feedback export, API, or signed webhook) or create a report from a template with a reporting period.",
      },
      {
        name: "Process",
        detail:
          "Extract and normalize data, validate schema and missing values, compute metrics deterministically, and refresh on a schedule.",
      },
      {
        name: "Enrich with AI",
        detail:
          "Draft the narrative, highlight anomalies, and cite the exact data rows or source quotes. Users review every section; AI must not invent or recalculate metrics.",
      },
      {
        name: "Act",
        detail:
          "Approve, apply workspace branding, share a read-only link with expiry, export PDF/CSV/JSON/Markdown, and deliver on schedule.",
      },
      {
        name: "Measure",
        detail:
          "Show reports delivered on time, data freshness, refresh failures, and average review time.",
      },
    ],
    coreFields: [
      "title",
      "client_name",
      "source_type",
      "source_url",
      "schedule enum once/weekly/monthly",
      "status enum draft/in_review/approved/delivered",
      "period_start",
      "period_end",
      "data_completeness",
      "share_token_hash nullable",
      "delivered_at",
      "owner_id",
    ],
    relatedTables: [
      {
        name: "report_sources",
        columns:
          "id, report_id, source_type enum csv/url/api/webhook/manual, config jsonb, last_synced_at, status",
      },
      {
        name: "report_datasets",
        columns:
          "id, report_id, schema jsonb, rows jsonb, row_count, version, created_at",
      },
      {
        name: "report_sections",
        columns:
          "id, report_id, title, body_markdown, order_index, ai_generated, approved_by",
      },
      {
        name: "report_deliveries",
        columns:
          "id, report_id, channel enum link/email/pdf, status, recipient, delivered_at, error",
      },
    ],
    tailoredFeatures: [
      {
        name: "Multi-source ingestion",
        detail:
          "Connect CSV, URL, API, or signed inbound webhook sources; validate schema on ingest and store raw source snapshots.",
      },
      {
        name: "Deterministic metric calculations",
        detail:
          "Compute every number with tested helpers, show its formula and source rows, and never let AI invent or recalculate metrics.",
      },
      {
        name: "AI narrative with citations",
        detail:
          "Draft summaries, trends, and section prose from computed data; attach row or quote citations and require human approval.",
      },
      {
        name: "Client-ready branded output",
        detail:
          "Apply workspace branding, share read-only links with expiry, and export PDF, CSV, JSON, and Markdown.",
      },
      {
        name: "Scheduled refresh and failure alerts",
        detail:
          "Re-run reports weekly or monthly, show last refresh status, and alert on stale or failed sources.",
      },
      {
        name: "Review and approval workflow",
        detail:
          "Draft to in review to approved to delivered, with comments and immutable snapshots per delivery.",
      },
    ],
    templates: [
      "Weekly client metrics report",
      "Customer feedback digest",
      "Competitor teardown brief",
    ],
    aiOutput:
      "an evidence-cited report narrative with computed metrics, anomalies, and clearly marked places needing review",
    copilotExamples: [
      "Summarize the biggest changes in this week's data.",
      "Which source failed to refresh and what is missing?",
      "Draft the executive summary using cited numbers.",
    ],
    dashboardMetrics: [
      "Reports delivered on time",
      "Data freshness",
      "Refresh failures",
      "Average review time",
    ],
    integrations: [
      "CSV and JSON upload",
      "URL/API polling with SSRF protection",
      "Signed inbound webhook ingestion",
      "Email delivery via Resend",
      "Sheet or BI export",
    ],
    uiNotes: [
      "A report list with freshness and status chips plus a data-source health panel.",
      "A report editor with computed metric cards, editable narrative sections, and citation links to source rows.",
    ],
    northStar:
      "client-ready reports delivered on time per active workspace per week",
    supportMetrics: [
      "time to first delivered report",
      "on-time delivery rate",
      "source refresh success rate",
      "weekly active workspaces",
      "review cycle time",
    ],
    events: [
      "report_created",
      "source_synced",
      "report_approved",
      "report_delivered",
    ],
    acceptanceCriteria: [
      "Every metric in the UI and export comes from a deterministic tested calculation with a visible source.",
      "AI narrative edits cite the data rows or quotes they rely on and never alter computed numbers.",
      "A scheduled refresh updates data, records status, and alerts on failures.",
      "A read-only share link or export includes the report date, source period, and workspace branding.",
    ],
    securityNotes: [
      "Treat client data and uploaded files as confidential: encrypt at rest, scope by workspace, and expire share links.",
      "Validate and sanitize URLs and CSV uploads to block SSRF and injection; never execute formulas or embedded scripts.",
    ],
    scoringFactors: [
      "data impact",
      "staleness risk",
      "client importance",
      "review effort",
    ],
    seedExamples: [
      "Weekly client metrics report with one stale source",
      "Feedback digest with 240 rows and two highlighted themes",
      "Competitor teardown scheduled for Monday delivery",
    ],
    alerts: [
      "A scheduled report refresh failed",
      "A report is due within 24 hours and still in review",
      "Data completeness drops below the threshold",
    ],
  },
];
