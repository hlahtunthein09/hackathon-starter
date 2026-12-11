# CampusFix — Three-Pass implementation plan
2026-12-11 | Proposed compressed event plan | PO approval required before each pass and remote write.
Read AGENTS.md and project-spec.md. Keep original engineering principles; event-specific timeboxes below replace the original 8h schedule only after PO approval. No per-feature ExecPlans or repeated approval loops.

## Current execution override: corrected demo release

PO accepted the normal-commit release approach after the amend discussion. Preserve original `598c395` on `backup/demo-598c395`, commit the reviewed fixes normally on `feature/role-id-registration`, and verify the Vercel candidate before updating production. No amend, backdating or force push. Target repository `hlahtunthein09/hackathon-starter`; PO supplied live URL `https://hackathon-starter-lake.vercel.app/`. Coordinate the matching application deployment with only the two reviewed role/ID and responsibility migrations on `hackathon` / `hzjxeltklxfbgdlkspqz`, then run bounded synthetic signup/permission/image acceptance checks. Do not mutate the database while the application release is unavailable. Existing accounts and curated demo data remain unchanged; no broad cleanup or approval updates. Latest CLI identity/history preflight passed; the earlier identity blocker below is historical. Record each actual release result and limitation in the index. Stop if target, deployment or history differs from expectations.

## Current execution override: role and ID registration

PO approved three local follow-ups: distinguish guest/active/incomplete/inactive/unavailable account states with honest recovery links; preflight the provisioning schema before any privileged key retrieval or Auth/member mutation; cover legacy inactive accounts, unavailable membership/schema and completion retries with named failure cases. No migration application or existing-account activation. Use shared state interpretation across Account, Feed, shell, create-post and action errors; preserve all role/reviewer authorization. Verify real entry-point wiring with isolated dependencies and label that evidence separately from live database behavior.

Approved next slice: responsibilities, local only on the same branch. Reuse `service_assignments` and category routing; Teacher campus-wide academic support, Office campus-wide Student Affairs, Staff service/building selection. Steps: failing role/scope and orchestration tests; an additive migration replacing registration completion with atomic ID/role/assignment persistence and strict retry checks; extend teacher response eligibility without private access; signup/completion UI, account assignment summary and unassigned Relevant Feed feedback; full check plus authorized localhost Playwright checks and one bounded read-only review. Do not apply either pending migration. Preserve old accounts and independently managed reviewer/service assignments.

Local feature branch `feature/role-id-registration`, based on `598c395549c300d01fb0ff256edd6ba625940af3`. PO approved immediate selected-role activation for the controlled demo. One source/migration owner; no unrelated upload/feed redesign or per-feature approval loop.

1. Add failing contract/flow checks for four roles, required private ID, pending signup, retry and safe failures.
2. Add a private ID table and authenticated atomic completion RPC; preserve existing memberships, assignments and applied migrations. Gate signup on the new schema being available.
3. Add role/ID fields, completion page and pending-login routing using existing auth UI. Keep ID out of Auth metadata and all safe DTOs.
4. Run lint, typecheck, native tests, build and local HTTP checks. Review registration authorization/privacy once. Real DB/Auth and manual visual evidence remain separate from mocks/static checks.
5. Record local readiness and exact hosted blockers. Do not apply, commit, merge, amend, push or deploy.

Hosted blocker: CLI account differs from expected account `hlahtuntheinbatman12@gmail.com`; expected `hackathon` / `hzjxeltklxfbgdlkspqz` is absent from the CLI project inventory. Do not relink or change login to bypass this. Regenerate database types after the approved migration; an explicitly labeled local contract may describe new RPCs meanwhile.

## Historical execution override — Pass 03B resume

PO accepted FUNCTIONAL_FREEZE and authorized the comprehensive UI pass, normal commits/pushes to main, and later a narrow localhost read-only browser exception. Interrupted working-tree work was recovered and completed at implementation `44bb325e9708efc9cde6e2feb133aa83d4107990`. Verification and remaining limits are in `docs/pass03b-ui-checkpoint.md` and the current index. Status READY_FOR_REVIEW. No schema/hosted mutations, new features or deployment authorized by this pass; do not auto-advance. Earlier overrides below remain historical.

