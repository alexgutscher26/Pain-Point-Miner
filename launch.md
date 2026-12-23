# ThreddIQ 2.0 Launch Plan

> **Owner:** Founder (Alex) · **Status:** Draft v2 (post-audit) · **Created:** 2026-12-23
> **Proposed launch day:** Thursday, February 4, 2027 (backup: Thursday, February 11, 2027)
> **Theme:** From Reddit signal to shipped product. New design, new build spec, same lifetime pricing.

---

## 0. TL;DR

ThreddIQ 2.0 is a full product relaunch:

- **New visual system** across the landing page, pricing, onboarding, auth, and every dashboard page (white, editorial, hairline borders, orange accents, black primary buttons).
- **New "Build this with your agent" spec** on every idea: a ~3,270-word build specification with 16 numbered sections (0–15), 16 differentiating feature specs, schema, routes, tests, and acceptance criteria. Copy it or download `.md` for Cursor, Claude, ChatGPT, or any coding agent.
- **Redesigned dashboard pages** for every workflow: overview, reports, bookmarks, compare, search, live analysis, billing, settings, health, admin, and help.
- **Existing lifetime pricing:** Founder Pass $149 and Studio Master $299, free starter tier, 14-day money-back guarantee.

**Launch goal:** a stable public launch that turns curious founders into activated users and paying lifetime customers.

**Launch-week targets:** 1,000+ landing visitors · 150 signups · 38+ first scans (25%+ activation) · 10–20 lifetime sales ($1.5K–$6K) · Product Hunt top 5 of the day · zero P0 bugs.

**First action:** sync local `master` with `origin/master` (currently behind by 2 commits), create `release/2.0`, commit all 66 pre-existing uncommitted entries, open a PR, and fix CI. The workflow triggers on `main` while the default branch is `master`, and it runs only Vitest coverage (no lint, typecheck, or build).

---

## 1. What 2.0 Is (and What It Is Not)

### 1.1 Already built in the current working tree

- Landing page redesign: Hero, GoldMine, Steps, Toolkit, Opportunities, Stats, Pricing, FAQ, Final CTA, Tagline reveal, Header/Footer.
- Pricing page, onboarding flow, and product tour removal.
- Dashboard shell and all dashboard pages restyled to the landing design system:
  - Overview (`/dashboard`) and 12 home components
  - Reports, Bookmarks, Compare, Search + wizard/quick form, Analysis
  - Billing, Settings, Admin, Health, Help & Support
  - Loading skeletons, shared `EmptyState`, and `SavedFiltersMenu`
- Auth redesign (`/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`) with shared `AuthShell`, landing inputs, and a static product panel.
- Report detail page redesign (`/dashboard/reports/[id]`): idea tabs, filters, evidence cards, willingness-to-pay signals, sticky rail.
- **Build spec generator** (`lib/agent-prompt.ts`) and modal upgrades: word/token count, Copy Prompt, Download `.md`, focusable scrollable prompt, data-sanitization boundaries, 4 unit tests (`tests/agent-prompt.test.ts`).
- Earlier passes: scan wizard fixes, time windows, bookmarks, saved filters, compare view, metric tooltips, scrollbar utility, admin feedback review.

### 1.2 Launch blockers (P0)

No launch while any blocker is open.

| #   | Blocker                                                                                  | Why it matters                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Done when                                                                                                                                                                                                                                                                                                                    |
| --- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1  | **Branch and CI hygiene**                                                                | 66 pre-existing uncommitted entries live only on this machine. Local `master` is 2 commits behind `origin/master`. CI triggers on `main` (not the default `master`) and runs only tests.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Sync with `origin/master`; commit on `release/2.0`; open/merge PR; CI triggers on the default branch and runs tests, tsc, build, and lint.                                                                                                                                                                                   |
| B2  | **ESLint compatibility**                                                                 | `typescript-eslint` does not support TypeScript 7.0 (Dependabot bumped TS 6.0.3 → 7.1.2), so lint cannot gate merges.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `bun run lint` passes locally and in CI. Pin TS 6.x or upgrade the lint toolchain.                                                                                                                                                                                                                                           |
| B3  | **Public content restyle**                                                               | Blog index + 21 posts, docs, features, niches, resources, free tools, case studies, privacy, and terms now use the landing white/hairline/orange system with shared `GridSection`, `PageHero`, `CtaCard`, Header, and Footer primitives (restyled in working tree; pending commit).                                                                                                                                                                                                                                                                                                                                                                                       | Pages linked from header/footer match the landing system. Prioritize `/niches`, `/blog`, `/resources`, `/free-tools`, and legal pages. Done in working tree; pending commit.                                                                                                                                                 |
| B4  | **2.0 merchandising on public pages**                                                    | Landing and pricing never mention the build spec, coding agents, or 2.0. The headline 2.0 feature is invisible before signup.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Add a 2.0 announcement/hero line, a "Build this with your agent" section (with demo clip or screenshot), pricing comparison rows for the spec and `.md` download, an FAQ entry, and updated OG title/description.                                                                                                            |
| B5  | **Public CTA path**                                                                      | Launch emails and ads must not dead-end. The demo report is inside `(dashboard)`: signed-out users go to `/sign-in`, which hardcodes `callbackURL: "/dashboard"` and loses the target URL. It also requires onboarding completion.                                                                                                                                                                                                                                                                                                                                                                                                                                        | Point launch CTAs to `/` or `/pricing`; or add a public sample route / preserve `next` through sign-in and sign-up. Verify `/dashboard/reports/demo-sample-report-v1` with a fresh signed-in, onboarded test account.                                                                                                        |
| B6  | **Auth truth and E2E flows**                                                             | No email-verification config exists in `lib/auth.ts`. GitHub OAuth only enables when `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET` are set. The invented auth insight cards and avatar asset were removed; auth pages now show static product copy only.                                                                                                                                                                                                                                                                                                                                                                                                                      | Test email/password sign-up, sign-in, forgot/reset, and sign-out with real inboxes. Confirm GitHub env in production or hide the button when unconfigured.                                                                                                                                                                   |
| B7  | **Signed-in QA pass**                                                                    | Dashboard pages could not be viewed in a browser during restyle.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Complete the test matrix in section 6.3 on the production preview at 375, 768, 1024, and 1440 px.                                                                                                                                                                                                                            |
| B8  | **High-priority bugs (`todo.md` §17)**                                                   | They affect trust, cost, and money.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Fix credit deduction race (`FOR UPDATE`), custom pattern regex validation, stuck `in-progress` scraper-run cleanup cron, unbounded all-time dashboard metrics query, and `comparison.ts` input validation.                                                                                                                   |
| B9  | **Billing dry run (LTD only)**                                                           | Lifetime deals are the business model. Subscriptions are deprecated; the Customer Portal is subscription-only and does not manage one-time LTD purchases.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | In Stripe test mode verify Founder $149, Studio $299, upgrade ($150 difference), both webhook routes (`/api/billing/webhook`, `/api/billing/webhook-ltd`), entitlements, credits, and refunds through Stripe dashboard/PaymentIntent. Then verify live keys/prices and help/FAQ wording (no promise of a self-serve portal). |
| B10 | **Funnel analytics and error visibility** (code complete; production env config pending) | 13 funnel events are implemented in `lib/analytics.ts` and emitted from landing/pricing CTAs, auth, search, the mining worker, report detail, and Stripe checkout/webhook paths. First-touch UTM/referrer is captured in a first-party cookie and stored on the `user` record at signup for email and GitHub OAuth; signup events include source/UTM/referrer; checkout metadata includes attribution; onboarding step 3 has an optional "How did you hear about ThreddIQ?" field. The error tracker (`lib/error-tracker.ts`, `/api/errors`, `instrumentation.ts`) writes `error.captured` logs and optional Sentry/webhook alerts; `/api/health` supports uptime checks. | Remaining launch step: set `SENTRY_DSN` and/or `ERROR_WEBHOOK_URL` in Vercel to enable and verify external error alerts, apply migration `0009_signup_attribution.sql` before deploy, and verify `funnel_event` logs and signup attribution in production.                                                                   |
| B11 | **Brand, contact, and copy consistency**                                                 | Privacy, Terms, Docs, Footer, and JSON-LD now use `support@threddiq.com` and the same social profile list from `lib/seo.ts` `siteConfig`: X (`@snackforcode`), LinkedIn (Alex Gutscher), and GitHub (`Pain-Point-Miner`). The last `painpointminer.com` URL references in scanner fallback code and `.env.example` now use `threddiq.com`, and X metadata cards use `@snackforcode`. Pricing, FAQ, JSON-LD, and billing use monthly scan credit wording.                                                                                                                                                                                                                  | Keep contact details and social links in `lib/seo.ts` `siteConfig`; check legal/JSON-LD/footer details when they change.                                                                                                                                                                                                     |
| B12 | **Verify every public claim**                                                            | Notion export (Founder Pass+) and signed outbound webhooks on scan completion (Studio Master) are implemented and reflected in pricing/FAQ. "100k+ subreddits" is removed, and feature/blog stats use live counts from `getLandingStats`. Pricing now shows one-time price and scan-credit math (from shared `lib/ltd-pricing.ts`) with no monthly plan, savings, or early-bird cohort claims.                                                                                                                                                                                                                                                                            | Confirm the 14-day guarantee on both checkout paths; keep public claims aligned with checkout prices and monthly allowances.                                                                                                                                                                                                 |
| B13 | **Launch assets**                                                                        | Assets drive conversion.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | 60–90s demo video, 5 screenshots, verified OG images, Product Hunt gallery, blog post, launch email, X thread, founder comment, support macros.                                                                                                                                                                              |
| B14 | **Performance and accessibility gate**                                                   | Lighthouse CI tests only `/sign-in` (thresholds: perf 0.8, a11y 0.9, best practices 0.9, SEO 0.5).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Run Lighthouse on `/`, `/pricing`, `/sign-in`, `/sign-up`, and a signed-in dashboard/report page. Fix regressions; check keyboard nav, focus states, and mobile menu.                                                                                                                                                        |
| B15 | **Support and lifecycle email**                                                          | Launch traffic needs fast answers.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Canned replies for top 10 questions, FAQ updated for 2.0 and real billing behavior, Loops welcome/digest verified, launch email scheduled, status-update template ready.                                                                                                                                                     |

