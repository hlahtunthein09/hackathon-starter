# CampusFix database handoff

## Current release status - 11 December 2026, 23:00 Thailand

Role registration (`20261211140000`) and responsibilities (`20261211143000`) are now applied on the verified `hackathon` / `hzjxeltklxfbgdlkspqz` project, after the matching frontend was deployed. All eleven migration versions align. New accounts complete private role/ID registration and receive the approved demo responsibility atomically; existing accounts and inactive memberships were not automatically changed. Types were regenerated from the actual database; the temporary local type overlay was removed. The older operator-only enrollment descriptions below are historical, not the current new-account policy.

`node --env-file=.env.local scripts/release-acceptance.mjs --authorized` is an opt-in hosted mutation suite: four retained synthetic role accounts, role/assignment allow-deny checks, actual deployed image-form publication and byte-verified retrieval, then exact-ID soft withdrawal. Its private handoff/evidence stays in ignored `.env.campusfix-release-acceptance.json`. First execution passed eight groups; six test reports withdrawn, image serving then 404. It is not part of `npm run check`; rerunning requires authorization and can create additional fictional reports. No physical deletion or automatic reactivation of legacy accounts.

Upload recovery now withdraws before independent cleanup only when finalization has not been attempted. After an uncertain finalization it does not delete/withdraw; exact image-path confirmation returns success, otherwise UI directs users to My Posts. Same-form retry protection is not durable idempotency. Existing abandoned private objects may remain. A previous-code deployment alone is not a safe schema rollback; review signup-trigger compatibility before any rollback.

Expected dedicated project: `hackathon`, ref `hzjxeltklxfbgdlkspqz`. CLI 3.5.0. Existing smoke migration: `20261210185806_infrastructure_smoke_test.sql`. Preserve it. Domain migration `20261211050000_campusfix.sql` was applied with PO authorization on 2026-12-11; local/remote history matches and a follow-up dry run reports up to date. Applied file must be retained unchanged from this point onward.

The previous CLI identity blocker is resolved: this continuation verified the expected account, linked project and empty pre-domain schema before application. Do not log in/out, relink, switch projects, reset, repair or upgrade as a workaround for future failures.

Before any future authorized mutation, recheck account/project/ref/link, migration history and current schema. Stop on any discrepancy. This continuation's authorization covers the named migration, seven synthetic accounts, trusted assignments, fictional records and real user-scoped integration tests. No reset/repair, real identities, Auth configuration changes or deployment is authorized.

The migration creates a non-exposed `campusfix` schema, enables RLS without permissive raw-table policies, revokes ordinary raw-table access, and grants only specific `public.campusfix_*` RPCs. Never add this private schema to exposed API schemas. User-facing operations use the publishable key and authenticated user's JWT, never a service-role bypass.

Controlled provisioning after separate approval:

- Create synthetic Auth accounts through the authorized operator, with credentials handed off privately. Never put passwords/tokens in source, docs, public logs or slides.
- Signup trigger defaults every account to unapproved student, regardless of metadata. Only the bounded display name is accepted from metadata. Approve known synthetic accounts in `campusfix.members` and assign roles through trusted SQL/operator access.
- Demo actors: Student A and B; teacher; Dorm A maintenance staff; unmatched Dorm B staff; office; an independent reviewer. Assign exact Auth UUIDs from the verified project. No role self-selection.
- Service assignment example: maintenance staff, service `dorm-maintenance`, location `demo-dorm-a`. Null location means all sample buildings; use only deliberately. Reviewer needs an explicit service entry in `review_assignments`; independent reviewer gets `dorm-maintenance` and/or `academic-office` as authorized. Announcement moderation requires `announcements`.
- Do not give ordinary service staff confidential access. Reviewer assignments are the operator's independence assertion; the prototype cannot determine the subject of free-text complaints. Never use real allegations.

