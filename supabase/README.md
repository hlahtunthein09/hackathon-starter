# CampusFix database handoff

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