### 1.3 In scope for the 2.0 announcement

1. Redesigned ThreddIQ: landing, pricing, onboarding, auth, and dashboard.
2. New build spec generator on every idea (copy / download `.md`).
3. Core product: multi-subreddit scans, AI extraction, semantic clusters, trend detection, opportunity scoring, budget signals, comparison, saved reports/filters, bookmarks, weekly digest, CSV/JSON export, Notion export (paid plans), signed outbound webhooks (Pro).
4. Lifetime pricing: Founder Pass $149, Studio Master $299, free starter tier, 14-day money-back guarantee.

### 1.4 Out of scope (do not block launch)

- Multi-source mining (Hacker News, X, G2, Product Hunt, YouTube), collaboration tools, marketplace/widgets/API tier (`todo.md` §16).
- Email verification, passwordless login, dark mode, mobile apps, new pricing tiers or subscriptions.
- PDF export and team workspaces.

---

## 2. Positioning and Messaging

**One-liner:** Find what your competitors' customers hate—and build what they'll pay for.

**Pitch:** ThreddIQ mines unfiltered Reddit complaints and turns them into validated SaaS opportunities: pain intensity, urgency, willingness to pay, real buyer quotes, competitor gaps, and opportunity scores. New in 2.0: every idea includes a detailed build specification you can hand to an AI coding agent and start shipping.

**Three proof pillars:**

1. **Real customer evidence.** Verbatim quotes, budget signals with annualized value, buyer language, subreddit sources, and thread links. No invented personas.
2. **Scored opportunities, not raw scrapes.** Validation score, pain intensity, market maturity, timing, Year-1 ARR estimate, difficulty, and side-by-side comparison.
3. **From signal to shipped product (new in 2.0).** "Build this with your agent" produces a 16-section, ~3,270-word spec with 16 product features, data model, routes, security, tests, and acceptance criteria. Copy it or download `.md`.

| Segment                       | Pain                                                | Hook                                                |
| ----------------------------- | --------------------------------------------------- | --------------------------------------------------- |
| Solo founders, indie builders | Build first, find customers later                   | Validate before you write code.                     |
| B2B SaaS product managers     | Roadmaps based on guesses and the loudest customers | Real public demand, scored and ranked.              |
| Agencies, market researchers  | Slow manual research, expensive panels              | A research dossier per niche in minutes, not weeks. |

**Objection handling:**

- **"Is this just Reddit scraping?"** No. It extracts structured pain points, budget signals, competitor intel, buyer language, and scores them.
- **"Will AI make things up?"** Every idea links to real quotes and thread URLs; the build spec uses the report's own evidence.
- **"Why pay once?"** Founder $149 (30 scan credits/mo: up to 60 Basic or 15 Deep scans, up to 10 subreddits) or Studio $299 (100 scan credits/mo: up to 200 Basic, 50 Deep, 20 Advanced, or 10 Ultra scans, unlimited subreddits, trend engine, custom patterns). 14-day money-back guarantee. Free starter tier: 1 scan/mo, 3 subreddits, basic depth.
- **"I don't need another dashboard."** ThreddIQ ends with a ready-to-paste build spec for your coding agent, so the output is an executable plan, not another report to interpret.

---

## 3. Goals and Metrics

### 3.1 Baseline (capture by Jan 3)

