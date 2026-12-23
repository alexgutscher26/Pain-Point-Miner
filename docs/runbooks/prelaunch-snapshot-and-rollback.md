# Pre-Launch Database Snapshot and Vercel Instant Rollback

Use this runbook before launch (and before any production migration) to keep a
verified database backup and a proven way back to the previous Vercel
deployment.

> **Verification status in this workspace (2026-12-23):** the snapshot script
> and this runbook are ready. `DATABASE_URL` is present in `.env`, and the local
> production server returned `"database":{"status":"healthy"}` from
> `/api/health`. However, `pg_dump`/`pg_restore`, the `vercel` CLI, and
> `VERCEL_TOKEN` are not available here. `bun run db:snapshot -- --dry-run`
> reports `pg_dump` and `pg_restore` as unavailable, so **no production snapshot
> was taken and no Vercel rollback was promoted or verified remotely**. Both
> steps must be done by the launch operator before traffic is sent to the launch
> release.

## 1. Pre-launch database snapshot

### 1.1 Managed Postgres restore point (Neon / provider console)

If production uses Neon (or another managed Postgres), create a provider-side
restore point first. This is the fastest recovery path.

1. Open the production project in the Neon console.
2. Open **Branches** (or **Backups / Snapshots** depending on plan) and create
   a branch or snapshot from the current primary branch. Name it
   `prelaunch-<YYYY-MM-DD>`.
3. Confirm the branch/snapshot shows a recent timestamp and the expected
   database size.
4. If the provider supports point-in-time restore (PITR), note the current
   restore window and the exact timestamp before launch.
5. Record the branch/snapshot ID and timestamp in the launch log.

### 1.2 Local portable dump (custom format + checksum)

1. Install PostgreSQL client tools matching the production major version:
   - macOS: `brew install libpq` (add `pg_dump`/`pg_restore` to `PATH`)
   - Ubuntu/Debian: `sudo apt-get install postgresql-client`
   - Windows: install PostgreSQL client tools or use the Neon/psql Docker image
2. Export the production connection string in your shell (never commit it):

   ```bash
   export DATABASE_URL='postgresql://...'
   ```

   `scripts/db-snapshot.mjs` also reads `DATABASE_URL` from `.env` when present.

3. Check tool and variable readiness without writing a file:

   ```bash
   bun run db:snapshot -- --dry-run
   ```

   The dry run prints the redacted host, tool versions, and any missing
   prerequisites.

4. Take the snapshot and verify it:

   ```bash
   bun run db:snapshot -- --out backups
   ```

   The script runs:

   - `pg_dump --format=custom --no-owner --no-privileges --dbname "$DATABASE_URL" --file backups/threddiq-prelaunch-<timestamp>.dump`
   - `pg_restore --list <dump>` to confirm the archive is readable
   - SHA-256 checksum written to `backups/threddiq-prelaunch-<timestamp>.dump.sha256`

   It prints the file size, archive entry count and checksum. It never prints
   the connection string. `backups/` is gitignored.

5. Confirm the dump is non-trivial (expected tables and rows) and store the
   `.dump` and `.sha256` files in encrypted storage outside the repository:

   ```bash
   ls -lh backups/
   sha256sum -c backups/threddiq-prelaunch-*.dump.sha256
   ```

6. Optional restore rehearsal into a scratch database (do not point this at
   production):

   ```bash
   createdb threddiq_restore_check
   pg_restore --no-owner --no-privileges --dbname threddiq_restore_check backups/threddiq-prelaunch-<timestamp>.dump
   psql threddiq_restore_check -c '\dt'
   dropdb threddiq_restore_check
   ```

### 1.3 Snapshot checklist

- [ ] Provider branch/snapshot `prelaunch-<date>` created and timestamp recorded
- [ ] PITR window confirmed and noted
- [ ] `bun run db:snapshot -- --dry-run` reports ready
- [ ] `bun run db:snapshot -- --out backups` completed with `pg_restore --list` OK
- [ ] `.dump` and `.sha256` copied to encrypted off-repo storage
- [ ] Restore rehearsal passed (optional but recommended for launch day)

## 2. Vercel instant rollback

Vercel keeps every production deployment addressable. Rollback means promoting
the previous known-good production deployment back to production, not rebuilding
from an old commit.

### 2.1 Record the known-good deployment before launch

1. List recent production deployments (CLI requires `vercel login` or
   `VERCEL_TOKEN`):

   ```bash
   vercel ls --prod
   ```

   In the dashboard: **Project → Deployments → Production**.

2. Copy the URL and commit SHA of the current production deployment (for
   example `threddiq-abc123.vercel.app`) and store it in the launch log.
3. Confirm that deployment is healthy:

   ```bash
   curl -sS -o /dev/null -w '%{http_code}\n' https://threddiq.com/api/health
   curl -sS -I https://threddiq.com/api/health
   ```

   `GET /api/health` returns JSON with database/cache/API checks; `HEAD
/api/health` is supported for uptime monitors and returns 200 when the
   service is up.

### 2.2 Verify instant rollback capability (before launch)

Do this once during the pre-launch window so rollback is proven, not assumed.

1. Deploy the launch candidate to a preview deployment (or identify the
   current production deployment A and the new launch deployment B).
2. Promote the previous known-good production deployment in the dashboard:
   **Project → Deployments → select deployment A → ⋯ → Promote to Production**.
   CLI equivalent:

   ```bash
   vercel promote <known-good-deployment-url>
   ```

3. Wait for the production alias to update, then smoke check:

   ```bash
   curl -sS -o /dev/null -w '/ %{http_code}\n' https://threddiq.com/
   curl -sS -o /dev/null -w '/pricing %{http_code}\n' https://threddiq.com/pricing
   curl -sS -o /dev/null -w '/sample-report %{http_code}\n' https://threddiq.com/sample-report
   curl -sS -o /dev/null -w '/api/health %{http_code}\n' https://threddiq.com/api/health
   ```

4. Promote deployment B (the launch candidate) back to production once the
   rollback path is confirmed. Record both deployment URLs and timestamps.

If the launch is already live and shows a regression:

1. Open **Project → Deployments**, pick the previous healthy production
   deployment, and click **Promote to Production** (or run
   `vercel promote <previous-deployment-url>`).
2. Re-run the smoke checks above and check `/api/health`.
3. Do not run destructive database restores unless data was corrupted; prefer
   the provider restore point and coordinate with the launch owner.

### 2.3 Rollback checklist

- [ ] Known-good production deployment URL + commit recorded
- [ ] Rollback promoted in dashboard or with `vercel promote` during pre-launch verification
- [ ] `/`, `/pricing`, `/sample-report`, `/api/health` returned 200 after rollback
- [ ] Launch candidate promoted back to production and smoke checked
- [ ] Provider database restore point recorded alongside deployment URLs

## 3. Launch-day runbook summary

1. Take/confirm database snapshot (section 1) and keep the artifact path ready.
2. Note current production deployment and confirm `/api/health` is 200.
3. Ship the launch release and run smoke checks on `/`, `/pricing`,
   `/sample-report`, `/sign-in`, `/sign-up`, `/api/health`.
4. If a release blocker appears, promote the previous production deployment
   immediately (section 2) and post the status update.
5. Restore from the database snapshot only if data is damaged; use the Neon
   branch/snapshot or `pg_restore` from the verified custom-format dump.

## 4. Automated uptime check

`.github/workflows/uptime-check.yml` runs `scripts/check-uptime.mjs` against
`UPTIME_CHECK_URL` (default `https://threddiq.com/api/health`). See
`docs/runbooks/uptime-and-alerts.md` for alert setup and local testing.