## Bounded priority extension — 15:04 Thailand

PO accepted the independent PASS_WITH_NON_BLOCKING_NOTES verdict and authorized one final priority extension on main, including commits/pushes. Target 10–15 minutes; integration verification may exceed this target and must be reported. Single primary migration/source owner. Low/Medium/High reporter assessment, compatible creation, versioned owner editing, safe projection and pre-pagination filtering/sorting; CF-01 Announcements controls and CF-02 authorization test assertions. Preserve all sixteen curated posts. Separate exact remote batch approved in chat; no other account/Auth/privilege/deployment changes. Stop at extension checkpoint; Pass 03B/deployment remain unauthorized.

## Current execution override - Pass 03A

PO accepted Pass 02 revision `99886e480642918c13d6bf7de6e51fe63991cf23`. Pass 03A started approximately 13:55 Thailand with a 30-40 minute target. Main only, logical commits/pushes authorized. Functional stabilization, no speculative visual changes; Pass 03B and deployment require their own PO decision. One primary source/migration owner; one bounded read-only security review. Confirmed deadline 17:00, protect remaining visual/deployment/submission time.

Scope: consistent 3 MiB image input/output/reservation/bucket/RPC limits with 4 MiB multipart envelope; real signup/default-role/unapproved-member evidence; existing integration suites, direct API and conflict tests; stale/null inputs and high-priority defects; truthful final evidence. PO separately authorized only `20261211070500_campusfix_stabilization.sql`, actual type generation, one retained unapproved fictional registration account, fictional regression records and exact new-ID soft cleanup. No reset, approval/privilege changes, account deletion, Auth config changes or deployment. Existing applied migrations and 16 curated posts preserved. Historical plan below retained.

## Current execution override — Pass 02

PO accepted Pass 01 at `405d3188f7b780a8f6006dfe2bcc2e5a732e91d9`; Pass 02 authorized approximately 12:56 Thailand with a 90-minute target, confirmed 17:00 deadline. One primary agent owns implementation, shared files and migrations directly on main; a bounded read-only independent security review is permitted. Logical commits/pushes authorized, no branch/PR/deploy/Pass 03 automatically. Historical proposed lanes and pending authorizations below are superseded, not erased.

Pass 02 covers server-side search/group/category/status/type filters, deterministic latest/support pagination, owner title/body edits with version checks and renewed academic review, audit-preserving withdrawal, real one-image uploads, coherent fictional community content and the approved three-column responsive visual direction. Uploads remain required by explicit PO decision; no deferral for polish. JPEG/PNG/WebP at most 5 MB, decoded/re-encoded server-side, private Storage, approved members only, ordinary public issues only. Preserve existing applied migration files. Remote batches require exact separate authorization; record execution in index.

PO approved completion migration and 16 fictional posts/real support/state operations, exact 15 prior-test soft withdrawals, then image migration/private Storage/server validation secret separately. Email confirmation may be disabled on the exact project; actual setting was already disabled, so no Auth configuration mutation was needed. Trusted roles and posting approval remain unchanged. Target Pass 02 checkpoint approximately 14:26, protecting Pass 03/deployment/presentation/submission buffer. No P2 work.

## 1. Clock and checkpoints (Thailand time)
At planning approx. 11:29; assume start 11:30 and conservative 17:00 deadline (official overview conflicts with tentative 17:30–18:00 submission). 330 min remain at 11:30. Confirm actual time and submission window. If start later, cut P1, not authorization/testing. Pitch deck required TODAY; prepare in parallel.