From Vercel Analytics, Stripe, and the database:

- Weekly landing visitors: ____
- Weekly signups: ____
- Weekly activated users (first scan completed): ____
- Weekly lifetime sales and revenue: ____
- Total lifetime customers to date: ____
- Average scans per active user: ____
- Scan failure rate: ____%
- AI cost per completed scan: ____
- Support emails per week: ____

### 3.2 Launch-week targets (Feb 4–10, 2027)

| Metric                        | Target                            | Notes                           |
| ----------------------------- | --------------------------------- | ------------------------------- |
| Landing visitors              | 1,000+                            | All channels                    |
| Product Hunt                  | Top 5 of the day, 200+ upvotes    | Goal, not guaranteed            |
| Signups                       | 150                               | ~15% landing → signup           |
| First scan completed          | 38+                               | 25%+ activation (35 is 23.3%)   |
| Lifetime sales                | 10–20                             | $1.5K–$6K revenue               |
| Build spec copy/download      | 40+ actions                       | New 2.0 activation signal       |
| Feedback replies / DMs        | 25+                               | Conversations, not just metrics |
| Scan failure rate             | Under 5%                          | Guardrail                       |
| P0 bugs                       | 0 open                            | Guardrail                       |
| Uptime (launch week)          | 99.5%+                            | Guardrail                       |
| Median first support response | Under 24h; same day on launch day | Guardrail                       |

### 3.3 30-day targets (by March 6, 2027)

- Baseline lifetime customers + 30 (30-day total = baseline + 30).
- Activation rate 35%+ (signed up → completed scan).
- 50%+ of activated users copy or download at least one build spec.
- Send one 1-question NPS + one open feedback field to activated users at day 14 and day 30.
- Support volume under control; top 5 help docs created from real questions.
- Next feature chosen from evidence, not guesses.

**Definitions:** Activation = completes one scan and opens one report. Activation rate = activated signups ÷ total signups in period. Build spec action = Copy Prompt or Download `.md` click. Paid conversion = completed Stripe checkout for Founder or Studio LTD.

---

## 4. Channels and Budget

| Channel                      | Plan                                                                                                                                                                 | Budget      |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Product Hunt (primary event) | Schedule 12:01am PT Feb 4. Gallery: 5 images + demo video. Founder first comment. Reply to every comment within 30–60 min. Never ask for upvotes or join vote rings. | $0          |
| Email (Loops)                | Launch email to existing users and warm list on day 1; follow-up to non-openers day 3.                                                                               | $0          |
| Blog and SEO                 | Launch post + use-case post; update 21 existing posts and `/niches`, `/features/*`, `/free-tools/*`, `/resources/*`, `/docs` internal links after restyle.           | $0          |
| X/Twitter and LinkedIn       | Build-in-public launch thread and founder post; 2–3 posts/day during launch week.                                                                                    | $0          |
| Reddit                       | Value-first posts in r/SaaS, r/indiehackers, r/startups. Share a data teardown or free sample, not a bare link. Read each rule first.                                | $0          |
| Indie Hackers                | Launch post with real numbers and lessons.                                                                                                                           | $0          |
| Hacker News                  | Optional Show HN only for a real technical angle (extraction pipeline or build spec generator). Skip if weak.                                                        | $0          |
| Directories                  | Existing badges: Product Hunt, Startup Directory, Findly. Add BetaList, Uneed, Microlaunch and relevant SaaS directories.                                            | $0          |
| Newsletter promo             | Only with strong audience fit.                                                                                                                                       | $0–$300 cap |
| Paid ads                     | Skip for 2.0; revisit after activation data exists.                                                                                                                  | $0          |

---

## 5. Timeline

Dates are proposed. Keep the order; use Feb 11 if blockers slip.

### Phase 0 — Release hygiene (Dec 23–Jan 3)

- Sync local `master` with `origin/master`; create `release/2.0`; commit all work; open PR (B1).
- Fix CI triggers and add test, tsc, build, lint steps once B2 is green.
- Capture baseline (section 3.1).
- Freeze 2.0 scope; start public page restyles (B3), 2.0 merchandising (B4), auth fixes (B6), and brand/claim fixes (B11, B12).
- **Exit:** branch pushed; CI green; launch tracker live; at least half of public pages restyled.

### Phase 1 — Blockers and QA pass 1 (Jan 4–10)

- Finish B3, B4, B6, B11, B12; fix B8 bugs.
- Signed-in QA pass 1 using the section 6.3 matrix (B7). Log each bug with severity.
- Auth flows tested on preview (B6); public CTA path settled (B5).
- [x] Implement funnel events, attribution capture, and error tracking code (B10); run Lighthouse checks (B14). Configure and verify production Sentry/webhook env vars before launch.
- **Exit:** every blocker is closed or has an owner and a date.

### Phase 2 — Beta and billing (Jan 11–17)

- Recruit 10–15 beta testers (existing users, Indie Hackers, X, friends) with one structured feedback form.
- Stripe test-mode billing dry run and live-config check (B9).
- Record demo video and screenshots (B13); draft Product Hunt copy, X thread, launch email, blog posts.
- **Exit:** beta feedback triaged; P0/P1 fixes scoped; billing dry run passed.

### Phase 3 — Beta fixes and launch content (Jan 18–24)

- Ship beta P0/P1 fixes only. Feature freeze starts Jan 25.
- Finish all launch assets (section 8) and schedule content.
- Update FAQ, help page, and support macros (B15).
- **Exit:** assets complete; content scheduled; P0/P1 fixes verified.

### Phase 4 — Release candidate (Jan 25–31)

- Run the manual QA matrix on the production release candidate with a test account (no automated regression suite exists).
- Dry-run the launch day checklist on Jan 29; verify backups, runbooks, Vercel rollback, Stripe webhooks.
- Finalize Product Hunt draft and confirm the Feb 4 slot.
- **Exit:** release candidate verified; rollback tested; all blockers closed.

### Phase 5 — Freeze and prep (Feb 1–3)

- Code freeze: P0 fixes only; no refactors, no migrations on launch day.
- Final smoke test Feb 2; go/no-go on Feb 2 (section 9.1).
- Schedule launch email (6:00am PT) and X thread (5:30am PT).
- Share a ready link and images with friendly supporters (no upvote requests).
- **Exit:** go/no-go signed; calendar clear for launch day.

### Launch and follow-up

- **Feb 4 (Thu):** launch day runbook (section 9).
- **Feb 5–11:** daily replies, P0/P1 triage, launch retro blog post, follow-up emails.
- **Feb 12–18:** launch retro; set the 30-day roadmap from data.

---

## 6. Workstreams and Checklists

### 6.1 Engineering