Database types were generated from the applied `public,campusfix` schemas into `lib/supabase/database.types.ts`; browser/server/proxy clients use `Database`. Runtime Zod DTO validation remains in place. Regenerate after any separately approved schema change; never expose the private schema to make type generation or raw-table queries work.

`tests/campusfix_security.sql` contains transaction/rollback golden-path and denial assertions. Run only on an authorized disposable/local database with psql (`psql <approved connection> -f supabase/tests/campusfix_security.sql`), never put a real connection secret in command evidence. It creates fixed synthetic users inside a rolled-back transaction. It does not test HTTP/Auth sessions or concurrent network requests. Additional user-scoped Auth/REST tests and a real multi-account demo remain required before a live PASS.

Seven synthetic Auth actors and exact trusted assignments were provisioned. Private operator handoff: `.env.campusfix-demo.json`, ignored by Git; open locally, never paste into public docs/slides. Operator secret key is captured in memory only by the standalone provisioning command, never used by the app or user-scoped tests. No Auth configuration changes were made.

Opt-in commands (they perform hosted synthetic mutations; `npm run check` never runs them):

- `npm run demo:provision -- --authorized`: checks account/link/ref, creates missing actors, applies allowlisted roles/assignments. Existing saved actors are reused. Default role comes from the trusted signup trigger; no metadata role grant.
- `npm run test:live -- --authorized`: seven real sessions, safe public/own/private reads, concurrency, targeted announcements, golden path, flag lifecycle, and SSR-cookie HTTP checks. Uses publishable key and ordinary user sessions only. Creates fictional records on each run, leaves a public resolved golden issue and a separate hidden moderation fixture. Detailed result/record IDs are in ignored `.env.campusfix-live-evidence.json`.
- `npm run test:membership -- --authorized`: temporarily revokes Student B demo approval, proves authenticated intake/private-feed denial, restores approval in `finally`. Operator SQL is only setup/teardown; assertions use Student B's session. Do not interrupt this command; verify approval restoration if it errors.
- `npm run test:boundaries -- --authorized`: real reviewer self-exclusion and null-input/rollback assertions. Creates fictional boundary fixtures with ordinary sessions.

Applied preflight correction: active duplicate flags stay idempotent; reflagging a dismissed flag reopens that member's review item. Moderation decisions remain in the audit table. A read-only null feed mode currently yields an empty result rather than a validation error; it does not broaden visibility (minor deferred).

`features/campusfix/fixtures.ts` remains a local development fixture, never a live fallback. Existing disposable SQL test script was NOT_RUN against hosted DB; live HTTP/RPC tests replace it for this checkpoint. Manual browser/keyboard and deployed checks are separately NOT_RUN.

## Pass 02 additions (supersede earlier authorization status)

PO accepted Pass 01 and separately approved completion/data, image/Storage/validation-secret, download-only hardening, and hosted download-preflight corrections. Applied migrations `20261211061000`, `20261211062500`, `20261211064500`, `20261211065000` must remain immutable alongside earlier history. Exact execution and checks are recorded in `docs/index.md`. No resets or physical deletion. Completion's first syntax failure rolled back before application; it was corrected before its first successful execution.

`campusfix_discover` applies visibility/routing and search/group/category/status/type filters before deterministic 12-item paging. Direct legacy/base function execution is revoked. Owner title/body edits preserve trusted fields, routing, support and audit; academic edits return to pending. Version checks reject stale edits/withdrawals. Withdrawal removes public access while retaining audit. Private reports stay author plus explicitly assigned independent reviewer only.

Images: `campusfix-reports` is private; one row/object per eligible ordinary public issue. The application decodes real JPEG/PNG/WebP up to 3 MiB (displayed as 3 MB) with Sharp, rejects animation/oversized dimensions, rotates and re-encodes to metadata-stripped WebP. A server-only HMAC secret attests reservation and finalization; it is installed only in ignored `.env.local`, never `NEXT_PUBLIC_*`. New deployments need separate authorized server-secret configuration. No service-role client is used by application upload/read operations.

