# Northstar D1 Backup and Recovery Runbook

**Scope:** Practice environment only. Do not run these procedures against the production database.

## System overview

Two Workers operate against the practice database:

- **Application Worker** (`web-development-studio`): serves the public site, the `/admin` dashboard, the `/admin/api/backup` manual backup endpoint, and the enquiry API.
- **Scheduler Worker** (`northstar-practice-database-scheduler`): runs the scheduled daily database backup. This is a separate Worker from `web-development-studio`. Do not document or configure the scheduler's cron inside `web-development-studio`'s `wrangler.jsonc`.

## Database identity

- Database: `northstar-practice-enquiries`
- Database ID: `25e65934-f3b5-4205-97d7-ca4c22a3f67a`
- Application Worker: `web-development-studio`
- Scheduler Worker: `northstar-practice-database-scheduler`
- Git branch: `northstar-functional-practice`
- Wrangler binding: `DB`

## Scheduled backups (Scheduler Worker)

Scheduled backups are created by `northstar-practice-database-scheduler`, not by `web-development-studio`.

- Schedule: daily cron `0 2 * * *` UTC
- Backup format: `northstar-d1-json-backup-v2`
- Destination: private R2 bucket `northstar-practice-backups`
- Latest verified scheduled backup: December 25, 2026

## Manual backups (Application Worker)

Manual backups are triggered through the application Worker `web-development-studio` at `POST /admin/api/backup`. The endpoint is protected by Cloudflare Access on `/admin` and an explicit admin identity check (`Cf-Access-Authenticated-User-Email` must equal `w7543562@gmail.com`).

On success it returns:

```json
{ "ok": true, "backup": { "key": "<r2-key>", "table_count": <n>, "row_counts": { "table": <n> } } }
```

On failure it returns HTTP 500 with `{ "error": "Backup failed. No success was recorded." }`.

The backup payload is produced by `createDatabaseBackup` in `worker.js` and serialises the `enquiries`, `enquiry_audit_log`, and `submission_rate_limits` tables (schema plus rows) into a JSON object. The stored object's `format` field is `northstar-d1-json-backup-v1`, which is the manual-backup format emitted by `web-development-studio` — distinct from the scheduled `northstar-d1-json-backup-v2` format written by the Scheduler Worker.

## Restore test record

- Isolated restore test completed successfully: December 25, 2026
- Restore target database: `northstar-latest-backup-restore-test-20261225`
- Result: the restored database contained all three expected tables (`enquiries`, `enquiry_audit_log`, `submission_rate_limits`) and four indexes.
- The original practice database (`northstar-practice-enquiries`) and the R2 backup bucket were not modified during the restore test.

## Verified live D1 schema

In the verified live database, `submission_rate_limits.ip_hash` is a PRIMARY KEY. This is required for the rate-limit `INSERT ... ON CONFLICT(ip_hash)` logic in `worker.js` to accumulate request counts correctly.

## Built-in point-in-time recovery

Cloudflare D1 Time Travel is automatically enabled for databases on the production storage subsystem. It creates recovery bookmarks without a scheduled job or application code.

Cloudflare's current documented retention is:

- Workers Free: up to 7 days.
- Workers Paid: up to 30 days.

The database metadata was checked on 2026-12-23:

- D1 storage version: `production` (supports Time Travel).
- Database region: APAC.
- A current Time Travel bookmark was returned successfully.

Retention depends on the account's Workers plan. Confirm the plan in Cloudflare before relying on a particular recovery window.

## Check a recovery point

From the project directory, using the existing Wrangler configuration:

```bash
npx wrangler d1 time-travel info northstar-practice-enquiries
```

To find the nearest available bookmark before a specific time:

```bash
npx wrangler d1 time-travel info northstar-practice-enquiries --timestamp="2026-12-23T00:00:00+01:00"
```

## Create an independent SQL export

Time Travel is the primary short-term recovery mechanism. For an independent archive, export the practice database during a quiet period:

```bash
mkdir -p backups
npx wrangler d1 export northstar-practice-enquiries --remote --output="./backups/northstar-practice-enquiries-$(date -u +%Y%m%dT%H%M%SZ).sql"
```

Keep exported SQL files out of Git. They contain enquiry data. Store them only in an access-controlled, encrypted backup location, and restrict access to the project administrator. Do not paste backup contents into chat or commit them to this repository.

This runbook documents the manual export process and the separately configured scheduled R2 backup system. Scheduled backups are managed by northstar-practice-database-scheduler and are stored in the northstar-practice-backups bucket. The manual export procedure remains available as an independent recovery option.

## Recovery procedure — approval required

**Restoring is destructive:** it replaces the current database state and can discard records written after the chosen recovery point.

Before any restore:

1. Confirm the exact practice database ID and name.
2. Identify the incident time and choose a recovery point immediately before it.
3. Export the current database first, if it is still readable.
4. Confirm the expected data loss window with the project owner.
5. Obtain explicit approval before executing the restore.
6. Restore only the practice database, never the production database.
7. Verify the `enquiries`, `enquiry_audit_log`, and `submission_rate_limits` tables and test the practice website and admin dashboard.

Example command — do not run until the checks and approval above are complete:

```bash
npx wrangler d1 time-travel restore northstar-practice-enquiries --timestamp="2026-12-23T00:00:00+01:00"
```

## Recovery validation checklist

- [ ] Confirm the target database is `northstar-practice-enquiries`.
- [ ] Confirm the recovery point is within the account's retention window.
- [ ] Confirm a pre-restore export exists where possible.
- [ ] Confirm explicit approval for the destructive restore.
- [ ] Verify enquiry records and statuses.
- [ ] Verify audit history.
- [ ] Verify rate-limit table and normal form submissions.
- [ ] Verify Cloudflare Access still protects `/admin` and its API.
- [ ] Record the recovery timestamp and outcome.

## Important operational note

A Worker code rollback does not roll back D1 data. Treat application deployments and database recovery as separate operations.
