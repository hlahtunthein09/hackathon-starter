# CampusFix — Execution index
2026-12-11 | Team Warriors | Current pass: PASS 02 — MAKE IT COMPLETE
Current status: READY_FOR_REVIEW — Pass 02 implemented and affected checks passed; final publication details below. PO accepted Pass 01 at `405d3188f7b780a8f6006dfe2bcc2e5a732e91d9` and authorized Pass 02 directly on main, including logical commits/pushes. Started approximately 12:56 Thailand; target 90 minutes, deadline 17:00. Manual visual checks and deployment NOT_RUN. Historical pending/blocked evidence below is retained; latest Pass 02 entries supersede earlier scope and authorization statuses.

## Canonical references
- [research.md](research.md): evidence, source URLs, PD-01–11.
- [project-spec.md](project-spec.md): scope, proposed contracts/architecture, AC01–10.
- [implementation-plan.md](implementation-plan.md): proposed compressed three-pass timeboxes and lanes.
- ../AGENTS.md, ../CLAUDE.md: shared governance; ../DESIGN.md: approved Pass 02 social-platform direction supersedes the initial neutral contract.
- [Pre-event evidence archive](pre-event-index.md): retain original index from starter before replacing it with this file. Do not erase original history.

## Current evidence
| Check | Status | Evidence / limitation |
|---|---|---|
| Challenge | CONFIRMED | Life at KBU, user-provided kickoff screenshot |
| Product direction | APPROVED | PO selected CampusFix and agreed to proposed direction in chat |
| Local research | RECORDED | Firsthand PO experience; no independently measured adoption/frequency |
| Technical stack | RETAINED | GitHub package.json: Next 16.5.1, React 19.3.1, TS 5.9.3, Tailwind 3.4.19, Supabase SSR/JS, Zod/Lucide |
| GitHub starter inspection | PASS (read only) | Remote main AGENTS, CLAUDE, DESIGN, package.json, docs templates, root and selected folders inspected; no source audit/build run in this session |
| Earlier scaffold checks | REPORTED PASS | Original index records npm check 5/5, lint/typecheck/build; historical only, recheck when changed |
| Supabase CLI account/target | REPORTED PASS | Manual user logs: account 12, project hackathon, ref hzjxeltklxfbgdlkspqz; CLI 3.5.0; correct linked target |
| Repeated read stability | REPORTED PASS | 5/5 rounds, 15 commands, 10:02:18–10:03:43 Thailand time, no re-login; long-term persistence unverified |
| Codex infrastructure | REPORTED PASS | 9/9 checks via approved outside-sandbox execution; read-only, no public tables, consistent migration history, dry run up to date |
| Existing migration | REPORTED PASS (historical) | Original index records SELECT 1 migration 20261210185806 applied yesterday; today local/remote match; new domain migration NOT_RUN |
| Remote write / actual domain migration | NOT_RUN | Today's db push no-op; do not claim write readiness |
| App HTTP smoke, real Auth/RLS | NOT_RUN | No domain app tests yet |
| UI design / skill invocation | NOT_RUN | Installed toolkit historical evidence only; DESIGN.md unfilled |
| Deadline | NEEDS_CONFIRMATION | Overview 17:00 vs tentative schedule 17:30–18:00; plan uses 17:00 conservatively |
| Starter eligibility | NEEDS_CONFIRMATION | Organizer rules prohibit prewritten challenge-specific code; generic scaffold permission unconfirmed |

## Decisions / gate
Approved: product direction PD-01–11 at high level and unchanged existing stack. No new technical dependency. Proposed implementation details, routing taxonomy, exact field limits, compressed clock, lane assignments, role-provisioning mechanism, restricted review and safe projection implementation must be reviewed at gate. Real names and actual department policy unknown. Messenger, AI, realtime chat, general comments deferred. Keep real-world intake out of controlled demo.

Next action: PO review docs and minimum visual direction, confirm deadline/starter eligibility, assign lanes, authorize Pass 01 and separately specify remote operations. Codex inspect actual local working state and run bounded risk spikes. No automatic advancement.

## Pass ledger
| Slice | Priority | Owner | State | Evidence |
|---|---|---|---|---|
| F01 Identity/roles | P0 | A proposed | NOT_RUN | — |
| F02 Compose/visibility | P0 | B proposed | NOT_RUN | — |
| F03 Feeds/routing | P0 | B proposed | NOT_RUN | — |
| F04 Support | P0 | C proposed | NOT_RUN | — |
| F05 Resolution/response | P0 | C proposed | NOT_RUN | — |
| F06 Moderation | P0 | C proposed | NOT_RUN | — |
| F07 Completion | P1 | TBD | NOT_RUN | — |
| UI / pitch | P0 | D proposed | NOT_RUN | — |
| Integrated acceptance/deployment | release | PO/team | NOT_RUN | — |

Append checkpoint records here with exact revision, elapsed time, owner, test evidence, blockers, decisions and next action. Prior evidence becomes STALE when affected inputs change. Do not overwrite historical evidence or report unrun checks as PASS.