- [ ] Sync `origin/master`, branch `release/2.0`, PR, merge, clean tree.
- [x] CI: trigger on default branch (`master` or rename to `main`); add tsc, build, lint, tests. (`.github/workflows/ci.yml`: lint, typecheck, tests on `main` and `master`; Lighthouse workflow builds the app.)
- [x] Fix ESLint + TS 7 incompatibility. (TypeScript pinned to `6.0.3` for `typescript-eslint`; `bun run lint` passes with 0 errors and 0 warnings.)
- [ ] Fix `todo.md` §17 items: credit deduction race, regex validation, stuck runs cron, unbounded metrics query, comparison validation.
- [ ] Auth: test email/password sign-up/sign-in, forgot/reset, sign-out; verify or hide GitHub OAuth. (Invented insight cards and avatar asset removed.)
- [ ] Billing: live prices for `STRIPE_PRICE_LTD_FOUNDER`, `STRIPE_PRICE_LTD_PROFESSIONAL`, `STRIPE_PRICE_LTD_UPGRADE`; verify both webhook routes, entitlements, credits, manual refunds.
- [x] Observability: funnel events, error tracker, uptime check on `/api/health`. (Implemented and tested; `scan_completed` is emitted by the mining worker and `checkout_completed` by the shared Stripe webhook processor. Set `SENTRY_DSN` and/or `ERROR_WEBHOOK_URL` in Vercel to enable external error alerts.)
- [x] Landing/pricing: add 2.0 + build spec merchandising; remove unsupported export claims; fix pricing-period wording.
- [x] Public pages: restyle all pages linked from header/footer.
- [x] Public CTA: point launch links to `/` or `/pricing`; optionally preserve `next` URL through auth and add a public sample report. (`/sample-report` is the public sample report; public pages link to `/sample-report` or `/pricing`. Signed-out `/dashboard/*` and `/onboarding/*` visits now redirect to `/sign-in?next=...`, safe `next` is preserved through sign-in, email sign-up, and all onboarding steps into celebration, and sign-in defaults to `/dashboard/search`. GitHub OAuth new-account sign-up goes through onboarding without `next`. Report sharing is hidden until public, revocable share links exist.)
- [x] Performance/accessibility: Lighthouse checks; font/image loading; focus states. (Local Lighthouse: `/`, `/pricing`, `/sample-report`, `/blog`, `/niches` score 99–100 performance/accessibility/best-practices and 100 SEO; auth pages 100 except SEO 66 from intentional `robots.txt` disallow.)
- [ ] Pre-launch database snapshot; verify Vercel instant rollback. (Snapshot script + runbook ready in `scripts/db-snapshot.mjs` and `docs/runbooks/prelaunch-snapshot-and-rollback.md`; real snapshot and Vercel rollback verification are blocked here: `pg_dump`/`pg_restore` and `VERCEL_TOKEN`/`vercel` CLI are missing.)

### 6.2 Design and content

- Restyle blog (index + 21 posts), docs, features, niches, resources, free tools, case studies, privacy, terms.
- Removed invented auth insight cards and avatar hotlinks; auth pages now use static, truthful product copy.
- Final copy review: headline, pricing, limits, guarantees, FAQ, 2.0 value proposition.
- Screenshots and demo video: landing hero, report detail with score and idea tabs, agent build spec modal (word count + Download `.md`), compare view, dashboard overview.
- Blog posts:
  1. "Introducing ThreddIQ 2.0: from Reddit complaints to a build spec" (publish Feb 4).
  2. "How to turn a Reddit complaint into a shipped MVP with one prompt" (publish Feb 11).
- Changelog entry: redesign, build spec, auth, dashboard upgrades, bug fixes.

### 6.3 Manual QA matrix

| Area                  | Checks                                                                                                                                                |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing / pricing     | Hero search, trending tags, proof badges, pricing comparison toggle, FAQ, all header/footer links, mobile menu, new 2.0 section, CTA destinations     |
| Public pages          | Blog index/post, niches, resources, free tools, docs, case studies, legal; consistent styling and working links                                       |
| Auth                  | Sign up, sign in, GitHub (if enabled), forgot/reset with real inbox, errors, loading, redirect after login (no lost deep link)                        |
| Onboarding            | New user completes steps; skip/back; defaults save; redirect to dashboard                                                                             |
| Search / analysis     | Quick scan + wizard, subreddit suggestions, time windows, depth gating, plan dialog, live progress, SSE reconnect, failure state, redirect to report  |
| Report                | Idea tabs, filters, expand narrative, tooltips, share modal, bookmark, CSV/JSON/Notion export, Copy Prompt, Download `.md`, demo report as fresh user |
| Compare / bookmarks   | Pick 2 reports, charts, head-to-head lists, CSV/JSON/Notion export, saved filters, bookmark removal                                                   |
| Billing / settings    | Plan entitlements (starter 1, founder 30, professional 100), limits, upgrade checkout, profile, notifications, scoring weights, danger zone           |
| Admin / health / help | Admin role gate, health charts, help FAQ search, 2.0 content, no stale subscription-management promise                                                |
| Cross-cutting         | 404, empty/loading/error states, keyboard nav, focus rings, mobile nav, status banner                                                                 |

Run at 375, 768, 1024, and 1440 px.

### 6.4 Support readiness

- [ ] Canned replies: pricing/LTD, refunds (14-day), scan limits, depth differences, subreddit count, slow scans/Reddit limits, data privacy, build spec usage, upgrade path, "how do I manage my LTD purchase" (refunds/updates via support).
- [ ] Check support inbox and forwarding; same-day response on launch day.
- [ ] Short feedback form (Tally/Google Form) linked from Help & Support.
- [ ] Verify Loops welcome, digest, and launch emails render and deliver.

---

## 7. Pricing and Offer

| Plan                | Price         | Included                                                                                                                                                                                                                                                                                                                      |
| ------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Starter (free)      | $0            | 1 scan/month, 3 subreddits per scan, basic depth (BYOK locked)                                                                                                                                                                                                                                                                |
| Founder Pass (LTD)  | $149 one-time | 30 scan credits/month (up to 60 Basic or 15 Deep scans), up to 10 subreddits, basic + deep depth, save reports, BYOK (OpenRouter key waives monthly scan credit limit), 20% lifetime discount on top-up credits, Founder badge, upgrade to Studio for $150 difference                                                         |
| Studio Master (LTD) | $299 one-time | 100 scan credits/month (up to 200 Basic, 50 Deep, 20 Advanced, or 10 Ultra scans), unlimited subreddits, basic + deep + advanced + ultra depth, trend velocity engine, SaaS opportunities, custom patterns, BYOK (OpenRouter key waives monthly scan credit limit), 40% lifetime discount on top-ups, priority roadmap voting |

All lifetime plans include a **14-day money-back guarantee**.

**Offer rules:**