The user-scoped upload reserves a pending post and opaque object path, writes sanitized bytes, and atomically publishes after finalization. Clients cannot reserve without server attestation or list/read pending paths; random path contains no owner ID. No upsert/update policy. Ready image reads require current publication and non-withdrawal. SELECT is limited to exact live-download and CDN metadata-preflight operations; signing, listing and other operations are denied. The app serves through `/api/posts/[id]/image` with no-store/nosniff and unoptimized Next images, avoiding image optimizer or bearer-URL caches. Already downloaded copies cannot be recalled. No app signed URLs are used.

Failure handling: best-effort remove pending object then owner soft-withdraw draft. Storage DELETE may require SELECT that is deliberately denied for pending objects; failed cleanup leaves inaccessible pending data, never a published image. Reservations expire after 15 minutes; abandoned objects may require later operator cleanup. No automatic destructive cleanup job is in scope. Do not claim guaranteed physical erasure or run broad deletion.

Curated images in `public/images/` are separate, deliberately public fictional assets. They have no confidentiality guarantee and remain independently reachable even when their demo association is withdrawn. Real uploads never use that directory.

PO authorized email-confirmation disable on the exact project. Read-only Auth settings already reported email/password enabled and confirmation disabled; no Auth configuration mutation was needed. Unapproved Student default, membership approval and operator-only privileged roles remain. No additional accounts were created for Pass 02; new-registration integration is NOT_RUN.

Opt-in hosted commands, only within separately approved scope:

- `node --env-file=.env.local scripts/seed-community.mjs --authorized`: existing seven sessions; 16 fictional posts, real support/responses/state changes; operator-curated five images and simulated fictional timestamps. Reuses ignored exact-ID handoff and soft-withdraws only the 15 enumerated historical test IDs in the reviewed data plan.
- `node scripts/setup-upload-secret.mjs --authorized`: verifies account/ref/link, reads the generated DB validation secret into ignored local server environment without printing it. Never include this environment in source/evidence.
- `node --env-file=.env.local scripts/pass02-integration.mjs --authorized`: real SSR-cookie native-form upload and user-scoped discovery/edit/withdraw/storage regressions. Uses synthetic records with exact-ID soft-withdrawal in finally, no new accounts or service key. Detailed evidence is ignored `.env.campusfix-pass02-evidence.json`. This is browserless HTTP testing, not visual verification.

## Pass 03A stabilization

PO accepted Pass 02 and separately authorized `20261211070500_campusfix_stabilization.sql`: 3,145,728-byte reservation/bucket/RPC limit, strict discovery JSON/mode/offset validation, and moderation bound to expected content version. This additive file is now applied and immutable. The old three-argument moderation function is internal/revoked; all ordinary callers must supply `p_version`. No change to confidentiality or trusted assignments.

Next Server Actions use a 4 MiB request envelope, including multipart overhead; this does not change Vercel's platform payload cap. Current default 4.5 MB official limit applies without opt-in beta features. A near-3-MiB real multipart request was verified locally; hosted compatibility remains NOT_RUN until authorized deployment.

Opt-in new tests: `node --env-file=.env.local scripts/pass03-auth.mjs --authorized` registers exactly the approved fictional account through the actual app form (reuses saved handoff on retries), verifies sessions/default role and unapproved denials, retains the account unapproved. Credentials and evidence stay in ignored `.env.campusfix-registration.json` and `.env.campusfix-auth-evidence.json`. No account approval/removal or new operator secret. `scripts/pass03-integrity.mjs --authorized` covers strict reads, conflicting operations, stale academic review and Storage substitution/immutability with ordinary sessions; exact temporary IDs in ignored evidence, soft withdrawal in finally. Existing Pass 01 suite now soft-withdraws only its exact newly created records; boundary suite does the same. Curated community posts remain intact. No automated cleanup of inaccessible abandoned Storage objects.
