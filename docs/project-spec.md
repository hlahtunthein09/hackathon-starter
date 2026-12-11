# KBU CampusFix — Product and technical specification
v1.0 | 2026-12-11 | Team Warriors | Challenge: Life at KBU
Status: Pass 01/02 accepted; PO accepted the independent Pass 03A PASS_WITH_NON_BLOCKING_NOTES verdict and authorized the bounded priority extension before FUNCTIONAL_FREEZE. Remote mutations require a separately approved exact batch. Read AGENTS.md, DESIGN.md and implementation-plan.md. Research provenance and PD-01–11: research.md.

## Current override: role and ID registration (11 December 2026)

PO-approved local account-state correction: distinguish guest, active membership, incomplete registration, inactive membership and unavailable account service. Do not describe inactive/unknown accounts as waiting in a manual approval queue. Existing inactive users go to Account after login; incomplete new users go to registration completion. No new activation rights or changes to legacy/disabled accounts. Provisioning must verify the responsibility-registration schema before privileged key retrieval or account/member mutations. Hosted migrations and legacy-account recovery remain separately authorized work.

Responsibility extension approved in chat: Teacher gets campus-wide academic support for independently reviewed, published academic feedback; Office gets campus-wide Student Affairs (existing `student-office` service); Staff selects one of dorm maintenance, dorm management, IT or campus facilities. Dorm services require a demo dorm building; facilities requires a University location; IT is explicitly campus-wide because campus IT reports can omit location. Student has no responder assignment. This supersedes the earlier no-service-assignment signup rule below for NEW registrations only. Exactly one initial responsibility for each non-student; existing accounts/assignments unchanged. No department/course model, confidential access, review capability, account self-promotion or migration application authorized.

PO authorized local implementation on `feature/role-id-registration` and explicitly selected immediate activation of Student, Teacher, Staff or Office for this controlled demo. This supersedes the historical student-only/provisioned-role onboarding below, not the separate service/reviewer assignment rules. This is self-declared demo membership, not verified institutional identity.

Signup requires display name, email/password, role, and the corresponding student/teacher/staff/school registration ID. ID is registration-only, private, never Auth metadata, viewer/feed/post data, or an authorization key. Implementation choice: trimmed, case-sensitive text of 1-64 characters, no internal whitespace/control characters, unique within each role; leading zeros preserved. Use fictional IDs in this demo.

New accounts remain inactive until authenticated registration completion atomically stores ID and activates the selected role. Interrupted signup/email confirmation resumes at completion after login. Existing accounts and disabled memberships are unchanged and cannot self-promote through completion. Staff/Office selection grants no service scopes or independent-review assignments. Local additive migration only; hosted changes require verified target/history and separate approval. No history rewrite, commit, push or deployment authorized.

## 1. Outcome and scope
A real, responsive role-based campus social platform where users report categorized issues, find relevant posts, support issues, receive responsible-staff updates, confirm resolution and discover targeted announcements. Public safe content is readable by guests. Sensitive complaints are restricted. Not a university-operated system or emergency service.

Golden P0 journey: Student A logs in, creates anonymous dormitory electrical report -> Student B sees public role and stars it -> assigned dormitory staff sees it in Relevant Feed and posts response/sets In Progress -> A resolves (and can reopen) -> refreshed feed reflects actual persisted status -> Office publishes announcement aimed at students -> student Relevant Feed shows it. Separate short proof: academic feedback enters restricted review; a flagged public post can be hidden by authorized moderator, and guest cannot access hidden or private content.

| Priority | Requirements |
|---|---|
| P0 | Real email/password session, four roles, guest read-only; category/location reporting, normal/anonymous issues; Home/Relevant/My Posts; Star toggle/count; Open/In Progress/Resolved and reopen; staff response; trusted targeted announcements; confidential feedback and flag/moderation queue with hide/keep/publish-safe public feedback decision; end-to-end persistence and authorization. |
| P1 | Search and category/status filters; own post edit/soft withdrawal with rules; optional one image on ordinary public issue only; Most Supported sort; richer moderation UI, polish/responsive enhancements. Each starts only after P0 review; defer with PO approval. |
| P2 | Messenger/realtime chat, general comments, follow/notifications, AI moderation/translation, duplicate matching, advanced analytics, admin configuration UI, production enrollment/role verification, SMTP/recovery, real institutional integration. |

## Approved execution contracts — Pass 02