- **No discount on the lifetime price.** Protect price integrity and early buyers. No bonus is planned; if one is added later it must be simple to deliver without new code and must not delay launch.
- Do not add scarcity copy unless a real cap exists and is tracked. Never fake urgency.
- Keep prices, limits, and export/guarantee claims identical across landing, pricing, FAQ, checkout, and emails (B12).
- Verify checkout links pass the right plan (`/sign-up?plan=founder-ltd`, `/sign-up?plan=professional-ltd`).
- Approve 14-day refunds without friction and log the reason. Two or more refunds in launch week trigger a copy/onboarding review.

---

## 8. Launch Assets

### 8.1 Checklist

- [ ] Product Hunt gallery: 5 images (1270×760) — hero, report page, build spec modal, compare view, pricing — plus GIF or video.
- [ ] 60–90s demo video: paste keyword → scan → view report → copy/download build spec.
- [ ] OG images verified for home, pricing, report share; preview in X, LinkedIn, and iMessage/Slack.
- [ ] Screenshots (16:9 and 4:5 crops) for blog/X/LinkedIn.
- [ ] Launch blog post (Feb 4) and use-case post (Feb 11).
- [ ] Launch email (2 subjects + preview + body + plain-text variant).
- [ ] Product Hunt copy: tagline (48 chars), description with 3 bullets, LTD pricing + guarantee, founder first comment.
- [ ] X launch post and optional thread (drafts below), LinkedIn post (draft below), Reddit/Indie Hackers drafts (value-first).
- [ ] X profile updated before launch: display name, bio, avatar, header, website, and pinned post (section 8.3).
- [ ] LinkedIn profile and optional company page updated before launch: headline, About, banner, photo, Featured links, and custom URL (section 8.4).
- [ ] Changelog entry: redesign, build spec, auth, dashboard upgrades, bug fixes.
- [ ] Support macros and FAQ updates (B15).
- [ ] One short share link for supporters: landing page URL + quote image.

### 8.2 Copy drafts

**Product Hunt:**

- Name: ThreddIQ
- Tagline (48 chars): `Turn Reddit complaints into validated SaaS ideas`
- Description: "ThreddIQ mines real Reddit complaints, extracts pain points, budget signals, and buyer language, then scores each SaaS opportunity. New in 2.0: every idea includes a detailed build spec you can paste into Cursor, Claude, or ChatGPT. Lifetime pricing from $149, 14-day money-back guarantee, free starter tier."

**Founder first comment (draft):**

> Hey Product Hunt, I'm Alex, founder of ThreddIQ.
>
> I built ThreddIQ because I was tired of guessing what to build next. Public Reddit threads are full of people describing what is broken, what they already pay for, and what they wish existed. The problem was noise. So ThreddIQ mines threads, extracts real pain points, pulls budget signals, and scores each opportunity.
>
> Today we're launching ThreddIQ 2.0:
>
> - A complete redesign from landing page to dashboard.
> - "Build this with your agent": every idea includes a detailed build spec (about 3,270 words, 16 sections) with features, data model, routes, security rules, tests, and acceptance criteria. Copy it or download `.md` and paste it into your coding agent.
> - Better reports, side-by-side comparison, filtered evidence, and faster auth.
>
> Lifetime pricing, no subscriptions: Founder Pass $149, Studio Master $299, 14-day money-back guarantee. Free starter tier too.
>
> I'd love your feedback: what would make the build spec more useful in your workflow? I'm here all day.

**X launch post (primary launch-day post, ready to publish):**

_Use this as the main X post on launch day. The 6-post thread below is an optional follow-up._

```text
Most SaaS ideas fail because nobody wants them.

I built ThreddIQ to fix that: it mines real Reddit complaints, scores the opportunity, and writes a build spec for your AI coding agent.

ThreddIQ 2.0 is live. Lifetime pricing. Free to start → https://threddiq.com
```

**LinkedIn launch post (ready to publish on launch day):**

```text
Most SaaS products fail for a simple reason: nobody wanted them.

I kept seeing founders, myself included, spend months building before checking whether people actually had the problem.

Reddit is full of people describing broken workflows, tools they already pay for, and what they wish existed. The hard part is turning that noise into a clear decision.

That is why I built ThreddIQ. It mines public Reddit complaints, pulls out real pain points, budget signals, and buyer language, then scores each opportunity. Today I am launching ThreddIQ 2.0:

- A full redesign from landing page to dashboard.
- Every idea comes with a build spec: a 16-section document with features, data model, routes, security, tests, and acceptance criteria. Copy it or download it as Markdown and hand it to Cursor, Claude, or ChatGPT.
- Redesigned reports, side-by-side comparison, saved reports, and bookmarks.

No subscriptions. Founder Pass is $149 and Studio Master is $299, both one-time payments with a 14-day money-back guarantee. There is a free starter tier too.

If you are deciding what to build next, try it with a real niche: https://threddiq.com

I would love to hear what would make the build spec more useful in your workflow.
```

**X thread (6 posts):**

1. Most SaaS ideas fail because nobody wants them. I built a tool that mines Reddit for real complaints, budget signals, and buyer words—then turns the best idea into a build spec for your AI coding agent. ThreddIQ 2.0 is live. [link]
2. 2.0 is a full redesign: new landing page, dashboard, reports, compare view, and auth.
3. New in 2.0: "Build this with your agent." Each idea becomes a 16-section, ~3,270-word spec with evidence, 16 features, data model, routes, security, tests, and acceptance criteria. Paste it into Cursor, Claude, or ChatGPT.
4. Every report shows real quotes with thread links, willingness-to-pay signals, competitors, buyer language, and a validation score.
5. Lifetime pricing, no subscriptions: Founder $149 (30 scan credits/mo: up to 60 Basic or 15 Deep scans), Studio $299 (100 scan credits/mo: up to 200 Basic, 50 Deep, 20 Advanced, or 10 Ultra scans, unlimited subreddits). 14-day money-back guarantee. Free starter tier. [link]
6. Try it on a real niche: [link]. Feedback? Reply here or DM. I'll share what I learn all week.

**Launch email:**

- Subject A: "ThreddIQ 2.0 is live: find the idea, get the build spec"
- Subject B: "From Reddit complaint to build spec in minutes"
- Preview: "New design, new build spec generator, same lifetime pricing."
- Body: three short paragraphs — what changed; how to use it in three steps; pricing, guarantee, and one CTA. CTA goes to `/` or `/pricing` (or a public demo route once B5 is done), never to a URL that redirects to a generic sign-in.

**Blog post outline ("Introducing ThreddIQ 2.0"):**

1. Why idea validation is broken (guessing, slow interviews, noisy scraping).
2. What ThreddIQ does: evidence → score → build spec.
3. New design and dashboard walkthrough.
4. Build spec generator: what is inside, how to use it with a coding agent, example output.
5. Who it is for and what it is not.
6. Pricing, guarantee, and sample link.
7. Launch-week feedback ask.

### 8.3 X profile setup