## Pass 01 local implementation — 2026-12-11, 11:56 Thailand

- Authorization: kickoff permits bounded review, shared foundation and local F01–F06 work. No Git, remote writes, Auth configuration changes, commit/push/deploy or Pass 02 authorization. Deadline confirmed by PO: 17:00 Thailand. Review began approximately 11:42; local elapsed approximately 14 minutes. Event-start time and organizer starter eligibility remain unconfirmed.
- PO approved in chat: confidential access only author plus explicitly assigned independent reviewers; no service-staff confidential access. Operator approval required before demo posting; roles/assignments operator-only. Minimum neutral responsive social-feed visual contract approved (DESIGN.md).
- Technical ruling: one private `campusfix` schema with RLS and no API table grants; allowlisted public security-definer RPCs with empty search_path and explicit authorization; no raw ownership/supporter/flagger identifiers in public projection. Demo service/building taxonomy matches proposed specification. This is local code, NOT verified DB behavior.
- Contract resolution: approved confidentiality contract supersedes broader F05/matrix responder access. Academic public-intent begins pending and requires independent review; confidential records cannot publish. Moderation and issue status remain separate. Signup creates unapproved student membership only; user metadata never grants privilege.
- Owner: primary agent owns migration, shared contracts, UI and F01–F06 source. One read-only independent reviewer assigned to security boundaries at this checkpoint; no feature-edit overlap.
- Local implementation: auth forms/session helpers; controlled member gate; issue/announcement composer; Home/Relevant/My Posts/detail; role navigation; Star set/unset; staff response/In Progress; owner resolution/reopen; flagging and restricted review queue/actions. RPCs perform permission checks again. No mock feed fallback. Synthetic fixture kept separate from live data.
- Migration: `20261211050000_campusfix.sql` additive, LOCAL ONLY / NOT_APPLIED. Existing smoke migration retained. SQL security/golden-path transaction assertions prepared in `supabase/tests/campusfix_security.sql`, NOT_RUN. No credentials or real complaint records created.

| Check | Status | Actual evidence / limitation |
|---|---|---|
| Local account/target | BLOCKED | `supabase whoami` returns different account (`hlahtuntheinbatman@gmail.com`); projects list omits expected `hackathon` / `hzjxeltklxfbgdlkspqz`. Stopped remote checks; no login/logout/relink/upgrade. Historical matching-account evidence is STALE. |
| Local linking / app config | PASS | `.temp/project-ref` equals expected ref; environment host comparison returns true, without printing key. Does not resolve CLI authentication mismatch. |
| Migration history/schema/dry-run | NOT_RUN | Stopped at identity mismatch, before remote history/schema operations. |
| Local database | BLOCKED | Docker Linux daemon pipe unavailable; psql command unavailable. No local/remote migration execution or SQL semantic validation. |
| Contract tests | PASS | 3 new native tests: category/location/text validation; enum/UUID bounds; DTO strips injected identity fields. Initial missing module failure observed, then 3/3 pass. These do not prove DB privacy. |
| Full native suite | PASS | `npm.cmd test`: 8/8, zero failures (5 baseline plus 3 domain). |
| Lint / typecheck | PASS | `npm.cmd run lint`; `npm.cmd run typecheck` completed without errors. |
| Production build | PASS | `npm.cmd run build` exit 0; all 10 application routes plus not-found generated. `cacheComponents:false` retained. |
| HTTP smoke | PASS | Dev server at `http://localhost:3000`; existing app-only health + Home script passed. Login/signup/relevant/my-posts/moderation/new/account return 200; invalid UUID detail returns 404. Protected pages render guarded notices, not private data. |
| Real golden path / Auth / RLS / concurrency | NOT_RUN | Requires approved migration, provisioned synthetic actors and correct target. No fixture or HTTP result counted as live integration. |
| Generated database types | BLOCKED | Await schema application/generation. Runtime Zod DTO contracts enforce response shape; RPC client is not yet schema-generated. |
| Manual desktop/mobile / keyboard | NOT_RUN | No browser automation used. |
| Independent security review | NOT_RUN | Review in progress at this entry; append result. |

- Skills used: using-superpowers, brainstorming (adapted to approved scope; no repeated research/design loop), executing-plans (existing implementation-plan; Git/worktree workflow overridden by PO restriction), test-driven-development (shared contracts), verification-before-completion, requesting-code-review (bounded read-only review); Gemini Frontend Design (feed-first functional UI; existing neutral tokens, no marketing hero); Modern Web Guidance (native labels/constraints, autofill, errors/status, focus and responsive forms). No Emil/Break UI or P1/P2 work.
- Guidance retrieval: cached CLI actual version `1.0.4`; PowerShell reproducible invocation: `$env:DISABLE_TELEMETRY='1'; npx.cmd --offline modern-web-guidance@1.0.4 search 'accessible form validation' --skill-version 2026_12_03-43a3eefc`, then `retrieve 'forms,accessibility'`. CLI retrieval succeeded; not a bundled-file fallback. Installed Next docs read: server-actions, forms, cookies. Context7 failed invalid API key; installed Supabase declarations and official Supabase auth/RPC docs consulted instead.
- Tool limitation: ordinary terminal launcher failed twice with `helper_unknown_error: setup refresh had errors`; Node runtime fallback exited. Approved outside-sandbox execution works. No user files modified by those failed launches.
- Next: finish bounded review and affected checks; prepare exact content identifier. PO/operator must restore intended CLI identity, then authorize exact target/history/schema/dry-run and additive migration + controlled synthetic account provisioning separately. No live integration or Pass 02 readiness claim yet.