PO accepted Pass 01 at `405d3188f7b780a8f6006dfe2bcc2e5a732e91d9` and authorized completion on main. These contracts supersede historical proposals below: all posting requires operator-approved membership; privileged roles, service assignments and independent review capability are operator-only. Confidential access is author plus explicitly assigned independent reviewers, never ordinary service staff. Announcement targets determine relevance, not confidentiality. Dismissed flags can be raised again while previous moderation history remains. The applied Pass 01 migration is immutable.

PO requires real optional one-image uploads for eligible ordinary public issues: JPEG/PNG/WebP, 3 MiB (3,145,728 bytes; displayed as 3 MB) maximum, actual server-side decoding and sanitized WebP output, ownership/approval/visibility enforced in DB and private Storage. No confidential/academic uploads. Preview, removal, pending/error handling and persisted feed/detail images. Curated assets remain synthetic demo content only. Email confirmation is disabled for the dedicated hackathon project by PO authorization; email/password remains, and an email address is not verified university identity. New accounts default to unapproved Student.

Owner edits accept title/body and issue priority, retain routing/role/anonymity/visibility and support/audit history, use version checks and send academic edits back to review. Withdrawal is confirmed, audited and removes public access; no physical deletion. Discovery filters run before 12-item pagination, with created_at/id tie-breaks for latest and support sorting.

## 2. Actors and onboarding
- Guest: no session; read safe published public posts, not relevant/private feed or any writes.
- Student: self-registration email/password and display name; server-controlled default role student. Role choice shown at signup; teacher/staff/office choices explain provisioned access and lead to sign-in, never self-grant. No student ID collection or claim of verified enrollment for demo. Use synthetic accounts and operator-approved auth configuration; email confirmation is disabled for this dedicated MVP under explicit PO approval, with no SMTP setup. Membership approval remains mandatory; no verified enrollment claim.
- Teacher: provisioned account; issues, support, targeted academic announcements.
- Staff: provisioned account; issues, support, service announcements and response/status permission only for assigned routing scopes.
- Office: provisioned account; issues, support, administrative announcements and response/status permission for assigned scopes. Separate academic reviewer capability, not automatically every office.
- Moderator: explicit trusted permission separate from role; access only assigned review scope. Demo reviewer independent of the subject of a complaint; no ordinary teacher access to confidential complaints. Real conflict-of-interest assignment is not solved by prototype. Do not claim production independence.
- All operator-approved authenticated roles can create issues, see own posts, choose anonymity, flag eligible public posts, and support published public issues. Privileged roles never derive from user metadata, client input or editable profile fields.

## 3. Categories and routing (proposed demo taxonomy)
Two issue groups; category determines responsible service scope. Location is a structured selector plus optional safe detail. Do not publicly expose private room numbers, sensitive identities or personal contact information. Use sample buildings/locations; no claim of verified campus map.

| Group / category | Service scope | Location |
|---|---|---|
| Dormitory / Electrical & appliances | dorm-maintenance | dorm building required |
| Dormitory / Water & plumbing | dorm-maintenance | dorm building required |
| Dormitory / Furniture & room facilities | dorm-maintenance | dorm building required |
| Dormitory / Internet & connectivity | IT | dorm building required |
| Dormitory / Cleanliness & shared areas | dorm-management | dorm building required |
| Dormitory / Other | dorm-management | dorm building required |
| University / Classroom & equipment | facilities | university building required |
| University / IT & internet | IT | university building when applicable |
| University / Academic & teaching feedback | academic-office | optional nonidentifying location; mandatory review |
| University / Administration & student services | student-office | optional |
| University / Campus facilities & cleanliness | facilities | university building required |
| University / Other | student-office | optional |

Route matching = trusted service scope membership AND assigned building where restricted; all-campus scopes may match any building. Category determines scope on server/DB, not user-supplied destination. Missing assignment does not silently grant authority; show unassigned/awaiting review honestly. No external delivery promised; routing means in-app discovery. Announcements: academic/service/administrative categories, audience selector (all or one role) stored in trusted validated fields. Proposed demo allows all published announcements in Home, target audience in Relevant; audience is relevance, not confidentiality. Announcement content must be suitable for public viewing. No private announcement system.

## 4. Functional requirements
### F01 — Identity and role
Real session and persistent profile; sign-in/out, refresh persistence, safe errors, protected routes. Separate display profile from trusted role/scope/capability assignments. Provision synthetic staff/teacher/office/moderator through authorized operator only. No service secret in client, Git, logs or normal user operations. Guard incomplete profiles. Every mutation derives actor from verified session and verifies DB authorization.