Goal: a founder-led product profile that explains the value in under five seconds and gives visitors one clear next step.

**Profile fields (ready to paste):**

| Field        | Value                                                                                                                                                       | Why                                                                                                                                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Handle       | `@snackforcode` if it is the active account. Use `@threddiq` only for a new account or if you accept updating links.                                        | Keep `@snackforcode` to keep your followers and existing site links. A matching handle makes brand search easier. If you switch, update `siteConfig.socialLinks` in `lib/seo.ts` and the expected values in `tests/seo.test.ts`. |
| Display name | `ThreddIQ — Reddit → AI build spec`                                                                                                                         | Names the brand and the outcome in one line. Use `ThreddIQ · Alex` if you want a more personal tone.                                                                                                                             |
| Bio          | `Find what your competitors' customers hate. Turn Reddit complaints into scored SaaS ideas and a build spec for Cursor, Claude, or ChatGPT. Free to start.` | Covers the job, the output, the tools buyers already use, and the free start. It also includes search words: Reddit, SaaS ideas, and build spec.                                                                                 |
| Location     | `Remote` (or your city if you post as a founder)                                                                                                            | Fits a small SaaS brand. Do not use a fake location.                                                                                                                                                                             |
| Website      | `https://threddiq.com`                                                                                                                                      | One clear destination. Optional tracked link: `https://threddiq.com?utm_source=x&utm_medium=profile`.                                                                                                                            |
| Avatar       | 400×400 px logo mark on a solid background                                                                                                                  | Stays readable in a small circle. Do not put small text in the avatar.                                                                                                                                                           |
| Header image | 1500×500 px, one visual story in the center-safe area                                                                                                       | Show "Reddit complaint → scored idea → build spec" in the white, black, and orange ThreddIQ style. Keep text large enough to read on a phone. Put no important content in the bottom-left corner; the avatar covers it.          |

**Setup steps:**

1. Open the existing `@snackforcode` account, or create a new account with an email inbox you control (not the shared support inbox). Turn on two-factor authentication.
2. Keep `@snackforcode` if it is your active account. Switch to `@threddiq` only for a new account, or if you accept losing the old handle and updating links. After a switch, update `siteConfig.socialLinks` in `lib/seo.ts` and the expected handle and URL in `tests/seo.test.ts`.
3. Paste the display name, bio, location, and website from the table above.
4. Upload the avatar and header image. Check the preview on both mobile and desktop.
5. Pin the X launch post from section 8.2 on launch day. Before launch, pin a short demo post with one real niche example and a screenshot. Add a reply with the public sample report once the 2.0 deploy is live and `https://threddiq.com/sample-report` opens when logged out.
6. Search X for `ThreddIQ` and your active handle (`@snackforcode` or `@threddiq`) to confirm the profile appears with the right name and bio.
7. Optional: X Premium adds editing, longer posts, and a checkmark. It is not required.

**Posting rhythm:**

- During launch week, post 2–3 times per day, as listed in section 4. In normal weeks, use the X cadence in `marketing.md` section 6.2: 3 posts per week plus 10-minute reply sessions on 4 days.
- Mix three types: build-in-public notes (one choice, one lesson), niche teardowns (a real public complaint → score → spec excerpt), and short demos or screenshots.
- Reply to founders and product people first. Add a link only when it helps the answer.
- Do not buy followers or engagement. Do not use automated follow or reply tools.

### 8.4 LinkedIn profile setup

Goal: make Alex's founder profile the main LinkedIn hub for ThreddIQ. A founder profile usually builds trust faster than a company page early on. Add a company page only if you can keep it updated.

**Personal profile fields (ready to paste):**

| Field                | Value                                                                                                                                                 | Why                                                                                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name                 | `Alex Gutscher`                                                                                                                                       | Keep the real founder name. Add `(ThreddIQ)` only if you want the brand in search results.                                                                                   |
| Headline (147/220)   | `Founder of ThreddIQ · Turn Reddit complaints into scored SaaS ideas and a 16-section build spec for Cursor, Claude, or ChatGPT · Building in public` | Leads with the role, the outcome, and the tools buyers use. It also gives LinkedIn search words for your profile.                                                            |
| About (within 2,600) | Paste the About copy below.                                                                                                                           | Tells the founder story, explains the product, states the price clearly, and gives one next step.                                                                            |
| Profile photo        | 400×400 px headshot on a plain background                                                                                                             | A clear face builds trust. Do not use the product logo on a personal profile.                                                                                                |
| Banner               | 1584×396 px, one visual story in the center-safe area                                                                                                 | Show "Reddit complaint → scored idea → build spec" in the white, black, and orange ThreddIQ style. Keep key text centered and away from the edges; check the crop on mobile. |
| Custom URL           | `linkedin.com/in/alexgutscher` if it is available. Otherwise keep the current URL: `https://www.linkedin.com/in/alex-gutscher-590384208/`.            | A short URL looks clean on posts and decks. If you change it, update `siteConfig.socialLinks` in `lib/seo.ts` and the expected URL in `tests/seo.test.ts`.                   |
| Location             | Your real city and region                                                                                                                             | Helps local networks and founder communities find you. Do not use a fake location.                                                                                           |
| Contact info         | Website `https://threddiq.com`, support email `support@threddiq.com`                                                                                  | Gives buyers one clear place to learn more or ask a question.                                                                                                                |

**About copy (ready to paste):**

```text
Most SaaS products fail for a simple reason: nobody wanted them.

I am Alex, founder of ThreddIQ. I kept seeing founders, myself included, spend months building before checking whether people actually had the problem.

Reddit is full of people describing broken workflows, tools they already pay for, and what they wish existed. The hard part is turning that noise into a clear decision.

ThreddIQ mines public Reddit complaints, pulls out pain points, budget signals, and buyer language, then scores each opportunity. Every idea also comes with a 16-section build spec with features, data model, routes, security, tests, and acceptance criteria. You can copy it or download it as Markdown and hand it to Cursor, Claude, or ChatGPT.

No subscriptions. There is a free starter tier, Founder Pass is $149, and Studio Master is $299. Both are one-time payments with a 14-day money-back guarantee.

If you are deciding what to build next, try ThreddIQ with a real niche: https://threddiq.com

I share what I build and learn in public here on LinkedIn. Send me a message if you want to compare notes on idea validation.
```

**Experience entry:**

- Title: `Founder`
- Company: `ThreddIQ`
- Start date: use your real start date.
- Description: `I build ThreddIQ, a tool that mines public Reddit complaints, scores SaaS opportunities, and turns each idea into a 16-section build spec for AI coding agents. Learn more at https://threddiq.com.`

**Featured section (in this order):**