### Pass 01 exit checkpoint — 2026-12-11, 12:00 Thailand

Status: **PARTIAL**. Approximately 18 minutes since this implementation session started (event elapsed unknown), 5 hours to confirmed 17:00 deadline. Local implementation completed to the integration boundary; not a working persisted demo yet. Stop here for PO decision; no automatic Pass 02.

- Working source identifier: SHA256 of `docs/pass01-files.sha256` = `94ff312fe22efa64726a9a67021519800e04c182137efc869e407153748d11d1`. Manifest covers 37 app/component/feature/helper/migration/test/script/config/design/database-runbook files. Execution index and manifest itself excluded to avoid self-reference. No Git commands used; no commit/revision assertion.
- PASS: final `npm.cmd run check` exit 0 after signup changes: lint, typecheck, **9/9** native tests, production build. Earlier 8-test evidence superseded. New registration test observed failing due to absent export, then passing; accepts bounded trimmed name, strips injected role. Signup trigger accepts only bounded display name metadata and retains unapproved student default. Real signup still NOT_RUN.
- PASS: repeated `node scripts/http-smoke.mjs http://localhost:3000`; final signup GET 200 contains display-name field. Dev server remains on port 3000, terminal session 53996. App-only evidence, no DB health claim.
- Independent review completed read-only: no critical/important security defect found by static inspection of migration, server actions, data contracts and relevant UI. Reviewer explicitly did not execute SQL/Auth/RLS tests. Minor deferred observation: direct null mode/offset feed RPC inputs do not trigger the intended validation guard but reveal no extra rows; app passes validated nonnull inputs. Runtime security review remains NOT_RUN.
- Authentication diagnosis: no `SUPABASE_ACCESS_TOKEN` environment override at Process/User/Machine scope (only presence checked; no token printed). Existing CLI identity mismatch remains; no workaround or login/logout attempted.
- F01–F06: local forms, routes, permission checks and migration/RPC implementation prepared. Integration/security acceptance AC01–09 **NOT_RUN/BLOCKED**, including golden journey, session persistence by role, actual cross-user denials, atomic concurrent support, academic publication, confidential isolation and moderation persistence. AC10 local static/build/HTTP subchecks PASS; manual desktop/mobile/keyboard, deployed smoke and integrated demo NOT_RUN.
- Remaining P0 limitations: schema-generated client types pending database application; UI currently uses validated runtime RPC contracts. Operator-provisioned accounts and service/review assignments absent. Review queue provides basic keep/hide/publish decisions but no detailed flag-reason or decision-history presentation; own hidden posts have visibility labels but no rendered moderation-reason detail yet. Complete those bounded P0 details during integration, before requesting Pass 02.
- P1/P2 remain excluded by Pass 01 scope (not marked DEFERRED_BY_PO): search/filter, own editing/deletion, images, richer review UI, messenger, comments, AI, realtime, notifications, analytics and optional effects. No new dependencies, scaffold recreation, production role verification, Auth config mutation, remote accounts/data, commit, push or deployment.
- Modern Web Guidance informed accessible native forms and submission/error handling; Gemini guidance applied within approved neutral feed contract. Manual visual evidence remains NOT_RUN.
- Next actionable gate: operator restores the intended existing CLI account; verify exact `hackathon` / `hzjxeltklxfbgdlkspqz`, matching smoke history and expected schema, then dry-run. PO separately authorizes application of the reviewed additive domain migration and controlled synthetic Auth actors/assignments. Generate types, complete remaining P0 details and run real Auth/REST/DB plus golden-path evidence before resubmitting Pass 01. No migration-history repair/reset or Auth configuration change proposed.

### Checkpoint addendum — 12:03 Thailand, PARTIAL