### F02 — Compose and read posts
Issue fields: group/category, location when required, title (proposed 3–100 chars), description (10–1500 chars), anonymous boolean, visibility mode (ordinary public vs confidential). Trim, validate enum and group/category/location consistency on server/DB. Display role from trusted role at creation. Normal author safe display name only; anonymous label e.g. Anonymous Student, generic avatar, no author UUID/email/profile link. Public text must not contain private identifying information. Show guidance before submit. Confidential mode available for any issue; academic category always enters restricted review even if public-intent. In MVP all confidential complaints remain private; public-intent academic feedback can publish only after independent moderator verifies nonidentifying constructive content. No automatic detection promised. Public ordinary posts publish immediately; post-moderation catches abuse but cannot guarantee prevention.

Announcement fields: title, body, category, target role/all; trusted teacher/staff/office only, named role and safe display name; not anonymous; no issue lifecycle, no Star in P0. Teacher academic only; staff service only; office administrative (proposed least privilege). Target roles validated; announcement is informational, not official KBU approval claim.

### F03 — Dynamic feeds
Home: published public issues and announcements, newest-first (created_at DESC, id DESC); finite page size (12) and load more if needed. Relevant: authenticated users see published announcements targeting role/all; assigned staff/office see public issues matching service/building; all roles see their own visible issues; for student/teacher optionally public issue group/category preferences if approved P1, not required. Restricted complaints appear only in separate authorized review queue/My Posts, never public Home or ordinary Relevant Feed. My Posts: own posts across visibility/status, including pending/hidden with clear reasons; owner-only. No guest writes. Refresh/refetch after mutation; dynamic DB-backed data, not realtime requirement. Empty/loading/error and no dead controls.

### F04 — Star support
Authenticated member toggles own support on published public issue only; unique (post_id,user_id). Use idempotent set supported/unsupported operation; derive count from actual records, do not trust client counts. Return own star state and aggregate count, never list supporter identities. No stars on announcements, private or hidden posts. Stars express support only; not proof or emergency triage. Prevent unauthorized direct API access and duplicate concurrent inserts.

### F05 — Issue resolution and response
Resolution independent of moderation. Initial Open; matching staff/office may set Open -> In Progress and add bounded staff response text (max 1000 proposed); owner may set Open/In Progress -> Resolved, and Resolved -> Open. Confirm resolve/reopen, no success before persistence. Staff cannot mark Resolved on owner's behalf. Owner may not forge staff response. Public issues display safe staff display name/role and timestamp; confidential report access is limited to its author and explicitly assigned independent reviewer; no service-staff response or access is granted. Review uses private moderation decisions rather than public staff-response operations. Hidden content cannot receive public interactions. Keep minimal append-only response/status events for provenance; if full timeline UI deferred, latest response + status suffices. Use conditional atomic transitions and reject stale/illegal state change.

### F06 — Moderation
Reasons: unrelated, spam/advertising, harassment/personal attack, suspected misleading content, private info, wrong category. Authenticated member flags public post once (unique post/reporter); reasons private to reviewer; no automatic hide from count. Moderator queue: flagged public posts and pending academic/confidential reports in authorized scope. Actions keep/dismiss flag, hide with reason, approve safe public-intent academic text after review; confidential mode can never become public. Bind moderation to the content version reviewed; reject stale decisions after an edit. Record reviewer decision/time/reason, do not expose complainant or flagger identity publicly. If complaint identifies an individual, keep restricted; no public name-based voting. Moderator does not edit substantive allegations into public text; request correction or leave restricted. No public comments. Deny self-moderation and avoid assigning complained-about personnel; demo uses independent synthetic reviewer. For ordinary public post with sensitive information, hide promptly once reviewed. Structured form + human review is not guaranteed prevention; no unattended real complaint intake until operations are ready.

### F07 — P1 completion
Own edit/delete allowed only after approval of lifecycle: preserve role/owner/visibility, re-review any academic edit, no converting confidential to public, no changing routing after staff action unless explicitly designed. Prefer soft hide/withdraw for deletion with recorded reason and no public access. One optional image on ordinary public report only; no faces, ID cards, private room numbers or real personal info. Use private Storage with scoped access matching publication visibility; avoid public bucket and direct bearer URLs; test storage permission and cleanup. Image uploads remain required by the later explicit PO decision; an unresolved security failure blocks upload readiness and must be disclosed, not silently deferred. Search/filter server-side; stable ordering; Most Supported optional. UI design follows approved DESIGN.md/Figma only.