1. The LinkedIn launch post from section 8.2, once it is live.
2. The public sample report: `https://threddiq.com/sample-report`. Add this only after the 2.0 deploy is live and the link opens when logged out. Before that, use `https://threddiq.com`.
3. The 60–90s demo video or a screenshot post that shows a scan report and the build spec.
4. The website with a tracked link: `https://threddiq.com/?utm_source=linkedin&utm_medium=social&utm_campaign=2_0-launch`.

**Optional ThreddIQ company page:** create it only if you will post there at least once per week. Use the name `ThreddIQ`, the tagline `Turn Reddit complaints into scored SaaS ideas and AI build specs.`, the same logo and banner style, industry `Software Development`, company size `1–10 employees` if accurate, and website `https://threddiq.com`. Link the company page from Alex's Experience entry so it appears on the profile.

**Setup steps:**

1. Open Alex's LinkedIn profile. Upload the headshot and banner. Check them on mobile and desktop.
2. Paste the headline and About copy. Keep short paragraphs and no more than one clear link.
3. Update the current Experience entry with the title `Founder`, company `ThreddIQ`, your real start date, and the description above.
4. Add the website and `support@threddiq.com` to Contact info. Set a short custom URL if one is free. If the URL changes, update `lib/seo.ts` and `tests/seo.test.ts`.
5. Add the Featured items in the order above. Confirm the website opens when logged out, and add the sample report only after the 2.0 deploy is live.
6. Open the public profile preview. Check that the headline, photo, banner, Featured links, and Experience render with no cut-off text.
7. Search LinkedIn for `ThreddIQ` and `Alex Gutscher` to confirm the profile and optional company page are easy to find.
8. Keep prices, limits, and product claims current. Do not claim customers, revenue, or results you cannot prove.

**Posting rhythm:**

- Publish the launch post at 5:35am PT on launch day (section 9.2). Follow the dates in section 10 after that.
- During launch week, post 2–3 times per day across X and LinkedIn, as listed in section 4. For normal weeks, use the LinkedIn cadence in `marketing.md` section 6.2: 1 post per week plus 5 personal notes on 2 days per week.
- Put the hook in the first two lines, then short paragraphs. Use one clear question at the end to invite replies.
- Mix founder lessons, niche teardowns with a real screenshot, and real launch numbers when you have them.
- Reply to founders and product managers first. Help first, link second. Do not use engagement pods or automated tools.

---

## 9. Launch Day Runbook — Thursday, February 4, 2027

### 9.1 Go/no-go (decide Feb 2)

- [ ] `master` deployed and healthy for 72 hours.
- [ ] No P0 bugs in 48 hours.
- [ ] Blockers B1–B15 closed; linters, tests, tsc, build green.
- [ ] Stripe live checkout verified (recent test or live check); webhook deliveries return 200.
- [ ] Auth flows verified on production; GitHub button configured or hidden.
- [ ] Build spec Copy/Download work on production; demo report verified with a fresh user.
- [ ] Analytics events firing; error alerting connected; `/api/health` green.
- [ ] Launch assets live/scheduled; support inbox clear.
- [ ] Database backup taken; no migrations planned for launch day; rollback plan known (section 9.4).
- **Decision owner:** Founder. **Backup decision-maker:** [name/advisor — TBD].
- Decision recorded: ______ (yes/no). If no, move to Feb 11.

### 9.2 Schedule (US Pacific)

| Time         | Action                                                                                              | Owner / backup |
| ------------ | --------------------------------------------------------------------------------------------------- | -------------- |
| 12:01am      | Product Hunt listing goes live; confirm images, links, comment posted                               | Founder / TBD  |
| 12:05am      | Smoke-test `/`, `/pricing`, `/sign-in`, demo flow; check Stripe webhook heartbeat and `/api/health` | Founder / TBD  |
| 5:30am       | Post X launch post (or thread); 5:35am publish LinkedIn post                                        | Founder / TBD  |
| 6:00am       | Send launch email via Loops                                                                         | Founder / TBD  |
| 6:15am       | Post on Indie Hackers and relevant Reddit communities (stagger 30+ min, follow rules)               | Founder / TBD  |
| 6:30–9:00am  | Reply to every Product Hunt comment within 30 min; watch uptime/errors                              | Founder / TBD  |
| 9:00am       | Record visitors, signups, activations, sales, errors in tracker                                     | Founder        |
| 12:00pm      | Build-in-public update (one metric + one lesson); reply to comments/DMs                             | Founder        |
| 12:00–5:00pm | Continue reply cadence; watch Stripe; personally thank every buyer                                  | Founder        |
| 5:30pm       | Day-1 recap post (thanks + best feedback); monitor evening traffic                                  | Founder        |
| 10:00pm      | Enter day-1 numbers; list bugs for Feb 5 triage; no risky deploys                                   | Founder        |

### 9.3 Launch-day rules

- No risky deploys. P0 fixes only, with a test and rollback ready.
- Answer product questions before promoting. Help first, link second.
- Never ask for upvotes, offer vote incentives, or join vote rings.
- Screenshot every testimonial, comment, and bug for the launch log.
- If a feature breaks: disable via `lib/feature-flags.ts` if possible, or roll back; communicate honestly.
- Watch runbooks: `docs/runbooks/high-ai-cost-spike.md`, `reddit-api-block.md`, `database-connection-exhaustion.md`.

### 9.4 Incident and rollback plan

**Rollback triggers (any one):**

- Sign-in/sign-up broken or error rate > 25% for more than 5 minutes.
- Checkout or webhook 5xx rate > 10% for 5 minutes, or entitlements not granted after payment.
- Sustained scan failure rate > 25% for 15 minutes.
- Data loss/corruption or security issue.
- Page/API latency makes the product unusable for more than 10 minutes.

**Steps:**

1. Declare incident in the tracker; start a 30-minute status cadence.
2. Promote the previous Vercel deployment (instant rollback) if the release caused it. No launch-day migrations, so code rollback is enough for app bugs.
3. Disable the broken surface with `lib/feature-flags.ts` if rollback is not immediate.
4. For billing: inspect Stripe webhook deliveries, replay failed events from the Stripe dashboard; grant entitlements manually if needed; refund on request.
5. For data incidents: use Neon/Postgres point-in-time restore or the pre-launch snapshot; never restore without recording a backup first.
6. Post a short status note (email/in-app/social): what is affected, what is safe, next update time.
7. After resolution: root-cause note, test or guardrail added, customer follow-up. Do not repeat the same deploy until verified on preview.

**Status note template:**

> "We're aware of an issue affecting [feature]. We're on it and will update here within 30 minutes. Nothing is lost—your scans and reports are safe."

**Tools:** Vercel (deployments, logs, rollback) · Stripe (payments, webhooks, refunds) · Neon/Postgres (connections, queries, restore) · OpenRouter (spend, limits) · Loops (delivery) · support inbox.

---

## 10. Content Calendar