- Completed the remaining safe local moderation details before handoff: separate authenticated private-notes RPC returns outstanding flag reasons only to assigned independent reviewers and latest moderation action/reason to owner or reviewer. Public DTO/feed stays unchanged. My Posts/detail now renders moderation reasons; review cards render flag reasons. Reviewed confidential reports remain accessible by authorized direct detail after leaving the queue. No reporter/reviewer UUIDs returned.
- Added private DTO identity-stripping unit test (initial missing-export failure, then PASS) and DB authorization assertions for the new private projection (SQL tests still NOT_RUN). Addendum function statically checked by primary agent; independent review above predates this small addition and is not claimed to cover it.
- Final `npm.cmd run check`: **PASS**, exit 0, lint/typecheck/**10 of 10 tests**/production build. Repeated app-only HTTP health/Home smoke PASS. Supersedes 9-test evidence above. Manual visual, DB semantic execution, real auth, concurrency and golden journeys remain NOT_RUN/BLOCKED.
- Final source-manifest identifier: `9d3648e5f52588721b5d99ee1c14c85ffeeac29c0f8a7347259ac3471f79dab7` (SHA256 of `docs/pass01-files.sha256`, same 37-file coverage). Previous identifier above is STALE after this addition.
- Remaining feasible-work boundary: generated DB types and live integration need authorized schema application and synthetic actors. Local migration, security test transaction and provisioning handoff are concrete and reviewable. Remote account mismatch persists. No remote mutation attempted; P0 is not accepted and Pass 02 is not ready.

### Pass 01 publication authorization

PO explicitly authorized committing and pushing this Pass 01 in chat. Publish on `campusfix/pass01-review` to the existing `hlahtunthein09/hackathon-starter` repository for review. This supersedes the earlier Git prohibition for this publication only. Source manifest remains identical to the tested checkpoint; credential-pattern and exact local environment-value scan found no matches across the 31 candidate files before this evidence-only addition. Database migration/account provisioning, deployment and Pass 02 remain unauthorized. Overall status remains PARTIAL; publishing code does not establish live integration.

## Pass 01 live acceptance checkpoint — 2026-12-11, 12:34 Thailand

Status: **READY_FOR_REVIEW**, not PO acceptance. Continuation started approximately 12:19; elapsed approximately 15 minutes, total implementation-session wall time approximately 52 minutes since 11:42 (includes handoff pauses). Approximately 4h26 remain to confirmed 17:00 submission. Event-start time and organizer starter permission remain unconfirmed by the agent. No Pass 02 or deployment.

### Authorization and main integration

- PO's attached resume request authorizes this named migration, seven synthetic Auth actors, trusted memberships/assignments, fictional records and real user-scoped tests; no Auth configuration change, reset/repair, unrelated target, real identities or deployment.
- PO decision: one primary agent continues directly on `main`, with logical commits/pushes for remaining Pass 01; no repeated feature branches/PRs, force-push or history rewrite. Supersedes earlier Git restrictions within this scope.
- Actual GitHub state: `gh pr list --state open --head campusfix/pass01-review` and all-state query both returned `[]`. There was no PR to merge or PR check/mergeability record to inspect. The previously pushed review branch contained exactly `8665dbac0dd6b9c24b51c80c3db212b2ac7b5c4e`; remote main was `aa092d1`. Integrated that authorized commit with `git merge --ff-only campusfix/pass01-review` on synchronized main, then pushed main to the existing repository. No unexpected changes/conflicts, no history rewrite or protection bypass. Main/remote verified at `8665dba` before continuation edits. Final publication revision follows below/in Git history.

### Applied database and provisioning

- PASS: CLI `3.5.0`, expected existing account `hlahtuntheinbatman12@gmail.com`, linked healthy project `hackathon` / `hzjxeltklxfbgdlkspqz`. Existing authentication/link reused; no login/logout/relink/upgrade.
- PASS: preflight aggregate query found zero public tables, no `campusfix` schema/RPCs and zero Auth users. History had only remote smoke migration `20261210185806`, with the one expected local domain migration pending. Dry run listed exactly `20261211050000_campusfix.sql`, no seeds or roles.
- Bounded pre-application correction authorized by requested flag-lifecycle review: active flag duplicates remain idempotent, but a dismissed flag may be re-raised by that same member. Reopens review without deleting decision history. This adjustment was made before the migration's first application; applied file is now frozen.
- PASS: `supabase db push --remote --yes` applied the named migration successfully to the verified target. Follow-up migration list shows local/remote `20261210185806` and `20261211050000`; final dry run `upToDate:true`, migrations `[]`.
- PASS: catalog audit: 10 domain tables, all RLS enabled; zero raw table grants to `anon`, `authenticated`, `PUBLIC`; 8 exposed CampusFix RPC definitions, zero PUBLIC execute grants; guest execute is only `campusfix_feed`. Actual HTTP `Accept-Profile: campusfix` requests return `PGRST106`, proving the private schema is not exposed. Audit events persist. No Auth config change made.
- PASS: generated `Database` types from the applied `public,campusfix` schemas; browser/server/proxy clients parameterized. Fixed generated optional UUID argument usage by omitting undefined `p_id` rather than sending typed null. Runtime safe DTO parsing retained. Initial typecheck caught this mismatch; final checks pass.
- PASS: seven synthetic accounts created through operator Auth Admin, with credentials saved only to ignored `.env.campusfix-demo.json`. Operator secret captured in script memory, never app code or ordinary-user test client. Trusted assignment SQL approved three student-role accounts (A/B plus separate reviewer capability), one teacher, two staff, one office. Dorm A and unmatched Dorm B scopes are explicit; reviewer assigned dorm-maintenance/academic-office/announcements. Private operator handoff remains local; no passwords/tokens printed or committed.

