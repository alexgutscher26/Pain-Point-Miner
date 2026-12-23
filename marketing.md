# ThreddIQ 2.0 Marketing Plan

> **Owner:** Founder (Alex) · **Status:** Draft v1 · **Created:** 2026-12-23
> **Planning window:** December 2026 – May 2027 (pre-launch + first 90 days after launch)
> **Launch date:** Thursday, February 4, 2027 (backup: February 11, 2027). Launch-day operations live in `launch.md`.

---

## 0. Strategy on a Page

| Item                      | Decision                                                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **What we sell**          | ThreddIQ mines real Reddit complaints, scores SaaS opportunities, and turns each idea into a build spec for AI coding agents.                    |
| **Wedge**                 | From Reddit complaint to build spec for your AI coding agent.                                                                                    |
| **Primary audience**      | Solo and indie SaaS founders who build fast and need evidence before they commit.                                                                |
| **Secondary audiences**   | B2B SaaS product teams; agencies and market researchers.                                                                                         |
| **Category**              | Reddit-based customer research and SaaS idea validation.                                                                                         |
| **Offer**                 | Free starter tier (1 scan/month). Founder Pass $149 and Studio Master $299, one-time lifetime payment. 14-day money-back guarantee. No discount. |
| **Primary channels**      | 1) SEO and content, 2) founder-led social + communities, 3) email lifecycle. Launch spike: Product Hunt on Feb 4.                                |
| **North-star metric**     | Weekly activated users: signed up, completed one scan, opened one report.                                                                        |
| **2.0 leading indicator** | Build spec actions: Copy Prompt or Download `.md`.                                                                                               |
| **90-day cash budget**    | $0–$200 pre-launch; $0–$300 for one post-launch experiment. Hard cap $500. Founder time is the main cost.                                        |
| **First rule**            | Fix false or unproven claims before driving traffic (section 1). Trust converts better than reach.                                               |

**Core narrative:** Most SaaS ideas fail because nobody wants them. ThreddIQ shows you what real buyers complain about, what they already pay for, and what to build next. New in 2.0: every idea comes with a ready-to-paste build spec for Cursor, Claude, ChatGPT, or any coding agent.

---

## 1. Marketing Truth Gate (P0 before traffic)

The product and content contain claims that are unsupported, broken, or placeholder. Do not amplify them. Fix each item, or remove the claim, before launch and before any paid or community promotion.

**Owner:** Founder for every row. **Deadline:** close or drop every row by **January 10, 2027** (end of the Foundation phase, before beta promotion starts on January 11). Rows F1–F6 must close before any external post or outreach.