| Time | Minutes | Work | Exit |
|---|---:|---|---|
| 11:30–12:00 | 30 | PO spec/contract review, risk spikes and shared foundation in parallel | schema, roles, safe projection, ownership, minimum UI approved; smoke and migration target confirmed |
| 12:00–14:00 | 120 | Pass 01: Make it work | all approved P0 slices integrated, real golden path; PO checkpoint |
| 14:00–14:50 | 50 | Pass 02: Make it complete | only P1 in priority order, visual polish; feature freeze at 14:50 |
| 14:50–15:35 | 45 | Pass 03: Make it demo-ready | high-risk independent review, integrated acceptance, fixes |
| 15:35–16:20 | 45 | Deployment / demo rehearsal / deck finalization | deployed smoke, synthetic accounts, deck/video links tested |
| 16:20–17:00 | 40 | Final submission and contingency | finalize as soon as portal permits; critical fixes only, no scope changes |

Total 330 min; aim first complete demo by 14:00; pitch deck draft during Pass 01, update with real evidence after checkpoint; final deck by 16:20, target submit before 17:00. If organizer opens submission later than overview deadline, confirm with organizer and keep all artifacts ready. Reserve lunch/short breaks through staggered team coverage; no assumption every member works uninterrupted.

## 2. Team lanes (proposed, assign actual names at gate)
| Lane | Owns | Pass 01 | Pass 02/03 |
|---|---|---|---|
| A — PO/integration & data | schema, migrations, lib/supabase, identity/role contracts, integration | auth, roles, RLS/grants, seed/provision, critical projection review | integrate; high-risk tests with peer; deploy |
| B — Feed & posting | feature posts/feed, related routes | compose issue/announcement, Home/Relevant/My Posts, safe DTO | search/filter/optional edit; check anonymity |
| C — Engagement & moderation | feature support/resolution/moderation, related routes | star, status/response, flags, restricted review | priority refinements; negative tests |
| D — UI/UX & pitch | DESIGN.md after PO approval, shared UI/tokens, deck | reference/layout, responsive shell, reusable cards/form states; draft pitch | polish, manual checks, demo video/rehearsal and final links |

One migration owner (A), one shared styling/components owner (D), agreed DTOs before parallel work. Others build against explicit local fixtures if DB blocked; fixture evidence not live PASS. No simultaneous same-file edits; integrate early. If fewer parallel coding lanes available, A/C prioritize security, B feed, D design/deck; do not add features.

## 3. Preflight / risk spikes (first 30 min, parallel)
- PO confirms permitted starter use and exact deadline, approves proposed technical contract and minimum DESIGN.md/Figma direction. Keep current dependencies. AGENTS.md pre-event Git restriction must be explicitly resolved for current work; prior publication approval not blanket future push/commit authority. Read-only repo inspection already performed.
- A: recheck local status if authorized, current repo, CLI whoami/projects list, exact project `hackathon` / `hzjxeltklxfbgdlkspqz`, migration list, dry run; inspect schema. Prior manual and Codex read checks passed; actual new domain migration and Auth/RLS NOT_RUN. No re-login/relink/upgrades without PO. Request explicit authorization for additive migration, synthetic accounts, seed and any Auth config changes. Do not reset/repair. If target/account mismatch stop remote writes.
- A/C: spike trusted role assignment and safe feed projection; test guest/owner/unrelated/assigned/privileged roles and private visibility with actual Auth/DB once authorized. No privileged identity from user metadata. If restricted content isolation not demonstrable, disable that intake and disclose gap (PO decision), never make public.
- B/D: agree card DTO, category/location selectors, navigation and states, route ownership; confirm demo shell HTTP and early hosting configuration when authorized. Read relevant installed Next docs and selected design skills. No full redesign.
- Fallback: if email delivery unavailable, provision controlled demo accounts after PO approval; no institutional verification claim. If no migration access, continue local UI/contract work and ask PO to run reviewed SQL/migration on exact target, then rerun real tests. If hosting blocked, prepare backup video and disclose deployment limitation; organizer laptop cannot depend on local machine.