## 5. Permission matrix (approved narrow contracts)
All permissions DB-enforced; UI controls are not authority. A user may hold multiple separately provisioned capabilities.

| Action | Guest | Member | Assigned responder | Independent reviewer |
|---|---|---|---|---|
| Read published safe public feed | yes | yes | yes | yes |
| Read own private/pending post | no | own | own | own |
| Read others' confidential report | no | no | no | explicitly assigned independent review scope only |
| Create issue | no | yes | yes | yes |
| Star/flag public post | no | yes | yes | yes |
| Publish announcement | no | trusted teacher/staff/office only, category-limited | same | same |
| Resolve/reopen issue | no | owner only | owner only | owner only |
| Acknowledge/respond | no | no unless assigned | matching scope only | only if separately assigned |
| Moderate/hide/review | no | no | no unless separately authorized | assigned scope, not own/subject |
| Modify role/scope/capability | no | no | no | no; operator only |

## 6. Architecture and data model (proposed, not SQL)
Use current repo: Next 16.5.1 App Router, React 19.3.1, TypeScript 5.9.3, Tailwind 3.4.19, Supabase JS 2.120.0/SSR 0.12.7, Zod, Lucide, npm, Node native tests. No dependency upgrades, new ORM, state manager, browser automation or extra framework. Keep cacheComponents:false, existing proxy/shared lib/supabase clients; server components by default, thin routes/server actions, features for logic, components for UI. Read relevant installed Next docs. Private responses no-store, per-request session. Target Vercel + dedicated Supabase only when authorized. Existing starter is conditional on organizer permission.

| Entity | Responsibility / constraints |
|---|---|
| profiles | auth UUID PK, safe display name; own update limited to name |
| role_assignments | user PK, role enum, operator-only writes; student default provisioned by trusted signup path |
| service_assignments | user, service scope, optional building; unique memberships; operator-only |
| review_assignments | user, review scope/capability, operator-only |
| categories / locations | seeded allowed choices, stable IDs, group and responsible scope; no admin UI |
| posts | ID, private owner UUID, trusted role snapshot, type, category, location, title/body, anonymous, visibility, moderation state, issue state (null for announcement), target audience (announcement only), timestamps |
| post_supports | unique (post,user), own toggle, aggregate only to public |
| post_flags | unique (post,reporter), reason, timestamps, review state; private |
| issue_events | post, trusted actor, response/status event, created_at; safe projection, append-only |
| moderation_events | post, reviewer, action, reason, timestamp; private audit |

Keep raw posts and ownership inaccessible to ordinary non-owner direct reads; RLS alone cannot redact columns. Provide explicit safe feed/detail RPC or equivalent reviewed projection with only allowed fields (no owner UUID on public response, anonymous name/profile, flags, private routing or metadata). A security-definer RPC if chosen must use fixed empty/search-safe path, fully qualified names, narrow execute grants, explicit visibility and actor/scope checks; revoke default PUBLIC execute as appropriate. Never use an unfiltered privileged view or service role to circumvent RLS. Raw tables deny arbitrary client inserts/updates of role/owner/status/moderation; use narrow validated mutation functions and/or column grants plus RLS. DB constraints enforce uniqueness and valid state combinations; transactional events with mutations; no trusting client status/actor/count. Generate types from approved schema. Review RLS, grants and direct REST/RPC negative tests before exposing demo. Use additive migrations; preserve existing smoke migration.

Proposed routes: `/` Home; `/relevant`; `/my-posts`; `/posts/new`; `/posts/[id]`; `/auth/login`; `/auth/sign-up`; `/moderation`; `/account`. A modal composer is acceptable instead of new route per approved design. No separate dashboard necessary. Shared contracts: safe PostCard DTO (id,type,title,body,category,publicLocation,authorLabel,role,status,createdAt,starCount,viewerHasStar,allowedActions), private owner/reviewer DTOs separately; public feed must never return internal ownership identifiers. Server computes allowedActions but rechecks on mutation.