### Live functional/security evidence

Final `scripts/live-integration.mjs --authorized` ran 12:29:10–12:30:04 Thailand: **13/13 groups PASS**, using publishable key and seven ordinary user sessions only. The preceding complete run also passed; the final run separates the hidden moderation fixture from the public resolved golden issue.

| Check | Status | Evidence |
|---|---|---|
| Identity and sessions | PASS | Seven password sign-ins, session restored in new clients, `getUser` verification, cookie-authenticated My Posts HTTP reload twice, logout. No browser automation. |
| Trusted role / raw access | PASS | User metadata injection cannot elevate Student A; student announcement spoof denied. Actual guest/member raw-schema reads and role PATCH denied. Guest writes/private feed denied. |
| Posting / anonymous projection | PASS | Real anonymous dorm electrical issue persists under trusted author/role despite forged owner/role input; author sees own, other user does not own it. Public DTO has no actor UUID/email/raw identity fields. Normal synthetic post shows safe display name. Invalid taxonomy, mismatched building and blank content denied by DB. |
| Stars and concurrency | PASS | 12 concurrent support-set requests from B produce one Star; own state persists; unset/re-set persists. Guest/confidential/hidden/announcement support denied. No supporter identifiers returned. |
| Routing | PASS | Dorm A maintenance Relevant contains the issue; Dorm B does not, although public Home remains readable. Unmatched staff response denied. |
| Resolution / provenance | PASS | Assigned staff response and In Progress persist; stale update, cross-owner resolve and staff resolve denied. Owner resolves/reopens/resolves; concurrent resolve produces exactly one success and one `40001`. Public detail HTTP renders resolved status and persisted staff response. |
| Targeted announcements | PASS | Office student-targeted announcement appears in Student Relevant, absent in Teacher Relevant, public in Home. Teacher academic and staff service publication work; wrong publisher category denied. |
| Confidential academic feedback | PASS | Author My Posts and independent reviewer access only; guest/B/teacher/staff/unmatched/office denied content/private notes. No Star/flag access; reviewer cannot publish confidential record; keep preserves privacy and author review reason. |
| Public-intent academic review | PASS | Pending feedback absent publicly until independent safe-content approval; ordinary author review denied. |
| Flag lifecycle / visibility | PASS | Duplicate active flags idempotent; no auto-hide. Reviewer sees private reasons, keeps/dismisses, same member reflags, item returns to queue, reviewer hides; public readers lose access while owner retains hidden label. Ordinary moderation denied. |
| Approved membership gate | PASS | Separate real-session test temporarily removes B approval, verifies posting/private-feed denial while public read remains; `finally` restores approved membership and verifies restoration. |
| Reviewer self-exclusion | PASS | Separately provisioned reviewer creates their own confidential record; assigned review feed excludes it and moderation is denied. Confirms capability-holder self-exclusion, beyond ordinary-user denial. |
| Null inputs / rollback | PASS | Separate live test rejects null post/support/flag/status/moderation inputs; failed hide with null reason leaves publication/status/count and decision history unchanged. |
| Local checkpoint | PASS | Final `npm.cmd run check` exit 0: ESLint, typecheck, native tests **10/10**, optimized production build. No dependency upgrades/new libraries. |
| App-only HTTP smoke | PASS | Existing health/Home script passes after integration. Live session test also checks actual persisted public/private page behavior. |
| Manual desktop/mobile/keyboard | NOT_RUN | HTTP assertions are not visual evidence. PO/manual review still needed. |
| Hosted deployment smoke | NOT_RUN | Deployment not authorized; localhost remains port 3000. |
| Disposable SQL fixture | NOT_RUN | Existing transaction script deliberately not executed against hosted project. Real session/API tests used instead. |

- Independent reviewer: bounded read-only delta review found no critical/important issue or concrete secret leakage. Flag reopening/secret-memory isolation/generated types/private-notes permissions reviewed. Reviewer identified test coverage gaps for unapproved membership, assigned reviewer self-review and null mutations; all subsequently covered by the live assertions above. No repeated review cycle requested.
- Minor deferred: direct null read-feed mode/offset does not trigger validation guard but does not broaden access. No P1 work added. Synthetic fixtures/intake disclaimers are not institutional role verification or production approval.
- Skills: existing execution/TDD/verification/review workflow retained; systematic-debugging used for the generated RPC argument type error. No UI redesign or new frontend APIs; previously retrieved form guidance still applies. Context7 remains unavailable from its prior invalid API-key error; installed CLI help/generated types/SDK signatures plus official Supabase admin/type-generation docs used.
- Evidence handoff: ignored `.env.campusfix-live-evidence.json` contains actual live group results and record IDs. Reproducible opt-in npm scripts and private handoff documented in `supabase/README.md`. These scripts create fictional hosted records; they are intentionally excluded from automatic `npm run check`.
- Next: PO accepts/rejects Pass 01 and performs manual UI checks; agent stays at this checkpoint. Pass 02, deployment and Auth configuration changes require separate authorization. No remaining observed core integration/security blocker.