| #   | Area                                                               | Current state in the repo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Required action                                                                                                                                                                                                                                                                                |
| --- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | **Unsupported export claims** (resolved)                           | Notion export (report and comparison views, Founder Pass+) and signed scan-completion outbound webhooks (Studio Master) are implemented. FAQ, JSON-LD, pricing comparison, Toolkit, docs, launch notes, and tests now match shipped behavior.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Done. Recheck copy if feature limits change.                                                                                                                                                                                                                                                   |
| F2  | **Unsupported alert claims** (resolved)                            | Landing Toolkit now lists working weekly email digest, scan history/saved reports, and signed scan-completion webhooks (Studio Master). Real-time pain-point alerts, native Slack/team notifications, and custom keyword triggers are labeled **Planned**. The `slack-alerts-hot-pain-points` post now explains the current webhook-to-Slack setup and labels native Slack and real-time alerts as planned.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Done. Recheck copy when planned alerts ship.                                                                                                                                                                                                                                                   |
| F3  | **Unproven scale and stats** (resolved)                            | The "100k+" claims are gone from `/api/og/route.tsx` and `/features/[slug]/page.tsx`. The feature page and blog posts now use live counts from `getLandingStats` (pain points, subreddits, pre-mined niches). Removed the unverified 1,400+ subreddits, 87% signal accuracy, 15K+ pain points, 40h saved, 24K+ signals, and 800+ tools claims. The 10k-complaints post has a source note for its fixed April–June 2026 sample and shows live database counts. Also removed unverified scale counts from the monthly complaint post, churn post, and landing/resource copy, and removed remaining "thousands"/aggregate claims.                                                                                                                                                                                                                                                                                                                                                                                                                                  | Done. Recheck copy if labels, counts, or data sources change.                                                                                                                                                                                                                                  |
| F4  | **Placeholder case studies** (resolved)                            | `/case-studies` no longer lists invented companies or results. It now shows live counts and real, anonymized public Reddit pain points from the database. The page states that no permissioned customer stories exist yet. It stays in the sitemap because it contains real data.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Done. Replace data snapshots with permissioned customer stories when collected.                                                                                                                                                                                                                |
| F5  | **Placeholder testimonials and insights** (resolved)               | Removed the unused `components/landing/Testimonial.tsx` with its three invented quotes. Removed the auth insight cards, invented Reddit posts/usernames/upvotes, `components/auth/insights.ts`, `components/auth/InsightCard.tsx`, and the unused `public/auth-avatar.png`. Auth pages now show only static, truthful product facts.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Done. Collect real customer quotes with permission before adding proof.                                                                                                                                                                                                                        |
| F6  | **Pricing math and scarcity** (resolved)                           | Removed the unsupported "Saves $199+ in your first year" and "Saves $529+ annually vs monthly Pro plan" claims because no monthly plan exists. Pricing, FAQ, JSON-LD, billing, and dashboard copy now describe monthly scan credits instead of yearly refresh or unlimited scans. Removed the unbacked "limited early-bird cohort" scarcity line. Added a transparent price-and-credit math block from shared `lib/ltd-pricing.ts`: Founder Pass $149 once for 30 scan credits/month (up to 60 Basic or 15 Deep scans); Studio Master $299 once for 100 scan credits/month (up to 200 Basic, 50 Deep, 20 Advanced, or 10 Ultra scans); upgrade $150 ($149 + $150 = $299 total).                                                                                                                                                                                                                                                                                                                                                                                 | Done. Keep prices, upgrade math, scan-credit costs, and monthly allowance wording matched to checkout and billing logic.                                                                                                                                                                       |
| F7  | **Free tools are static demos** (resolved)                         | All four `/free-tools/[slug]` pages now call `POST /api/free-tools`, a rate-limited read-only endpoint backed by real stored `pain_point` rows. Inputs, buttons, and example chips are wired; the fixed `demoResult` is gone. Keyword search uses word-boundary matching so short terms like AI or HR do not match inside other words. Results show real counts, row-summed comment counts, averages, sentiment labels, budget quotes, and source links, or an honest empty state with a starter-scan CTA. Copy now matches stored-data behavior and hides usernames. Covered by `tests/free-tools.test.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Done. Keep copy matched to the stored index and add live scans only with auth and credit checks.                                                                                                                                                                                               |
| F8  | **Broken or leaking conversion paths** (resolved)                  | Homepage and `/sample-report` metadata now use dynamic `/api/og` images. Homepage title, description, Open Graph/Twitter tags, and keywords are refreshed around ThreddIQ 2.0 and the 16-section build spec, with duplicate keywords removed. The public CTA path uses `/sample-report` as the public sample report; public site links and CTAs point to `/sample-report` or `/pricing`, and the dashboard demo route stays inside the signed-in app. Report sharing is not promoted: the Share button and dashboard-link modal were removed until a public tokenized share route exists. Signed-out visits to `/dashboard/*` or `/onboarding/*` redirect to `/sign-in?next=...`; sign-in default is `/dashboard/search`, not hardcoded `/dashboard`.                                                                                                                                                                                                                                                                                                           | Done. Reintroduce report sharing only with public, revocable share links.                                                                                                                                                                                                                      |
| F9  | **Brand and contact mismatch** (resolved)                          | One support email, `support@threddiq.com`, is defined in `siteConfig` and used in Privacy, Terms, Docs, Footer, and JSON-LD. One social profile list is defined in `siteConfig` and used in the Footer and JSON-LD `sameAs`: X (`@snackforcode`), LinkedIn (Alex Gutscher), and GitHub (`Pain-Point-Miner`). The last `painpointminer.com` URL references in scanner fallback code and `.env.example` now use `threddiq.com`. X metadata cards also use `@snackforcode`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Done. Change contact details or profiles only in `lib/seo.ts` `siteConfig`.                                                                                                                                                                                                                    |
| F10 | **No public email capture** (resolved)                             | A shared newsletter signup form is live on `/blog` and blog posts, `/niches` and niche detail pages, `/resources` and resource detail pages, and all free-tool pages. It promises one weekly email with top Reddit pain points, new niche ideas, and product updates, includes consent text, support contact, and a Privacy Policy link, and sends opt-ins to `POST /api/newsletter`. The route validates input, rate-limits requests, filters honeypot spam, and adds or updates the contact in Loops with source, `Newsletter` user group, and subscribed status.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Done. Keep the promise and consent text in the shared form. Before promotion, configure and verify a Loops workflow or campaign that sends the weekly digest to the `Newsletter` group with a working unsubscribe link. The repo's `/api/cron/weekly-digest` route only emails app users.      |
| F11 | **Measurement gap** (code complete; production env config pending) | All 13 `launch.md` B10 funnel events are defined in `lib/analytics.ts` and emitted from the landing/pricing CTAs, auth, search, mining worker, report detail, and Stripe checkout/webhook paths. A first-touch UTM/referrer cookie (`threddiq_attribution`, 90 days) is captured in the root layout and stored on the `user` record at signup for email and GitHub OAuth via Better Auth `databaseHooks` (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `signup_referrer`, `signup_landing_path`). Signup funnel events include `source`, UTM, and referrer properties; checkout metadata and `checkout_started`/`checkout_completed` include stored attribution. Onboarding step 3 has an optional "How did you hear about ThreddIQ?" select stored in `user.attribution_source`. The existing error tracker (`lib/error-tracker.ts`, `/api/errors`, `GlobalErrorReporter`, `instrumentation.ts`) writes `error.captured` logs and sends to Sentry via `SENTRY_DSN` and/or `ERROR_WEBHOOK_URL`; `/api/health` supports uptime checks. | Code and migration `0009_signup_attribution.sql` are complete. Remaining launch step: set `SENTRY_DSN` and/or `ERROR_WEBHOOK_URL` in Vercel to enable and verify external error alerts, apply the migration before deploy, and verify funnel events and signup attribution in production logs. |
| F12 | **Invented landing posts** (resolved)                              | `components/landing/Opportunities.tsx` now labels the section and every card as an **Illustrative example** and states that the cards are not real posts, people, or customers. All invented names, handles, timestamps, and engagement counts (upvotes, comments, likes, reposts) are removed. The false "Real buyers asking for solutions right now" and "See live quotes" copy is replaced with honest sample-scenario copy and clearly marked example budget signals.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Keep examples visibly labeled. Do not add invented people, handles, engagement counts, or timestamps. Replace examples with real quoted posts only with permission.                                                                                                                            |

**Exit gate:** every row is closed or explicitly dropped from all copy by January 10, 2027, before beta promotion and launch.

---

## 2. Positioning and Messaging

**Positioning statement:** For solo founders and small SaaS teams who are unsure what to build next, ThreddIQ mines real public complaints from Reddit and returns scored opportunities plus a build spec. Unlike manual research, scrapers, or generic AI chats, every claim links to real threads and ends in a plan you can hand to a coding agent.

**Message hierarchy:**

1. **Primary:** Find what your competitors' customers hate—and build what they'll pay for.
2. **2.0 news:** Every idea now comes with a ready-to-paste build spec for your AI coding agent.
3. **Proof:** Real quotes with thread permalinks; willingness-to-pay and competitor signals; validation scores; side-by-side comparison; Copy Prompt and Download `.md`.
4. **Offer:** Lifetime pricing: Founder Pass $149, Studio Master $299. Free starter tier. 14-day money-back guarantee.
5. **CTA:** Start a free scan / See a sample report / Get the build spec.

**Channel variants:**

| Channel                | Lead message                                                                                                  | Length                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Landing hero           | Find what your competitors' customers hate—and build what they'll pay for. New: build spec for your AI agent. | 1–2 lines                 |
| Product Hunt           | Turn Reddit complaints into validated SaaS ideas—and get a build spec for your AI coding agent.               | Tagline + short paragraph |
| X                      | Raw Reddit pain + a build spec you can paste into Cursor/Claude.                                              | 1 post or 6-post thread   |
| LinkedIn               | Stop guessing your roadmap. Turn public complaints into scored opportunities and a build spec.                | 3–5 short paragraphs      |
| Reddit / Indie Hackers | Share a real teardown and what the data shows. Mention the tool in context, not as the headline.              | Long, value-first post    |
| Email                  | From complaint to build spec in minutes. See what changed in 2.0.                                             | 3 short paragraphs        |

**Voice and tone:** plain, specific, evidence-first. Use real numbers and real quotes. Name the source and the date. Say "sample" when something is an example. Do not promise revenue or outcomes. Avoid "10x", "guaranteed", and vague AI hype.

**Objection → proof:**

| Objection                         | Response                                                                                                          | Proof asset                   |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| "Is this just Reddit scraping?"   | It extracts structured pain points, budget signals, competitor intel, buyer language, and scores them.            | Sample report walkthrough     |
| "Will AI hallucinate?"            | Every idea links to real quotes and thread URLs; build specs use the report's own evidence with injection guards. | Verbatim quotes + links       |
| "Why pay once?"                   | Lifetime deal with recurring monthly scan credits. Refund within 14 days if it does not help.                     | Pricing page, FAQ, guarantee  |
| "I don't need another dashboard." | The output is a ready-to-paste build spec for your coding agent.                                                  | 60–90s demo video             |
| "Is my niche too small?"          | Scan your own keywords and subreddits on the free starter scan; browse pre-mined niches first.                    | Starter tier + 22 niche pages |

---

## 3. Audience and Segmentation

Focus first on one segment: solo and indie founders. Add the others only after activation data exists.

| Segment                         | Priority  | Job to be done                                 | Trigger                                                        | Main pains                                                         | Where they spend time                                                         | Message that works                                                         |
| ------------------------------- | --------- | ---------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Solo and indie SaaS founders    | Primary   | Pick a product worth building and ship it fast | Wants to launch with AI coding tools; tired of failed projects | Too many ideas, no proof; slow customer interviews; noisy scraping | X, Indie Hackers, r/SaaS, r/indiehackers, Product Hunt, AI-coding communities | Validate before you build; get a build spec you can paste into your agent. |
| B2B SaaS product teams          | Secondary | Ground the roadmap in real demand              | Planning cycle, churn review, competitor pressure              | Loudest-customer bias; slow research; scattered feedback           | LinkedIn, product communities, newsletters, review sites                      | Real demand evidence, scored and ranked, with competitor gaps.             |
| Agencies and market researchers | Tertiary  | Deliver fast niche research to clients         | New client pitch or campaign                                   | Expensive panels; weeks of manual work; thin reports               | LinkedIn, agency communities, X, directories                                  | A research dossier per niche in minutes, not weeks.                        |

**Not a fit (do not target):** users who only want lead lists or a cheap scraper, enterprise procurement teams, and anyone seeking guaranteed revenue.

**Customer discovery plan (first 30 days):**

- [ ] Interview 10 users or beta testers (15 minutes each). Ask what they tried before, what they expected, what surprised them, and whether they shared the output.
- [x] Tag every signup with source. First-touch UTM/referrer is stored on the user record at signup; "How did you hear about ThreddIQ?" is an optional field in onboarding step 3.
- [ ] Read every feedback form reply and support email weekly; tag themes in a simple sheet.
- [ ] Turn the first 5 permissioned customer stories into testimonials or mini case studies.
- [ ] Update this segmentation table after 10 conversations. Drop or demote a segment if it does not activate.

---

## 4. Competitive Frame

We compete with workarounds more than with a named competitor. Keep comparisons factual and link to public sources. Never mock a competitor.

| Alternative                         | What it does well                 | Gap we exploit                                                   | Our counter-position                                                 |
| ----------------------------------- | --------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| Do nothing / gut feeling            | Fast, zero cost                   | No evidence, high failure risk                                   | Real complaints and budget signals before you build                  |
| Manual Reddit search + spreadsheets | Cheap, controllable               | Slow, noisy, easy to bias; no scoring or build plan              | Scans, clusters, scores, permalinks, build spec                      |
| Reddit alert and monitoring tools   | Track keywords and new threads    | Not built for validation; no opportunity scoring or product spec | Research output, not another inbox                                   |
| Broad social listening suites       | Wide channel coverage, dashboards | Expensive, brand-focused, not solo-founder friendly              | Deep Reddit evidence + lifetime pricing                              |
| Customer interviews and surveys     | Deep qualitative context          | Slow; small samples; hard to recruit                             | Fast first pass; use interviews to confirm top opportunities         |
| General AI chat tools               | Flexible, cheap                   | No fresh data pipeline, weak citations, generic output           | Evidence-linked reports and data-grounded build specs                |
| AI coding agents                    | Build fast from a prompt          | Garbage in, garbage out                                          | Better input: a validated problem, evidence, and acceptance criteria |

**Battlecard rules:** compare categories, not unverified prices. Show a live sample report. If asked about a named tool, state facts, cite the source, and name the trade-off honestly.

---

## 5. Funnel and Conversion Plan

**Funnel:** Traffic → free starter scan or sample report → signup → first scan completed → report viewed → build spec copied/downloaded → lifetime purchase → repeat scans and referral.

| Stage       | Goal                               | Primary assets                                               | Channels                                                | Key metric                            |
| ----------- | ---------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------- |
| Awareness   | Reach founders with a real problem | Data studies, build spec demos, launch posts, niche pages    | SEO, X, LinkedIn, Product Hunt, Reddit, IH, directories | Visitors, impressions, organic clicks |
| Acquisition | Get a signup or email subscriber   | Landing, niche pages, blog CTAs, free tools, lead magnet     | Organic + email + community posts                       | Signup rate, email opt-in rate        |
| Activation  | Get to first value fast            | Onboarding, starter scan, demo report, build spec modal      | In-app + lifecycle email                                | Activation rate, build spec actions   |
| Revenue     | Convert activated users            | Pricing page, in-app limit prompts, upgrade email, guarantee | In-app + email                                          | Checkout rate, LTD sales              |
| Retention   | Bring users back                   | Weekly digest, saved searches, fresh scan credits            | Email + in-app                                          | Weekly active users, repeat scans     |
| Advocacy    | Create proof and referrals         | Testimonial and case study program, share links              | Email + social                                          | Permissioned stories, referrals       |

**Conversion checklist (IDs point to the truth gate and `launch.md`; do not repeat these tasks elsewhere):**

- [ ] Landing and pricing show the 2.0 and build spec story (`launch.md` B4).
- [ ] Hero search draft survives sign-up and lands on `/dashboard/search` with the keyword filled in. Test it.
- [x] Public CTA path is chosen and tested (F8, `launch.md` B5). Public sample report is `/sample-report`; public CTAs point there or to `/pricing`. Signed-out app deep links keep `next` through `/sign-in`, and sign-in defaults to `/dashboard/search`.
- [x] Report share deep link works, or report sharing is not promoted (F8). Report Share button and modal removed until public, revocable share links exist.
- [x] Email capture form is live and wired to Loops (F10).
- [x] Attribution question appears in onboarding as an optional field (F11). Onboarding step 3 has an optional "How did you hear about ThreddIQ?" select saved to `user.attribution_source`.
- [ ] Upgrade prompt appears at scan, subreddit, and depth limits; test each plan tier.
- [ ] Empty dashboard and first activation email include a 2-minute walkthrough.

**Activation definition:** user signs up, completes one scan, and opens one report. Secondary activation: copies or downloads a build spec.

---

## 6. Channel Plans

Run three primary channels until day 30: SEO/content, founder-led social + communities, and email. Add paid only after organic conversion data exists.

**Ownership and fallback:** the Founder owns every workstream and approves every claim. A contractor or VA (if budget allows) may edit, schedule, clip, and format only. Name a backup responder before Feb 1. If time runs short, cut in this order: experiment/paid tests → LinkedIn → Reddit → X threads. Never cut the truth gate, email, SEO, or launch assets.

### 6.1 SEO and Content (primary compounding channel)

Current assets: landing, pricing, 21 blog posts, 22 pre-mined niche pages, 7 resource pages, 4 free tools, 5 feature pages, docs, sitemap, robots, and a dynamic OG route (`/api/og`).

**Technical SEO fixes:**

- [x] Homepage and `/sample-report` use dynamic `/api/og` images, refreshed 2.0/build-spec metadata, and deduplicated homepage keywords (F8). Verify previews on X, LinkedIn, Slack, and iMessage. Keep auth, dashboard, and API routes blocked in `robots.ts`.
- [ ] Fix remaining JSON-LD claims and sitemap cleanup (F3, F4, F9).
- [ ] Register the site in Google Search Console and Bing Webmaster Tools; submit the sitemap; fix coverage errors.
- [ ] Internal links: every blog post links to one free tool, one niche page, and one CTA (free scan or pricing).
- [ ] Restyle public pages (blog, docs, features, niches, resources, free tools, case studies, legal) so visitors see one consistent brand (`launch.md` B3).
- [ ] Check Core Web Vitals and Lighthouse thresholds (`launch.md` B14) before pushing organic traffic.

**Keyword themes to validate in Search Console or a keyword tool** (no invented volumes):

| Cluster                        | Intent                | Target page type               | Example query themes                                                             |
| ------------------------------ | --------------------- | ------------------------------ | -------------------------------------------------------------------------------- |
| SaaS idea validation on Reddit | High                  | Guide + product CTA            | validate saas idea reddit, reddit saas ideas, find saas ideas on reddit          |
| Pain point research            | High                  | Guide + free tool              | reddit pain points, customer pain point analysis, reddit market research         |
| Competitor churn mining        | Medium                | Guide + feature page           | competitor complaints reddit, churn signals reddit                               |
| Build spec + AI coding         | New / low competition | Launch post + demo             | build spec for cursor, spec for claude code, ai coding agent product spec        |
| Subreddit and niche discovery  | Medium                | Niche library + resource pages | best subreddits for saas, [industry] subreddits, reddit niche research           |
| Alternatives and comparisons   | High                  | Resource / comparison pages    | reddit research tools, manual research vs reddit mining, reddit monitoring tools |

**Content refresh plan:** restyle all 21 posts, remove unverified stats, update CTAs to 2.0, add author/source notes, and link related posts. Refresh the 6 strongest posts first: `how-to-validate-saas-idea-reddit`, `analyzed-10000-reddit-complaints`, `reddit-vs-interviews-vs-surveys`, `desperation-score-explained`, `best-subreddits-b2b-saas-ideas-2026`, and `track-competitor-complaints-reddit`.

**Niche library:** keep the 22 pre-mined niche pages as SEO entry points. Add a clear "scan your own niche" CTA on each. Only add new niche pages when they use real mined data and pass a quality check (no thin or duplicate pages).

**Backlinks and mentions:** original data studies, functional free tools, directory listings, podcast guesting, and expert quotes. No paid links, link swaps, or spam.

### 6.2 Founder-Led Social and Communities

| Channel       | Weekly rhythm                                  | Content pillars                                                                                               | Success signal                                        |
| ------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| X / Twitter   | 3 posts/week; 10-min reply sessions on 4 days  | Build-in-public numbers, 15–30s demo clips, quote + build spec snippets, teardown threads                     | Profile clicks, link clicks, signups with UTM         |
| LinkedIn      | 1 post/week; 5 personal notes on 2 days/week   | Product/roadmap pain for PMs, data carousels, build spec walkthroughs, customer lessons                       | Comments from PM/agency roles, profile views, signups |
| Reddit        | 3 helpful comments/week, 1 value post/month    | Share data studies, free teardowns, answer validation questions honestly; mention ThreddIQ only when relevant | Upvotes, comments, referral visits, no removals       |
| Indie Hackers | 1 update/week, reply to 2 threads              | Revenue and activation numbers, lessons, build spec use cases                                                 | Replies, profile visits, signups                      |
| Hacker News   | One Show HN when a real technical story exists | How extraction/scoring works; how the build spec avoids hallucination                                         | Front-page test only if strong; skip otherwise        |

**Community rules:** read each community's self-promotion rules first. Lead with value. Never drop bare links, never ask for upvotes, never send unsolicited DMs to Reddit users quoted in reports. One removed post is a warning; two means stop posting in that community.

**Founder outreach (launch):** list 30 founders who match the primary segment. Send personal notes with a free scan or a specific report relevant to their niche. Ask for feedback, not a share.

### 6.3 Email and Lifecycle (Loops)

Current state: welcome email, weekly digest, scan-failed and low-credit events exist. Public newsletter capture is live (F10): one form, one promise, and consent text on blog, niches, resources, and free tools, wired to Loops contact sync.

- [x] Ship public email capture (F10): one form, one promise, consent text, and support contact on blog, niches, resources, and free tools. Opt-in sync to Loops contact sync with source, `Newsletter` user group, and subscribed status is covered by mocked tests and a live signup returned 200; the probe contact was deleted.
- [ ] Configure and verify a Loops workflow or campaign that sends the weekly digest to contacts with the `Newsletter` user group and includes a working unsubscribe link. The repo's `/api/cron/weekly-digest` route only sends to app users.
- [ ] Lead magnet: "The Monthly Reddit Pain Report" or a curated top-10 pre-mined niche brief. Keep it useful without a purchase.
- [ ] Verify deliverability: SPF, DKIM, DMARC, sender address, plain-text version, unsubscribe link.

**Lifecycle flows:**

| Flow               | Trigger            | Goal                                 | Draft subject                                  |
| ------------------ | ------------------ | ------------------------------------ | ---------------------------------------------- |
| Welcome            | Signup             | Set expectation and drive first scan | "Your first Reddit scan in 3 minutes"          |
| Activation nudge 1 | 24h, no scan       | Remove friction                      | "Pick a subreddit, get your first pain points" |
| Activation nudge 2 | Day 3, no scan     | Show value with a sample             | "Here is what one scan found in r/SaaS"        |
| First value        | Scan completed     | Teach build spec + scoring           | "Turn this report into a build spec"           |
| Offer + guarantee  | Day 7 or limit hit | Explain lifetime value               | "One payment, 30 scan credits monthly"         |
| Weekly digest      | Weekly cron        | Bring users back                     | "This week's fastest-rising complaints"        |
| Low credits        | Credits near limit | Prompt upgrade or top-up             | "You're almost out of scan credits"            |
| Win-back           | 30 days inactive   | Re-activate                          | "A new niche report is waiting"                |
| Buyer onboarding   | LTD purchase       | Increase usage and reduce refunds    | "Your Studio Master access is live"            |

**Targets:** delivery 99%+, welcome open rate 40%+, click rate 5%+. Track activation lift by flow, not opens alone. Never buy email lists.

### 6.4 Product-Led, Social Proof, and Referrals

- **Social proof program:** collect 5 real, permissioned customer stories in 90 days. Template: who they are, what they tried, what they scanned, what they built, what changed. No invented names or numbers.
- **Report sharing:** fix public preview and deep links before promoting the share modal. After the fix, add a "Share this opportunity" prompt after a user views a high-scoring idea, and a public sample report as a landing asset.
- **Referrals:** test only after activation is stable. Simple option: bonus scan credits for a referred paying customer, tracked manually or by code. Do not add a complex affiliate system in the first 90 days.
- **Free tools:** functional and wired to real stored data via `/api/free-tools` (F7 resolved). Keep them in the nav/CTA flow and improve queries or presentation with user feedback.

### 6.5 Launch Moments, Directories, and Partnerships

- **Product Hunt (Feb 4):** execute the full plan in `launch.md`. Verify Product Hunt's policy for a second launch of an existing product; if not eligible for a new listing, treat Feb 4 as a 2.0 announcement and focus on X, communities, and email.
- **Directories:** ensure listings on Product Hunt, Startup Directory, Findly, Open Launch, Startup FA.ST, RankInPublic, BetaList, Uneed, and Microlaunch are complete and use the 2.0 copy. Confirm terms and fees.
- **Experiment tests (months 2–3):** pitch 3 niche newsletters or podcasts with a data story, not a generic ad. Use the single $300 experiment line in section 11 for one test at a time, with UTM links and a dedicated landing link.
- **LTD communities:** list where Lifetime Deal terms fit. Do not use fake countdowns, seat caps, or cohort claims.

### 6.6 Paid Acquisition Policy

No paid spend until: UTM/source capture works, activation is measured, and organic signup conversion is stable for 4 weeks. When ready, run one experiment at a time from the shared $300 line in section 11: a newsletter sponsorship, a podcast ad, or search retargeting. Stop the test if cost per activated signup exceeds $25 or exceeds 30% of the Founder Pass price. Paid ads are not a 2.0 launch requirement.

---

## 7. Content Strategy and Calendar

### 7.1 Content Pillars

| Pillar                                       | Purpose                                         | Formats                                                | Existing assets to reuse                                                                                                                            |
| -------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Validate before you build                    | Capture high-intent search and teach the method | Deep guides, checklists, examples                      | `how-to-validate-saas-idea-reddit`, `reddit-vs-interviews-vs-surveys`, `why-validated-ideas-fail`, `solving-customer-pain-points-saas-blueprint`    |
| From complaint to build spec (new 2.0 wedge) | Show the unique workflow                        | Demo clips, walkthroughs, prompt samples, before/after | `lib/agent-prompt.ts` output, demo report, new launch posts                                                                                         |
| Original Reddit data studies                 | Earn links, shares, and trust                   | Data report, charts, LinkedIn carousel, X thread       | `analyzed-10000-reddit-complaints`, `most-repeated-saas-complaint-this-month`, `desperation-score-explained`, `ai-wrapper-fatigue-reddit-sentiment` |
| Subreddit and niche playbooks                | Capture search demand; feed niche pages         | Industry guides, subreddit lists, niche reports        | 22 niche pages, `best-subreddits-*` posts, resource pages                                                                                           |
| Competitor churn and buyer language          | Show practical value for PMs and marketers      | Teardown posts, quote collections, worksheets          | `churn-patterns-in-developer-tools`, `track-competitor-complaints-reddit`, `phrases-before-id-pay-for-this`, `where-marketers-complain-online`      |

**Sustainable cadence (solo founder, inside the 8–10 h/week budget in section 11):** 1 substantial blog post per week (new or refreshed; a monthly data study replaces that week's post), 1 demo clip per week (repurposed from the same work), 3 X posts, 1 LinkedIn post, 1 Indie Hackers update, 3 helpful community comments, and 1 campaign or digest email per week plus automated lifecycle flows.

**Repurposing chain:** one data study → blog post → X thread → LinkedIn carousel → 2 short clips → email → Reddit discussion post (text only, no link dump).

### 7.2 Pre-Launch and 90-Day Content Calendar

| Dates        | Focus             | Blog / content                                                                          | Social and community                                                           | Email                                                 |
| ------------ | ----------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Dec 23–Jan 3 | Foundation        | Fix F1–F12 in copy; start restyle; refresh top 6 posts' claims and CTAs                 | X: before/after redesign teasers                                               | —                                                     |
| Jan 4–10     | Close truth gate  | Close all F rows; ship F10 capture and F11 events; restyle top pages                    | X: build spec teaser clip #1; LinkedIn: roadmap guessing post                  | —                                                     |
| Jan 11–17    | Beta + proof      | Verify capture and events; beta feedback; story drafts                                  | Share beta snippets (with permission); IH: beta invitation                     | Tease list live via F10 capture                       |
| Jan 18–24    | Pre-launch build  | Finish restyle (B3) + 2.0 merchandising (B4); refresh "How to validate..." post         | X: build spec demo clip; LinkedIn: data insight                                | —                                                     |
| Jan 25–31    | Launch prep       | Finalize launch post + demo video; schedule emails                                      | X: behind-the-scenes redesign thread; 30 founder outreach                      | Launch email scheduled (Feb 4)                        |
| Feb 1–3      | Launch eve        | Preview post live; Q&A prep                                                             | X: countdown + feature highlight                                               | Teaser email Feb 1                                    |
| Feb 4–10     | Launch week       | Launch post "Introducing ThreddIQ 2.0" (Feb 4); launch assets                           | PH launch; X thread; LinkedIn; IH; Reddit value post; daily replies            | Launch email Feb 4; follow-up to non-openers          |
| Feb 11–17    | Sustain launch    | "From Reddit complaint to build spec" walkthrough (Feb 11)                              | X: best quotes and demos; reply to all comments; LinkedIn: build spec use case | Onboarding help email; low-credit/upgrade flow live   |
| Feb 18–24    | Data study #1     | Original data report (reuse real mined data; cite method)                               | X thread + LinkedIn carousel; Reddit data discussion                           | Data study email to list                              |
| Feb 25–Mar 3 | Build spec focus  | Build spec walkthrough video + guide                                                    | 15–30s clips; IH update with launch numbers                                    | First-value + offer emails tuned from data            |
| Mar 4–10     | Proof             | Publish first real customer story (with permission)                                     | LinkedIn story post; X snippet                                                 | Story email; 30-day NPS + feedback to activated users |
| Mar 11–17    | Comparison + SEO  | Comparison page: manual research vs ThreddIQ; restyle batch 2                           | X comparison thread; community answers                                         | Newsletter test #1 send                               |
| Mar 18–24    | Experiment review | Data study #2 or refresh of 10k-complaints post                                         | Share findings; pitch 3 podcasts/newsletters                                   | Weekly digest highlight                               |
| Mar 25–31    | Monthly retro     | Update top posts from Search Console data                                               | IH monthly recap; community thank-you post                                     | Month-2 customer update                               |
| Apr 1–May 5  | Compound          | 1 post/week from winning pillar; 1 data study; 2 real case studies; SEO refresh batch 3 | Double down on top channel; cut bottom channel; run experiment list            | Ongoing flows + day-60/90 surveys                     |

**Content quality checklist:** does it answer one question? Does every number have a source or label as an example? Does it show a real example or screenshot? Does it have one CTA? Is it written in plain English? Would a founder share it without being asked?

---

## 8. Launch Campaign Integration (Feb 4)

`launch.md` owns the full launch runbook. Marketing's role is to make the 2.0 story loud and clear across owned and earned channels without repeating the same post everywhere.

**Campaign arc:**

1. **Tease (now–Feb 3):** redesign before/after, build spec demo clips, beta invites, waitlist/email opt-in, 30 direct founder invitations. Do not reveal everything; show proof.
2. **Launch (Feb 4–10):** Product Hunt, X thread, LinkedIn post, launch email, Indie Hackers post, Reddit value post, directory updates, blog launch post. Reply more than you post. Never ask for upvotes.
3. **Sustain (Feb 11–Mar 6):** walkthrough post, data study, real customer stories, onboarding emails, win-back and upgrade flows, launch retro post with real numbers.
4. **Compound (Mar–May):** SEO refresh, original data studies, real case studies, and one experiment test (newsletter, podcast, or paid) in months 2–3 only if the section 6.6 criteria pass.

**Launch marketing assets needed (verify in `launch.md` B13):** 60–90s demo video, 5 Product Hunt images (hero, report, build spec modal, compare, pricing), OG images, launch email, founder first comment, X thread, LinkedIn post, Reddit/IH drafts, launch blog post, testimonials from beta users (with permission).

**Launch-week targets (from `launch.md`):** 1,000+ visitors, 150 signups, 38+ first scans, 10–20 lifetime sales, 40+ build spec actions, top 5 Product of the Day.

**Pre-launch marketing go/no-go (Feb 2):** truth gate closed; landing/pricing mentions 2.0 and build spec; CTA path works for signed-out visitors; email works and delivers; analytics + UTMs firing; assets approved; support macro list ready; 30 personal launch invites sent (section 6.2).

---

## 9. Pricing and Offer Marketing

| Plan                | Price     | Key limits                                                                                                                                                                               | Marketing role                                              |
| ------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Starter (free)      | $0        | 1 scan/month, 3 subreddits, basic depth                                                                                                                                                  | Low-risk entry; prove value; email capture and upgrade path |
| Founder Pass (LTD)  | $149 once | 30 scan credits/month (up to 60 Basic or 15 Deep scans), up to 10 subreddits, basic + deep, save reports, 20% top-up discount, upgrade for $150 difference                               | Core offer for solo founders                                |
| Studio Master (LTD) | $299 once | 100 scan credits/month (up to 200 Basic, 50 Deep, 20 Advanced, or 10 Ultra scans), unlimited subreddits, all depths, trend engine, custom patterns, 40% top-up discount, priority voting | Best value for agencies, researchers, power users           |

**Framing that works:**

- **One payment, recurring monthly credits.** No subscription invoices. Say "monthly credits renew automatically", not "refresh every year".
- **14-day money-back guarantee** next to every checkout CTA and in launch/follow-up emails.
- **Free starter tier** removes risk: try a real scan before buying.
- **Upgrade math:** existing Founder buyers pay the $150 difference to reach Studio. Tell them once by email; do not pressure.
- **Value proof, not discounts:** screenshots of reports and build specs beat percentage-off banners.

**Rules:**

- No discount on lifetime pricing. No fake countdowns, no fake seat counts. If "limited cohort" is used, publish the cap and track it, or remove the phrase.
- Never add a savings comparison or monthly plan price. Keep the one-time prices and upgrade math matched to checkout (F6).
- Refunds: approve within 14 days without friction. Ask one question: what was missing? Log answers and fix the top cause.
- Price tests are out of scope until at least 30 days of conversion data exist.

---

## 10. Analytics, Attribution, and Reporting

**Measurement stack:** Vercel Analytics (traffic), Search Console + Bing (organic), Stripe (revenue, refunds), Loops (email), Postgres (signups, scans, reports, build spec usage if logged). Track with one manual weekly scorecard first; add a dashboard only when volume needs it.

**Funnel events implemented (`launch.md` B10; defined in `lib/analytics.ts`):**

| Event                                                                               | Where                                     | Why                         |
| ----------------------------------------------------------------------------------- | ----------------------------------------- | --------------------------- |
| `landing_view`, `pricing_view`                                                      | Public pages                              | Top of funnel               |
| `cta_clicked` (with `cta` or `location`: hero, pricing, nav, blog)                  | Landing, blog, niche pages, sample report | Which CTA and page converts |
| `signup_started`, `signup_completed` (method, source, UTM, referrer)                | Auth + onboarding                         | Acquisition quality         |
| `scan_started`, `scan_completed` (depth, time window)                               | Search / analysis                         | Activation and drop-off     |
| `report_opened`                                                                     | Report detail                             | Core value reached          |
| `spec_copied`, `spec_downloaded`                                                    | Agent modal                               | 2.0 leading indicator       |
| `upgrade_clicked`                                                                   | In-app limit prompts, emails              | Expansion path              |
| `checkout_started`, `checkout_completed` (kind, tier, credits, amount, attribution) | Pricing, billing                          | Revenue funnel              |

Newsletter subscriptions and email clicks are tracked in Loops; report sharing is not promoted and has no share event.

**Attribution:** first-touch UTM/referrer is captured in a 90-day first-party cookie (`threddiq_attribution`) and stored on the `user` record at signup for email and GitHub OAuth (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `signup_referrer`, `signup_landing_path`). Onboarding step 3 asks "How did you hear about ThreddIQ?" as an optional select stored in `user.attribution_source`. Checkout metadata and `checkout_started`/`checkout_completed` include stored attribution. With small numbers, read weekly cohort trends and self-reported answers, not last-click alone.

**UTM standard:** `utm_source` (producthunt, x, linkedin, reddit, indiehackers, newsletter-name, email), `utm_medium` (launch, social, community, email, sponsorship), `utm_campaign` (2.0-launch, build-spec-week, data-study-1), `utm_content` (post or variant). Example: `https://threddiq.com/?utm_source=producthunt&utm_medium=launch&utm_campaign=2_0-launch`. Shorten links only if the UTM parameters survive.

### KPI Targets (cumulative since Feb 4; confirm after baseline)

| Metric                                       | Launch week (Feb 4–10) | Day 30 (Mar 6) | Day 60 (Apr 5) | Day 90 (May 5) |
| -------------------------------------------- | ---------------------- | -------------- | -------------- | -------------- |
| Visitors                                     | 1,000+                 | 3,000          | 5,000          | 7,000          |
| Signups                                      | 150                    | 300            | 450            | 600            |
| Activated users (first scan + report opened) | 38+                    | 105            | 160            | 220            |
| New lifetime customers                       | 10–20                  | 30+            | 45+            | 60+            |
| Email subscribers                            | —                      | 200            | 350            | 500            |
| Real testimonials or stories published       | —                      | 3              | 5              | 5              |
| Organic clicks (Search Console, 28-day)      | baseline               | +10%           | +25%           | +40%           |
| Scan failure rate                            | under 5%               | under 5%       | under 5%       | under 5%       |

**Per-channel targets and cut rules (direct signup share by day 30, tracked by UTM and self-reported attribution):**

| Channel                     | Day-30 target                      | Continue if                                                 | Cut or change if                                            |
| --------------------------- | ---------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| SEO / content               | 15% of signups                     | Organic clicks up 10%+ and 20+ signups by day 30            | No organic signups by day 45, or clicks flat for two months |
| X / Twitter                 | 20% of signups                     | 20+ signups in month 1 and rising link clicks               | Under 10 signups in month 1                                 |
| LinkedIn                    | 10% of signups                     | 10+ signups in month 1 and comments from PM or agency roles | Under 5 signups in month 1                                  |
| Reddit / Indie Hackers / HN | 15% of signups                     | Posts stay up and 15+ signups in month 1                    | Removed posts or under 8 signups in month 1                 |
| Product Hunt                | 20% of launch-week signups         | At least 30 signups in launch week                          | One-off spike; do not depend on it after launch             |
| Email / lifecycle           | Assist: 20% of activations touched | Click rate 5%+ and measurable activation lift               | Open rate under 25% or no activation lift after 2 sends     |

Targets are goals, not guarantees. Email assist overlaps with source channels. Re-baseline after the first 30 days using real conversion rates. If a channel misses its cut rule for two months in a row, cut it or change the approach.

**Weekly scorecard (every Monday, 30 minutes):** fill a simple sheet: week, visitors by source, signups, activation rate, build spec actions, LTD sales, refunds, email list size, open/click rate, organic clicks, top post, top customer question, one decision for next week. Review experiments monthly.

---

## 11. Budget and Time

| Line item                                                    | Pre-launch (now–Feb 4) | Post-launch (Feb 4–May 5) | Notes                                                                      |
| ------------------------------------------------------------ | ---------------------- | ------------------------- | -------------------------------------------------------------------------- |
| Product tools (Vercel, Neon, OpenRouter, Loops, Stripe fees) | existing               | existing + usage          | Not counted in the marketing cap; monitor AI cost                          |
| Demo video / design help                                     | $0–$100                | $0                        | Self-recorded is fine; pay only for launch asset editing if needed         |
| Directory or listing fees                                    | $0–$100                | $0                        | Skip paid-only directories with no traffic proof                           |
| Experiment budget (one newsletter, podcast, or paid test)    | $0                     | $0–$300                   | Months 2–3 only; one test at a time; criteria in 6.6; UTM + dedicated link |
| **Total marketing cash**                                     | **$0–$200**            | **$0–$300**               | **Hard cap $500 across the 90-day plan**                                   |

**Time budget:** founder 15 hours/week pre-launch for marketing inside the launch plan, then 8–10 hours/week steady state: 3h writing, 1.5h social, 1.5h community, 1h outreach/experiments, 1h email, 1h SEO/analytics, 0.5h scorecard/review. Automated lifecycle flows run after setup. Founder approves all claims; a contractor or VA (if budget allows) may clip, schedule, and format. Cut channels before cutting sleep.

---

## 12. Experiments Backlog

Run one or two at a time. Record the decision in the weekly scorecard.

| #   | Hypothesis                                                   | Test                                                                      | Metric                                     | Time / cost | Decision rule                                         |
| --- | ------------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------ | ----------- | ----------------------------------------------------- |
| E1  | A 15–30s build spec clip outperforms static screenshots on X | Post 3 clips vs 3 static posts over 2 weeks                               | Link clicks, profile clicks, signups (UTM) | 2h / $0     | Keep clips if clicks beat static by 25%+              |
| E2  | Showing a public sample report lifts signup conversion       | Add public sample link to nav and blog CTAs; compare 2 weeks before/after | Landing → signup rate                      | 3h dev / $0 | Keep if signup rate lifts 10%+ without more bounce    |
| E3  | A free niche brief grows the email list                      | Add email capture + lead magnet to top 3 pages                            | Visitor → subscriber rate                  | 3h / $0     | Keep if 2%+ of visitors subscribe and emails activate |
| E4  | Original data studies earn links and shares                  | Publish 1 data study; pitch 5 newsletters; share on Reddit/IH             | Referral visits, backlinks, email replies  | 8h / $0     | Repeat monthly if 50+ visits or 2+ mentions in week 1 |
| E5  | Founders will upgrade from Founder to Studio                 | Email existing Founder buyers the $150 upgrade; add limit prompt          | Upgrade clicks and purchases               | 2h / $0     | Automate if 5%+ of contacted buyers upgrade           |
| E6  | A niche newsletter sends activated signups                   | Sponsor one relevant newsletter with UTM link                             | Cost per activated signup                  | $100–$300   | Continue only if under $25 per activated signup       |
| E7  | "How did you hear about us?" improves sourcing decisions     | Add optional onboarding question; review after 30 responses               | Share of "organic/word of mouth" vs paid   | 1h dev / $0 | Keep permanently; adjust channel mix from answers     |
| E8  | Real case studies convert better than feature copy           | Publish 2 permissioned stories and link from pricing                      | Pricing → checkout rate                    | 4h / $0     | Add a third story if checkout rate lifts              |

---

## 13. Risks, Ethics, and Compliance

| Risk                                               | Impact                                   | Mitigation                                                                                    |
| -------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------- |
| Publishing unsupported or invented claims (F1–F12) | High: trust, refunds, platform penalties | Truth gate before traffic; legal/claims review of all public pages; label examples            |
| Reddit community backlash or post removal          | High: channel loss, reputation           | Value-first posts, follow subreddit rules, no unsolicited DMs, no fake accounts               |
| Email deliverability or consent issues             | Medium: list damage, legal               | Double opt-in where required, clear consent, unsubscribe, SPF/DKIM/DMARC, no bought lists     |
| Founder burnout                                    | High: launch quality drops               | Sustainable cadence, cut channels, scripted replies, pre-written assets, day off after launch |
| Over-reliance on Product Hunt or X                 | Medium: traffic cliff                    | Pair launch spike with compounding SEO and email from day one                                 |
| Refund spike                                       | Medium: cash and confidence              | Frictionless 14-day refunds, exit question, fix top onboarding/copy issue                     |
| Comparing to competitors unfairly                  | Low–Medium: credibility, legal           | Category comparisons, cited facts only, no unverified pricing claims                          |
| Low-quality programmatic pages                     | Medium: SEO drag                         | Keep 22 curated niche pages; add new pages only with real data; prune weak pages              |
| Email/privacy compliance (GDPR/CAN-SPAM)           | Medium                                   | Privacy policy covers data use; marketing consent separate; honor deletion requests           |

The marketing rule is simple: **if we cannot show it, pay for it, or source it, we do not claim it.** Label sample insights and placeholder content clearly. Testimonials need permission and a real person behind them.

---

## 14. 90-Day Roadmap and Milestones

| Phase            | Dates         | Marketing deliverables                                                                                                                     | Exit criteria                                                                                     |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Foundation       | Dec 23–Jan 10 | Close F1–F12; start public restyle; refresh top 6 posts' claims and CTAs; settle CTA path, capture, and event plan                         | Truth gate closed; copy and capture plan approved                                                 |
| Beta build       | Jan 11–24     | Finish restyle (B3); verify capture (F10) and events (F11); ship 2.0 merchandising (B4); beta feedback; draft launch content               | Capture, events, and 2.0 landing verified; beta notes triaged                                     |
| Launch readiness | Jan 25–Feb 3  | Demo video, gallery, launch posts, email schedule, 30 founder invites, directory updates, support macros                                   | `launch.md` go/no-go passed                                                                       |
| Launch           | Feb 4–10      | Execute launch campaign; daily replies; publish launch post; launch email; community posts                                                 | Launch-week targets reviewed daily                                                                |
| Month 1          | Feb 11–Mar 6  | Walkthrough post; data study #1; lifecycle flows live; 3 real testimonials/stories; directory launches; launch retro post; day-30 survey   | 3,000 visitors, 300 signups, 105 activated, 30+ new LTD, 200 subscribers                          |
| Month 2          | Mar 7–Apr 5   | 4 posts; 2 real case studies; SEO refresh batch 2; comparison page; one experiment test; E1–E5 reviewed                                    | 5,000 visitors, 450 signups, 160 activated, 45+ new LTD, 350 subscribers                          |
| Month 3          | Apr 6–May 5   | 4 posts; data study #2; double down on best channel; experiment result and next-step decision; next-release marketing brief; day-90 review | 7,000 visitors, 600 signups, 220 activated, 60+ new LTD, 500 subscribers; clear next-quarter plan |
| Ongoing rhythm   | After May 5   | 1 post/week, 1 data study/month, social cadence, weekly scorecard, monthly retro, quarterly plan                                           | Review at day 90 and reset targets                                                                |

**Weekly operating rhythm:** Monday scorecard (30 min) → pick one experiment → write and schedule content → 10–15 min reply sessions on 4 days → Friday quick review of bugs, questions, and wins.

---

## 15. Open Questions and Assumptions

- **Baseline is unknown.** Fill traffic, signups, activation, email list size, and LTD sales by Jan 3. Adjust targets after baseline.
- **Owner:** Founder owns all marketing. Name a backup or contractor for scheduling/editing before Feb 1.
- **Social handles and support email (resolved):** `support@threddiq.com` and the profile list in `lib/seo.ts` `siteConfig` (X `@snackforcode`, LinkedIn Alex Gutscher, GitHub `Pain-Point-Miner`) are used in JSON-LD, Privacy, Terms, Docs, and Footer (F9).
- **Product claims:** decide by Jan 10 whether to build or remove free-tool interactivity. Notion export, webhooks, alerts, scale stats, and placeholder case studies are now covered by F1–F4.
- **Public sample report / sharing:** decide whether to invest in a public sample or fix deep links; until then, point all CTAs to `/` or `/pricing`.
- **Product Hunt:** confirm whether a second launch is allowed for the existing listing; if not, plan Feb 4 as a multi-channel 2.0 announcement.
- **Budget:** approve up to $500 total across the 90-day plan: $0–$200 pre-launch (asset editing, directories) and $0–$300 post-launch for one experiment test at a time.
- **Time:** confirm 8–10 hours/week steady-state marketing time is realistic; if not, keep SEO, email, and the scorecard, and drop LinkedIn or Reddit first.
- **Email list:** confirm current Loops list size, deliverability, and digest workflow. Public opt-in uses single opt-in with explicit consent text and adds contacts to the Loops `Newsletter` user group; the weekly digest promise requires a Loops workflow or campaign for that group, and double opt-in needs a separate decision.

---

## 16. Quick Links

- Launch operations: `launch.md`
- Content assets: `app/blog/*` · `app/niches/*` · `app/resources/*` · `app/free-tools/*` · `app/features/*` · `lib/premined-niches.ts`
- Conversion surfaces: `components/landing/*` · `app/pricing/page.tsx` · `app/page.tsx` · `app/(auth)/*`
- Measurement: Vercel Analytics · Stripe · Loops (`lib/loops/*`) · Search Console · `/api/health`
- Truth-gate files: `components/landing/FAQ.tsx` · `components/landing/Toolkit.tsx` · `components/landing/Opportunities.tsx` · `app/page.tsx` · `app/case-studies/page.tsx` · `lib/seo.ts` · `next.config.ts`

---

_Review weekly during launch month and monthly after. Replace targets with real baselines after 30 days._
