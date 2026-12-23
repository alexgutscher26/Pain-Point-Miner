# Uptime, Log Alerts, and Error Tracking

This runbook covers the three observability layers for ThreddIQ:

1. **Health endpoint** — `GET` and `HEAD /api/health`.
2. **External uptime monitor** — polls `/api/health` from outside Vercel.
3. **Error tracking and alerts** — structured pino logs plus optional Sentry and webhook delivery.

## 1. Health endpoint

`/api/health` runs a real database query (`SELECT 1`) on every request.

- Returns HTTP `200` with `{ "status": "healthy", ... }` when the database responds.
- Returns HTTP `503` with `{ "status": "unhealthy", ... }` when the database check fails.
- Sends `Cache-Control: no-cache, no-store, must-revalidate`.
- `HEAD /api/health` runs the same check without a response body. Use `HEAD` or `GET` in monitors.

Response fields used by monitors:

- `status`: `"healthy"` or `"unhealthy"`.
- `checks.database.status`: `"healthy"` or `"unhealthy"`.
- `checks.database.latencyMs`: database ping time.
- `checks.system.uptimeSeconds`: server process uptime.

## 2. External uptime check

### GitHub Actions schedule (already configured)

`.github/workflows/uptime-check.yml` runs every 10 minutes and on demand (`workflow_dispatch`). It runs:

```bash
node scripts/check-uptime.mjs
```

Set a repository variable named `UPTIME_CHECK_URL` in GitHub → Settings → Secrets and variables → Actions → Variables. Example:

```text
https://threddiq.com/api/health
```

If the variable is not set, the workflow falls back to `https://threddiq.com/api/health`. A failed run exits non-zero and notifies repository watchers. GitHub scheduled workflows can be delayed during high load, so also configure a dedicated monitor below.

### Dedicated monitor (recommended for launch day)

Create a monitor in your uptime provider (Better Stack, UptimeRobot, Pingdom, or Vercel Monitoring) with:

- **URL:** `https://<production-domain>/api/health`
- **Method:** `GET` (or `HEAD`)
- **Interval:** 1–5 minutes during launch week, 5–10 minutes after.
- **Expected status:** `200`.
- **Keyword check (optional):** response body contains `"status":"healthy"`.
- **Timeout:** 10 seconds.
- **Alert contacts:** founder email and phone/Slack webhook.
- **On-call escalation:** if down more than 5 minutes, follow the incident steps in `launch.md` section 9.4 and check Vercel deploy status plus database status.

### Local check

```bash
# Against a local dev/prod server
node scripts/check-uptime.mjs

# Against production
node scripts/check-uptime.mjs --url https://threddiq.com/api/health
```

The script exits `1` with a clear reason on timeout, non-200 status, invalid JSON, or an unhealthy database.

## 3. Error tracking

`lib/error-tracker.ts` reports server errors and client error reports to pino structured logs (`event: "error.captured"`). Two optional external sinks send the same errors over HTTP with a 3-second timeout and never throw:

- **Sentry:** set `SENTRY_DSN`. Events are posted directly to the Sentry envelope endpoint, so no SDK is required.
- **Slack/Discord-compatible webhook:** set `ERROR_WEBHOOK_URL`. The payload includes both `text` (Slack) and `content` (Discord).

Client errors are captured by `components/observability/GlobalErrorReporter` (mounted once in the root layout), `app/error.tsx`, `app/global-error.tsx`, and `components/ui/section-error-boundary.tsx`. They are deduplicated and sent to `POST /api/errors`, which validates payloads, rate-limits by IP, and forwards to `captureException`. Next.js server request errors are captured by `instrumentation.ts` (`onRequestError`).

Set these env vars in Vercel (Production and Preview) and in `.env.local` for local testing:

```text
SENTRY_DSN=
ERROR_WEBHOOK_URL=
```

Verify:

1. Open the app with the browser devtools console.
2. Run `throw new Error("test error tracker")` in the console.
3. Confirm `POST /api/errors` returns `204`.
4. Confirm the error appears in Vercel logs as `error.captured` and in Sentry/webhook when configured.

## 4. Vercel log alerts

Enable alerts in Vercel → Project → Observability / Logs:

- **Error level:** alert on `error` logs, especially `event:"funnel_event"` failures or `error.captured` spikes.
- **Function errors:** alert on 5xx count > threshold for 5 minutes.
- **Function duration:** alert on p95 above 10 seconds for `/api/search` and webhooks.
- **Deployment failures:** notify the founder on failed production deployments.
- **Usage/spend:** set spend alerts for function invocations, bandwidth, and AI usage.

During launch week, watch the Vercel log stream for `funnel_event` to confirm the funnel is firing and for `error.captured` to catch breakage early.

## 5. Funnel events

Funnel events are defined in `lib/analytics.ts`:

`landing_view`, `pricing_view`, `cta_clicked`, `signup_started`, `signup_completed`, `scan_started`, `scan_completed`, `report_opened`, `spec_copied`, `spec_downloaded`, `upgrade_clicked`, `checkout_started`, `checkout_completed`.

- Browser events call `trackFunnelEvent(name, properties)` which sends to Vercel Web Analytics via `track()` and to `POST /api/events` for structured logging.
- Server events call `trackServerFunnelEvent(name, properties)` from `lib/funnel.ts`.
- `POST /api/events` validates payload size/schema and rate-limits by IP.
- Email signups emit `signup_completed` in the browser; GitHub OAuth signups emit it from Better Auth's `databaseHooks.user.create.after` hook after the `/callback/:provider` path creates the user.

**First-touch attribution:** `AttributionCapture` in the root layout stores the first UTM parameters or external referrer in the first-party `threddiq_attribution` cookie (90 days, `SameSite=Lax`, `Secure` on HTTPS). At signup, Better Auth persists it to `user.utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `signup_referrer`, and `signup_landing_path`; failures are logged as `[Attribution]` and never block signup. `signup_started`/`signup_completed` include `source`, UTM, and referrer properties. Checkout routes copy stored attribution into Stripe metadata and `checkout_started`/`checkout_completed`. Onboarding step 3 stores the optional self-reported source in `user.attribution_source`.

Query Vercel logs with `event:"funnel_event"` and group by `funnelEvent` to inspect the launch funnel. Use Vercel Analytics custom events for browser-side charts.