| Date         | Channel           | Content                                                                                                                   |
| ------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Jan 14       | X / LinkedIn      | Teaser: redesign before/after screenshots                                                                                 |
| Jan 21       | Blog              | "How to validate a SaaS idea with Reddit in one afternoon" (refresh, link 2.0)                                            |
| Jan 28       | X / LinkedIn      | Teaser: 15-second build spec demo clip                                                                                    |
| Feb 1        | Email             | Short "Something new is coming Thursday" teaser                                                                           |
| Feb 4 (Thu)  | All               | Launch: Product Hunt, X launch post (or thread), LinkedIn, launch email, IH, Reddit, blog post "Introducing ThreddIQ 2.0" |
| Feb 5        | X / LinkedIn      | Demo clip + one customer problem/story                                                                                    |
| Feb 8        | Email             | Follow-up to non-openers; onboarding help to new users                                                                    |
| Feb 9        | X / LinkedIn      | Behind the numbers: launch week lessons                                                                                   |
| Feb 11 (Thu) | Blog              | "From Reddit complaint to build spec: a step-by-step walkthrough"                                                         |
| Feb 12–18    | X / LinkedIn / IH | Build-in-public updates, testimonials (with permission), shipped fixes                                                    |

---

## 11. Risks and Mitigation

| Risk                                          | Likelihood       | Impact      | Mitigation                                                                 |
| --------------------------------------------- | ---------------- | ----------- | -------------------------------------------------------------------------- |
| 2.0 work lost or branch conflict              | Medium           | High        | Sync `origin/master`; commit and push `release/2.0` today; tag `v2.0.0-rc` |
| CI/lint/TS 7 blocks merges                    | High (present)   | Medium      | Fix workflow triggers and TS/lint compatibility in Phase 0                 |
| Public pages clash with new landing           | High             | Medium      | B3 restyle; prioritize header/footer pages; hide low-value links if late   |
| Landing never mentions 2.0/build spec         | High (present)   | High        | B4 merchandising before beta                                               |
| Auth E2E flows untested                       | Medium           | Medium      | B6: test email/password, reset, and OAuth flows                            |
| Launch CTAs dead-end at sign-in               | High (present)   | Medium      | B5: CTA to `/` or `/pricing`; preserve `next` if time allows               |
| Signed-in regressions                         | Medium           | High        | B7 QA matrix + beta testers                                                |
| Stripe entitlement/webhook mismatch           | Medium           | High        | B9 test-mode dry run + live verification                                   |
| AI cost spike                                 | Medium           | Medium      | Hourly OpenRouter check on launch day; rate limits; runbook                |
| Reddit rate limit/block                       | Medium           | High        | Fallback chain; runbook; set expectations for slow scans                   |
| Low turnout                                   | Medium           | Medium      | Multi-channel launch, 30 direct founder invites, evergreen SEO posts       |
| Unsupported claims (exports, subreddit count) | Medium (present) | Medium–High | B12 cleanup before assets are finalized                                    |
| Single-founder bottleneck/burnout             | Medium           | Medium      | Pre-written assets; 3 primary channels; no new feature work until Feb 18   |
| Refund spike                                  | Low              | Medium      | Frictionless refunds; exit survey; fix top complaint                       |
| Site outage                                   | Low              | High        | Rollback plan (9.4); status template; backup launch date                   |

---

## 12. Post-Launch Plan (30 / 60 / 90 Days)

### Days 1–7: stabilize and learn

- Triage bugs daily; ship P0/P1 fixes only.
- Personally thank every buyer and ask for a testimonial (with permission).
- Collect questions into FAQ/help docs.
- Post one build-in-public update per day.
- Review metrics on day 3 and day 7 against section 3.2.

### Days 8–14: activate and convert

- Email non-activated signups a 2-minute walkthrough.
- Send the 1-question NPS + open feedback field to activated users.
- Publish the launch retro post with real numbers and lessons.
- Fix the top onboarding drop-off; choose one growth experiment for the month.

### Days 15–30: compound

- Publish two SEO posts answering real customer questions.
- Add 2–3 customer stories (with permission) to landing or case studies.
- Review refunds, support load, AI cost per scan, failure rate.
- Send the day-30 NPS/feedback prompt; build a prioritized 2.1 list from requests.

### Days 31–60: retention and expansion

- Improve weekly digest open rate and content.
- Explore one high-leverage backlog item from `todo.md` §16 (Hacker News mining or Product Hunt review mining first).
- Double down on channels that worked; drop channels that did not.
- Do not change lifetime pricing mid-cohort without clear buyer terms.

### Days 61–90: next major version

- Ship the top requested feature from data (candidates: `/changelog` page, public demo route, email verification, collaboration).
- Review pricing, activation, and retention; set 3.0 bets.
- Run a quarterly security and dependency review.
- Update this plan for the next release.

---

## 13. Open Decisions and Assumptions

- **Launch date:** Feb 4, 2027 is proposed. Confirm after B1–B15 are closed; backup is Feb 11.
- **No discount and no bonus** by default. If a bonus is added, it must be simple to deliver and must not delay launch.
- **Email verification:** not built. Out of scope for 2.0; evaluate for 2.1.
- **Error tracking:** implemented in `lib/error-tracker.ts` with structured `error.captured` logs, optional Sentry (`SENTRY_DSN`) or webhook (`ERROR_WEBHOOK_URL`) forwarding, and `/api/health` uptime checks. Set the env vars in Vercel; otherwise use Vercel log alerts.
- **Public CTA strategy:** default is `/` and `/pricing` only. Add a public sample report or preserve `next` through auth only if it fits before beta.
- **Brand and contact:** use ThreddIQ, `support@threddiq.com`, and the social profile list in `lib/seo.ts` `siteConfig` (X `@snackforcode`, LinkedIn Alex Gutscher, GitHub `Pain-Point-Miner`) everywhere.
- **NPS:** one question plus one open feedback field, sent at day 14 and day 30. No 10-question survey.
- **Support coverage:** Founder owns launch day; name a backup responder (VA/contractor/friend) before Feb 1.

---

## 14. Quick Links

- Product: `/` · `/pricing` · `/dashboard/search` · `/dashboard/reports/demo-sample-report-v1` (signed-in, onboarded users)
- Content: `/blog` · `/niches` · `/docs` · `/features/[slug]` · `/free-tools/[slug]` · `/resources/[slug]` · `/case-studies`
- Engineering: `README.md` · `SECURITY.md` · `todo.md` · `docs/runbooks/*` · `.github/workflows/ci.yml` · `.lighthouserc.json`
- Key 2.0 files: `components/landing/*` · `app/(dashboard)/dashboard/reports/[id]/page.tsx` · `lib/agent-prompt.ts` · `tests/agent-prompt.test.ts` · `components/auth/AuthShell.tsx` · `next.config.ts`

---

_Update this file as decisions are made. At launch retro, record final numbers and what you would change next time._