### Verified publication

- Implementation revision: **`ded9f4e0ffbb8d9104c49324883c97c37e5ae36b`**, committed and pushed directly to `main`; `git rev-parse HEAD` and `git ls-remote --heads origin main` matched exactly. Working tree was clean after publication. This final evidence-only entry is recorded in a subsequent documentation commit; the implementation revision above remains the tested source revision.
- Exact current source fingerprint: SHA256 of `docs/pass01-files.sha256` = `e1a9ccdbc90acfa68f1e43fd247b9cb65b61cd6d3487b88862e844372d425111`, covering 42 source/config/test/design/database-runbook files. Index/manifest excluded from their own hash to avoid recursion. Supersedes earlier local-only fingerprints.
- Pre-publication scan: 14 modified/new candidates checked for credential patterns, exact configured environment values and all seven generated passwords; zero matches. Git explicitly confirms all four `.env.campusfix-*` operator/evidence files are ignored. No credentials included in commit or report.
- Final disposition: **READY_FOR_REVIEW** for PO Pass 01 acceptance; no automatic advancement. Manual desktop/mobile/keyboard and deployed checks remain NOT_RUN, with deployment unauthorized.
## Pass 02 checkpoint — 2026-12-11, approximately 13:47 Thailand

Status: **READY_FOR_REVIEW** pending final publication below. Pass 02 started approximately 12:56; elapsed approximately 51 minutes against the approved 90-minute target. Confirmed deadline 17:00; about 3h13 remain. No Pass 03 or deployment. PO accepted Pass 01 at `405d3188f7b780a8f6006dfe2bcc2e5a732e91d9` and authorized logical commits/pushes directly on main. One primary implementation/migration owner; independent reviewer read-only.

### Approved decisions and completed scope

