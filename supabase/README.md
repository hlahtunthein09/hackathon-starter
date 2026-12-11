# CampusFix database handoff

Expected dedicated project: `hackathon`, ref `hzjxeltklxfbgdlkspqz`. CLI 3.5.0. Existing smoke migration: `20261210185806_infrastructure_smoke_test.sql`. Preserve it. The domain migration `20261211050000_campusfix.sql` is LOCAL ONLY and has not been applied or SQL-runtime verified.

Current blocker: CLI identity differs from expected account; target absent from returned project list. Operator must resolve authentication outside this agent workflow. Do not log in/out, relink, switch projects, reset, repair or upgrade as a workaround.

After identity is restored, recheck account/project/ref/link, migration history and current schema. Stop on any discrepancy. Perform a dry run and inspect its exact migration list. Applying this additive migration requires separate PO authorization; no approval for remote accounts, seed data or Auth configuration is implied.

The migration creates a non-exposed `campusfix` schema, enables RLS without permissive raw-table policies, revokes ordinary raw-table access, and grants only specific `public.campusfix_*` RPCs. Never add this private schema to exposed API schemas. User-facing operations use the publishable key and authenticated user's JWT, never a service-role bypass.

Controlled provisioning after separate approval:

- Create synthetic Auth accounts through the authorized operator, with credentials handed off privately. Never put passwords/tokens in source, docs, public logs or slides.
- Signup trigger defaults every account to unapproved student, regardless of metadata. Only the bounded display name is accepted from metadata. Approve known synthetic accounts in `campusfix.members` and assign roles through trusted SQL/operator access.
- Demo actors: Student A and B; teacher; Dorm A maintenance staff; unmatched Dorm B staff; office; an independent reviewer. Assign exact Auth UUIDs from the verified project. No role self-selection.
- Service assignment example: maintenance staff, service `dorm-maintenance`, location `demo-dorm-a`. Null location means all sample buildings; use only deliberately. Reviewer needs an explicit service entry in `review_assignments`; independent reviewer gets `dorm-maintenance` and/or `academic-office` as authorized. Announcement moderation requires `announcements`.
- Do not give ordinary service staff confidential access. Reviewer assignments are the operator's independence assertion; the prototype cannot determine the subject of free-text complaints. Never use real allegations.

After migration: generate database types into `lib/supabase/database.types.ts` from the approved schema, then parameterize shared clients and rerun checks. Runtime Zod contracts currently validate safe RPC DTOs but are not generated database types.

`tests/campusfix_security.sql` contains transaction/rollback golden-path and denial assertions. Run only on an authorized disposable/local database with psql (`psql <approved connection> -f supabase/tests/campusfix_security.sql`), never put a real connection secret in command evidence. It creates fixed synthetic users inside a rolled-back transaction. It does not test HTTP/Auth sessions or concurrent network requests. Additional user-scoped Auth/REST tests and a real multi-account demo remain required before a live PASS.

No remote seed has been prepared or executed. `features/campusfix/fixtures.ts` is a local development-only fixture and is never used as a live feed fallback. The golden journey itself will create synthetic content once the target and operations are authorized. No changes to Auth configuration are currently proposed.