## 7. Six-question P0 functional contracts
| Slice | State | Transitions | Preconditions | Postconditions | Invariants | Liveness (healthy backend) |
|---|---|---|---|---|---|---|
| Identity | auth, profile, role, assignments | register, login, logout | valid credentials, trusted provisioning | session or clear failure | role not self-granted; no private leakage | valid member can enter app |
| Issue & feed | post, category, owner, visibility | create, read | valid member/input, allowed category | persisted safe public or private pending record | role/owner trusted; confidential not public; no anonymous identifier | eligible reader sees correct post on refresh |
| Routing & announcement | service scope, building, audience | list relevant, publish announcement | authenticated viewer; trusted publisher/category | correct matches and public announcement | unrelated staff cannot mutate; targeting not privacy | matching user sees new post |
| Support | post, user, unique support | set/unset | visible public issue, authenticated | count and own state reflect write | at most one per actor; no identities exposed | reload preserves state |
| Resolution | issue state, events | acknowledge, respond, resolve, reopen | matching responder or owner, allowed state | atomic event + new state | actor not spoofed; resolved only by owner | refreshed post reflects change |
| Moderation | post visibility, flags, decisions | flag, keep, hide, approve safe pending | member or independent reviewer with scope | persisted review decision | no auto-hide by count; confidential never public; no self-review | hidden disappears, reviewable appears in queue |

## 8. Acceptance criteria (live functional evidence in index; visual/hosted checks separate)
- AC01: guest Home and public detail read real seeded data; guest direct writes, private routes and raw identity reads denied.
- AC02: login/logout and reload session work for each demo role; student cannot self-assign privileged role via metadata, profile or REST/RPC.
- AC03: student can create normal and anonymous valid issue; invalid category/location/blank data denied; public anonymous feed/detail/network payload contains no identity; owner can see own post.
- AC04: correctly assigned building/service responder sees issue in Relevant; mismatched role/scope does not receive targeted issue or respond; general public visibility still works.
- AC05: second member stars/unstars; count persists; repeated/concurrent requests do not double count; guest/private/announcement support denied.
- AC06: assigned staff acknowledges/responds; unrelated staff and forged actor denied; owner resolves/reopens, other user cannot; event/status consistent, stale transition rejected.
- AC07: trusted publisher creates targeted announcement; student cannot publish or spoof office, other-category publisher denied; target role sees in Relevant.
- AC08: confidential reports and unreviewed public-intent academic feedback never appear in public feeds, search, direct detail or raw API; author/authorized independent reviewer access only; safe public-intent academic feedback can be approved; confidential cannot be published; no support/flag count leakage.
- AC09: flag creates review queue entry; duplicate flag rejected or idempotent; reviewer hides/keeps with recorded reason; hidden disappears for public users; arbitrary member cannot moderate; negative feedback alone not removal reason.
- AC10: all P0 journeys integrated with actual DB; lint/typecheck/tests/build; deployed HTTP smoke; desktop/mobile manual checks, keyboard focus/contrast/state labels, no secrets in public repo. Mocked/unrun checks labelled honestly.

Release blocker: wrong target, auth/role bypass, private identity/content disclosure, lost persistence, unsafe public sensitive content or broken golden path. Disable affected capability if unresolved with PO decision; never present incomplete scope as complete. Demo uses fictional accounts/data, labelled prototype. No production readiness claim.

## PO-approved bounded priority extension — Pass 03A

Issue reports have Low (minor inconvenience), Medium (meaningful disruption to normal campus activities; default) or High (requires prompt attention) priority. This is the reporter's assessment, not an institutional assessment. Priority is independent of resolution status and Stars; no automatic escalation, emergency dispatch, SLA, notifications or staff reassessment. Announcements have no priority. Confidential priority follows existing restricted access.

Owner priority edits use the existing edit/version/lifecycle authorization. Academic priority edits return to independent review; stale publication stays denied. Trusted ownership, routing, category, location, anonymity and visibility remain immutable. Discovery filters priority before 12-item pagination; Highest Priority sorts High, Medium, Low, then announcements, with descending creation time and ID tie-breaks. Latest and Most Supported remain unchanged. Dedicated Announcements hides Type and Priority controls and normalizes incompatible priority URL state.

Only exact IDs in priority-data-plan.json receive curated priority assignments: four High, four Medium, four Low issues; four announcements remain null. Existing content, authors, Stars, status, images and response history are preserved. The additive 20261211081500_campusfix_priority.sql and user-scoped regression batch received separate explicit PO authorization. Earlier applied migrations remain immutable.