- Canonical spec now consistently limits confidential access to author plus explicitly assigned independent reviewers, excludes ordinary service staff, requires approved membership for posting, and preserves operator-only privileged roles. Announcement targeting is relevance, never confidentiality. Dismissed flags can reopen without losing history. Applied migrations remain frozen.
- Database-backed keyword/group/subcategory/status/type filters run before 12-item pagination. Latest and Most Supported have deterministic created-at/UUID tie-breaks, URL state, useful errors/empty/loading states. Home, Relevant, My Posts and announcements use real discovery.
- Owner title/body edit form loads existing values and uses version checks. Role, owner, anonymity, visibility, category/location remain immutable through ordinary edits (including before staff action, a narrow reversible default). Support/audit preserved; academic edits require renewed independent review. Confirmed soft withdrawal removes public access and preserves history. Hidden posts cannot be edited back into publication.
- General uploads remain in scope by explicit PO decision, superseding the earlier proposed deferral in the initial data plan. Real optional one-image JPEG/PNG/WebP, max 5 MB, preview/removal, validating/uploading state, clear errors, actual post association and feed/detail rendering. Sharp decodes actual content and strips metadata by WebP re-encoding; bounds pixels/dimensions and rejects animation. Existing transitive Sharp 0.35.6 declared directly, same installed version; offline package-lock-only update, no dependency upgrades/scaffold change. `cacheComponents: false` retained, server-action limit 6 MB accommodates 5 MB file plus multipart overhead.
- Private Storage, server HMAC validation attestation, opaque paths, approved membership/owner checks and atomic pending-to-published finalization. User-facing operations use ordinary user JWTs/publishable key, never service role. Secret installed only in ignored local server environment. Read route is no-store/nosniff and uploaded images bypass Next optimizer. Signing/listing/update are denied; live downloads and required CDN metadata preflight are allowed only while published and not withdrawn. Public projections and Storage metadata checked for all seven actor IDs/emails; none exposed.
- Email confirmation simplification: PO explicitly authorized disabling confirmation on the exact dedicated project. Actual read-only `/auth/v1/settings` returned 200, email/password enabled and `mailer_autoconfirm: true` before any mutation. No Auth setting change was necessary or made; no SMTP/provider setup. Registration text reflects immediate sign-in plus mandatory operator posting approval; unverified email is not university identity. New-registration integration remains NOT_RUN because no extra accounts were authorized/created in Pass 02.
- 16 coherent fictional community posts persist, with varied categories/roles/statuses, actual support rows (no invented large counts), real service responses and owner resolutions, one independently reviewed academic suggestion. Five allowlisted curated images and explicitly simulated fictional display timestamps assigned only to exact seeded IDs. Fifteen enumerated historical test posts soft-withdrawn via their owners; no physical deletion/reset. After regression cleanup, public discovery again returns exactly 16 posts, five curated images.
- UI uses supplied screenshot, then PO-provided source [YanNaingYan/V0_Design](https://github.com/YanNaingYan/V0_Design). Read app CSS and two CampusFix components; source CSS blob `1339de7ca40b296b8ebf0eb321e84d23fa99712e`. Adopted spacing concepts only: centered three-column grid, shared feed gutters, compact card rhythm, campus label beneath wordmark, bottom-aligned sidebar account/guidance. Retained existing real server behavior, trusted routing, Lucide, stronger typography and darker orange; no demo role-switching/client-only mock actions, Phosphor dependency, fake notifications/counts or other scaffold imported.
- Desktop left navigation/central feed/right photo + real supported issues/categories/notices; contextual column hides at smaller widths; mobile top create/bottom nav, safe bottom spacing. Added account-page sign-out so mobile users can exit a session. Status text/icon/color, visible anonymity/role, selected Star/pending state, staff update and announcement distinction. Images preserve evidence subjects via contain sizing. All supplied assets preserved.

### Migration and infrastructure evidence

- PASS: CLI 3.5.0, existing expected account `hlahtuntheinbatman12@gmail.com`, linked healthy `hackathon` / `hzjxeltklxfbgdlkspqz`. Reused authentication; no login/logout/relink/upgrade. Existing dev server PID 18348 stays on localhost:3000. A second attempted start detected that existing server and exited; no origin change or cache/cookie clearing.
- PASS: separately authorized completion/data batch applied `20261211061000_campusfix_completion.sql`; first attempt had SQL42601 from one missing aggregate coalesce parenthesis, transaction rolled back and absence verified; corrected before first successful application. Applied original Pass 01 migration unchanged.
- PASS: separately authorized `20261211062500_campusfix_images.sql`, private bucket and server validation secret setup applied. Generated Database types from actual `public,campusfix` schemas. No secrets printed or included in source/docs.
- Independent review found a real signed-URL bypass in broad Storage SELECT. A live regression reproduced signing success (FAIL recorded before correction; test URL expiry 60 seconds, no token logged). PO explicitly authorized additive `20261211064500_campusfix_download_only.sql`; applied after target/history/dry-run verification. Download then failed because hosted CDN performs an info request before bytes. Read-only Storage logs identified exact `object.get_authenticated_info`; PO separately authorized additive `20261211065000_campusfix_download_preflight.sql`. Applied correction allows only download + metadata preflight, not signing/listing. Applied files never edited. Final live checks PASS supersede those earlier failures.
- PASS: final migration list has matching local/remote smoke, Pass 01 and all four Pass 02 files. Final dry run `upToDate: true`, migrations/seeds/roles empty. Catalog audit: zero domain tables without RLS, zero raw `anon/authenticated/PUBLIC` table grants, zero PUBLIC execute grants on exposed CampusFix RPCs, bucket public=false. Private schema remains unexposed; legacy/base RPC direct execution denied by real user sessions.

### Actual affected verification

Final `node --env-file=.env.local scripts/pass02-integration.mjs --authorized`: **9/9 live groups PASS**, seven ordinary password/SSR-cookie sessions. Detailed timestamps/results/exact temporary record IDs remain in ignored `.env.campusfix-pass02-evidence.json`. Tests create only fictional fixtures, soft-withdraw exact records in finally, preserve all audit/object history. No new accounts or service role used. A local server HMAC is used only for the explicitly pending-fixture regression; application uploads are tested through actual progressive-enhancement forms.

| Check | Status | Actual evidence |
|---|---|---|
| Discovery | PASS | 12-item first page, disjoint next page, repeatable order, search for a later-page title succeeds, combined category/group/status/type, support sort; confidential keyword returns no rows and hasMore=false to unrelated users; invalid/guest private queries denied. |
| Owner management / P0 regressions | PASS | Cross-owner edit/withdraw denied, stale version denied, anonymous role/routing preserved, real repeated concurrent Star stays unique, unsupport/support persists, unmatched staff response and member moderation denied, assigned staff acknowledgment, owner resolve/reopen, academic edit becomes nonpublic pending again. |
| Restricted review | PASS | Author/assigned reviewer access; service staff/public search isolation; reviewed confidential direct detail persists only for authorized scope; hidden flagged post reviewer detail works. Earlier reviewer concern about legacy direct detail was rechecked and retracted. |
| Image validation / app integration | PASS | Native SSR form submission using actual user cookies accepts real JPEG/PNG/WebP, persists sanitized WebP, returns image in public feed/detail contract and actual image HTTP bytes. Malformed, MIME-spoofed, >5 MB, confidential and academic image submissions return clear form errors without publication. |
| Pending / direct API boundaries | PASS | Invalid server proof and arbitrary direct upload denied; pending reserved object unreadable by guest/owner/unrelated; cross-owner upload and invalid finalization denied; owner can withdraw failed draft, image remains inaccessible. |
| Storage visibility | PASS | Public image live download and metadata succeeds without actor UUID/email; guest/owner/member single and batch signing denied; listing and replacement denied. After moderator hide or owner withdrawal, guest/owner/member/reviewer direct Storage reads denied, app image route returns 404, public feed excludes record, detail payload contains only Next not-found UI and no hidden title. |
| Announcements/routing | PASS | Targeted Office notice public to guests, relevant to Student, absent from unrelated Staff relevance, owner can manage. Unmatched building staff does not receive maintenance issue. |
| Local checkpoint | PASS | `npm.cmd run check`: lint, typecheck, 14/14 native tests and optimized production build. Final repeat after alignment changes recorded in publication addendum. |
| HTTP smoke | PASS | `node scripts/http-smoke.mjs http://localhost:3000`; health/Home return successfully. App smoke is distinct from live DB/Auth tests. |
| Manual visual | NOT_RUN | PO reported 'looks good' but some alignment/margin issues, then supplied v0 source. Localized source-informed adjustments made; independent desktop/mobile/keyboard confirmation after those adjustments NOT_RUN. No browser automation used. |
| Deployment / registration creation | NOT_RUN | Deployment not authorized. No additional signup account created; existing real password sessions and current Auth setting verified. |

Next streaming behavior: adding loading UI means a late `notFound()` may retain HTTP 200. Installed Next documentation explicitly describes this. Regression checks require its 404 fallback marker, no hidden title in payload, and DB absence; image API always returns an actual 404. This is not treated as private data access.

### Skills, limits and next step

- Skills used: Gemini Frontend Design (approved feed composition), Modern Web Guidance (grid/navigation/form/image accessibility), Emil Design Engineering (native CSS press/pending/selected states, reduced motion), plus existing execution/TDD/verification and bounded read-only review workflows. Systematic debugging used for Storage failure and streamed not-found test interpretation. Break UI reserved for Pass 03.
- Cached Modern Web Guidance actual version 1.0.4, telemetry disabled. Reproducible: `$env:DISABLE_TELEMETRY='1'; npx.cmd --offline modern-web-guidance@1.0.4 search 'responsive grid layout' --skill-version 2026_12_03-43a3eefc`; related image/navigation searches, retrieve `css-layout,navbar`. CLI retrieval succeeded, not local-file fallback. Existing forms/accessibility guidance reused. Installed Next docs consulted for forms/actions/cookies, image, bodySizeLimit and streamed not-found. Context7 unavailable from invalid API key; no blind retries. Official Supabase Storage operation helper/permissions/source and Sharp documentation used. The older GitHub MCP returned Bad credentials; connected GitHub fetch succeeded, no login/token manipulation.
- Abandoned uploads are safely inaccessible, not guaranteed physically removed: best-effort cleanup may fail because pending SELECT is intentionally denied. Draft withdrawal and 15-minute reservation expiry prevent publication; later explicit operator cleanup may be needed. Hidden/withdrawn ready objects also remain private for audit; previously downloaded bytes cannot be recalled. No signed-URL validity window remains for new client signing after hardening. Curated fictional public assets intentionally remain static public files.
- Independent static reviewer reported no further critical/important issue after the signing finding; primary real regressions verify its correction. Original Pass 01 acceptance evidence remains retained, not claimed rerun wholesale. No P2 features or PO-approved P1 deferral. Full moderation timeline, production role verification, unattended sensitive intake and automatic cleanup are outside this pass.
- Remaining limitations: hands-on alignment/keyboard verification after latest CSS NOT_RUN; new signup integration NOT_RUN; deployment/server-secret configuration/rehearsal not yet authorized. Organizer starter permission remains unconfirmed in agent evidence. No observed remaining functional/security blocker in executed affected paths.
- Next: final exact-secret/source scan, commit/push main, verify published revision and clean tree, then stop for PO Pass 02 review. Do not start Pass 03 or deploy automatically.

### Pass 02 verified publication — 13:48 Thailand

- Implementation revision **`c137d797f8cdabd55ff49fdff690b3bdbb5bbd25`** committed and pushed to existing `main`. `git rev-parse HEAD` and `git ls-remote --heads origin main` matched exactly; working tree clean. All 11 user-provided image assets preserved and published. No force push, new branch, PR, deployment or Pass 03.
- PASS: final check after source-informed alignment corrections: `npm.cmd run check` exit 0, ESLint/typecheck/**14/14 native tests**/production build; repeated localhost:3000 health/Home smoke PASS. Latest live regression ran 13:41:10–13:42:05 Thailand: **9/9 groups PASS**; seven exact test records ended soft-withdrawn (three during assertions, four in finally). Subsequent public discovery again showed 16 community posts and five curated images. No test fixture presented as real integration.
- PASS: exact local validation-secret/password scan across 46 candidate text files and client build assets found zero matches. Git confirms local environment, synthetic credentials, community-ID handoff and live evidence ignored. No secret values logged or committed.
- This final documentation-only addendum follows the implementation commit; the full published documentation revision is available in Git history/final handoff. Current disposition **READY_FOR_REVIEW**. Elapsed approximately 52 minutes of 90-minute Pass 02 target, approximately 3h12 until 17:00. Final post-adjustment manual desktop/mobile/keyboard checks remain NOT_RUN; PO preliminary visual feedback and requested spacing fixes recorded above. Stop for PO review, no automatic advancement/deployment.