## 4. Pass 01 — Product coverage (P0)
Authorization: pending. Thin slices, no per-feature review waiting. Sequence dependencies: approved contracts -> shared schema/role/safe projection -> real endpoints -> integration.
- A: identity/session, trusted role and assignments; schema/RLS/grants/narrow mutations; synthetic demo actors (student A/B, teacher, dorm staff, unmatched staff, office, independent moderator). Preserve old migration; apply new migration only after explicit remote scope approval. Generate types. No real university credentials/data.
- B: report + announcement forms, validation, Home/Relevant/My Posts/detail; show role, category, status and safe author; moderation visibility enforced in data access. Use public projection not raw tables.
- C: Star unique/idempotent; role-scoped response + progress, owner resolution; flag queue, restricted academic review and hide/keep/approve safe public-intent feedback. Cross-role denial and leakage checks from start.
- D: design-guided functional shell, role-aware nav, form labels/errors, post cards, status variations (text + color), mobile layout, keyboard focus; deck research/story draft. Select relevant skill only per AGENTS.md.
Exit: real golden path from project-spec; AC01–09 evidence on critical paths; if P0 incomplete do not start P1. Report READY_FOR_REVIEW / PARTIAL / BLOCKED and obtain PO decision.

## 5. Pass 02 — Completion (P1)
Authorization: pending. Ordered budget: (1) search/category/status filters and Most Supported; (2) safe own edit/withdraw after contract approval; (3) optional one image ONLY if storage/security spike fits; (4) design refinements, loading/empty/error and responsive improvements. Do not build messenger/general comments/AI. Defer optional work to protect P0; record DEFERRED_BY_PO. Freeze new features 14:50. D updates deck and prepares demo scenario. Exit: approved P1 complete or explicit deferral; core checks rerun; PO checkpoint.

## 6. Pass 03 — Verification and acceptance
Authorization: pending. Independent reviewer (peer/different agent) read-only first, focus on role escalation, RLS/grants, raw REST/RPC access, anonymous identifiers, private/hidden visibility, staff assignment, owner-only state transitions, atomic uniqueness and moderation. Do not spend time on exhaustive low-risk reviews. Run targeted positive/negative tests against actual user-scoped DB/Auth clients, then `npm run check` (lint, typecheck, native tests, build). HTTP smoke via `npm run test:smoke` using actual port/base URL; manual desktop/mobile key screens, accessibility and stress fixtures via break-ui only as relevant. No browser automation. Evidence revision and environment required; if code/policy changes rerun affected checks. Security failures block public feature. Exit: PO/team integrated golden path and acceptance decision.

## 7. Deploy, rehearse, submit
Only with PO authorization: deploy to intended Vercel project, public key config only, verify exact DB target and access policies; no real sensitive content or unattended open production intake. Test hosted site from clean browser, role logins and public/private views; verify organizer-laptop compatible. Use synthetic demo credentials through approved non-public handoff, not Git or public slides. Backup recording if possible. Pitch 0:00–0:45 problem/users; 0:45–1:30 solution; 1:30–3:15 demo; 3:15–4:15 technical/innovation; 4:15–5:00 impact/limits. Q&A separate. Submit title/summary, problem/users, solution/stack, public repo and accessible final deck; demo/video links optional per guide but valuable. Check links incognito, save final before deadline, confirm locked submission. No post-deadline deck changes.

## 8. Agent workflow and evidence
Codex VS Code primary (PO preference GPT-6.1 Sol Medium). Use separate reviewer for high-risk boundaries if feasible; do not assume model cost or availability. Read AGENTS.md, project-spec.md, plan, index, and relevant source only. Implement authorized pass/lane; no new dependency or scope without approval. No blind retries after two failures without evidence. Report exact blocker; continue unaffected work. Commit/push only when authorized.

Checkpoint record: Pass / time / revision / slice / owner / actual PASS, FAIL, BLOCKED, NOT_RUN, DEFERRED_BY_PO or STALE / command or manual evidence / limitation / next action / PO authorization. Never count fixture as integration or no-op push as new migration execution. Keep old evidence; update superseding status rather than erase history.
