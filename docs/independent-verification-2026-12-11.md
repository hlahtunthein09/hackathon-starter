# CampusFix independent verification — 11 December 2026

**PARTIAL/BLOCKED for live acceptance. No new application defect was reproduced in the executed checks.** This is an independent review of the current local files, not a reuse of prior PASS claims. Application code and migrations were not edited. No Git commands, account changes, provisioning, migration execution, hosted writes or deployment were performed.

Read order: AGENTS.md and latest index entries, then project specification and implementation plan. The initial sandbox failed before executing commands; approved escalated local commands provided access. PO subsequently explicitly authorized localhost Playwright checks. Existing localhost:3000 was reused. Browser checks ran approximately 22:19–22:24 Thailand; total review elapsed time was not measured. No Git revision was queried; the accompanying SHA-256 manifest identifies reviewed source at the final evidence checkpoint.

## Severity-ordered findings and limitations

1. **High — BLOCKED: new registration and assignment journeys cannot be accepted against the recorded hosted schema.** Both `20261211140000_campusfix_role_registration.sql` and `20261211143000_campusfix_responsibilities.sql` remain pending according to the PO and latest project records. The current application requires the second migration's readiness RPC before signup (`features/campusfix/registration.ts:23`). Injecting missing RPC, false/malformed readiness or transport failure produced an unavailable result and zero signup calls. This is correct local failure behavior, not fresh evidence of remote schema state. Reproduce locally by running the registration tests below; hosted reproduction is deliberately not attempted.
   - Without **140000**: the pending-membership flag, private unique role/ID storage, new signup trigger and authenticated completion contract are unavailable. New four-role activation, actual ID privacy/uniqueness/concurrency and interrupted-completion persistence are blocked.
   - Without **143000**: the application readiness gate remains closed even if 140000 alone is applied; atomic role/ID/responsibility completion, Student no-assignment, Teacher academic, Office Student Affairs and Staff scoped assignment persistence are unavailable. Newly registered users' Relevant Feed and response permissions cannot be verified. Teacher response eligibility specifically depends on the replacement `can_respond` at line 78. Existing staff assignments are not evidence of these new enrollment paths.
   - These migrations do **not** activate legacy inactive accounts or backfill existing assignments. Such an account correctly remains inactive; recovery requires a separately authorized account policy/action. The recorded CLI identity/project mismatch remains unresolved, not freshly rechecked. Expected target remains account `hlahtuntheinbatman12@gmail.com`, linked project `hackathon` / `hzjxeltklxfbgdlkspqz` (`docs/implementation-plan.md:19`). No login/logout/relink workaround was attempted.

2. **Medium — NOT_RUN: successful upload persistence and actual retrieval remain unverified in this review.** Local browser checks cover selection and rejected submissions; injected services cover publication uncertainty and cleanup. None establishes a saved report, the correct `post_images` association, downloadable stored bytes, or live Storage denial after hide/withdraw. Relevant boundaries: `features/campusfix/image-upload.ts`, `app/api/posts/[id]/image/route.ts`, image/Storage migrations. Reproduction after explicit authorization: verify exact target/account; post one synthetic image as an active user; read the saved report and associated image, retrieve the actual image bytes, and test authorized/denied reads. **Upload fixes require no new migration.** The two pending role migrations do not intrinsically block upload by an already active, authorized existing member.

3. **Low — known limitation: retry protection is not durable idempotency.** `features/campusfix/actions.ts:68` rejects a retry only when the previous action state carries `uploadUnconfirmed`; `components/campusfix/action-form.tsx:18` disables the corresponding button. The real action made zero additional client calls when given that state, and the browser displayed My Posts recovery with submission disabled after an injected uncertain response. Refreshing/opening a new form loses this state; a lost whole-action response can also lose it. Source inspection and the test establish the bounded guard, not cross-tab/request deduplication. This limitation was already disclosed and is not reported as a newly introduced defect.

## Journey verdicts

| Journey | Status | Actual evidence and limit |
| --- | --- | --- |
| Four-role selection and required private IDs | PASS locally; BLOCKED live | Real validators and simulated orchestration preserve role/ID and reject invalid inputs. No live Auth creation, ID storage, grants or uniqueness race tested. |
| Interrupted registration and immediate intended-role activation | PASS simulated; BLOCKED live | Completion retry invokes completion rather than signup; pending login routes to completion; true RPC response routes to Relevant. SQL sets role/approval/assignment atomically in source. No actual PostgreSQL transaction or email-confirmation journey executed. |
| Missing migrations produce honest unavailable state | PASS simulated | Missing/false/malformed/thrown readiness prevents signup. No fresh remote readiness query. |
| Teacher/Office/Staff/Student responsibilities, Relevant Feed and response permissions | BLOCKED live | Input allow/deny matrix passes; SQL wiring inspected below. No real permitted action or cross-role/scope denial executed. |
| Guest/active/incomplete/inactive/unavailable account states | PASS simulated | Real loader/state/login helpers return the expected states and destinations; verified sign-in survives viewer failure. No existing user's state/history established. |
| Provisioning preflight | PASS simulated | Actual entry point with fake CLI/SDK stops before secret retrieval, account writes or SQL. Real provisioning NOT_RUN. |
| Image selection, preview, removal/replacement and rejected-form consistency | PASS browser fixture | Actual Composer/ActionForm in development fixture, guest server rejection, 1440px and 390px. Fields and native File bytes survived; preview bytes matched. Not authenticated upload acceptance or a comprehensive manual visual audit. |
| Missing/empty attachment bytes; image format/size/privacy | PASS local | Actual action rejects intended-but-missing files; real Sharp decoding and simulated action restrictions pass. Browser rejects GIF/oversize input. No live RLS/Storage enforcement tested. |
| Confirmed/unconfirmed publication and cleanup recovery | PASS simulated | Actual uploader/action fault injection plus browser recovery-state rendering. Not an actual lost hosted response, database commit or physical deletion. |
| Saved report, image association and hosted image retrieval | NOT_RUN | No hosted upload/write authorization; no success message substituted for persistence evidence. |
| Manual desktop/mobile visual acceptance | NOT_RUN | Automated interaction/DOM evidence only; no new screenshots were visually reviewed. |

## Permission trace (source inspection, not executable DB evidence)

`supabase/migrations/20261211143000_campusfix_responsibilities.sql:4` validates each role/service/location combination. Completion locks the member row, stores private ID and at most one initial service assignment in the same transaction, then activates membership. It rejects legacy inactive accounts, changed retries and pending accounts already managed through operator assignments. It never inserts review assignments.

The replacement `can_respond` (line 78) requires active membership, an unwithdrawn published public issue, matching category service and matching assigned building (or a null campus-wide scope). Teacher is limited to academic-office; Staff/Office still require matching assignments. Student never qualifies. Confidential, pending, hidden, withdrawn, wrong-service and wrong-building issues fail the source predicate. IT's null scope includes campus IT posts without a location. Office's student-office category routing covers Administration/Student Services and University Other.

`20261211061000_campusfix_completion.sql:44` uses this predicate for Relevant Feed; owner issues and targeted announcements also legitimately appear there. Home visibility is not responder authority. `20261211050000_campusfix.sql:217` checks the predicate again at response/transition time; responders cannot resolve on an owner's behalf. Independent review uses a separate `review_assignments` predicate with owner self-exclusion (`20261211061000_campusfix_completion.sql:33`). Teacher/Office responder assignments do not grant confidential access or review permission. These traces are expectations to exercise against PostgreSQL after authorization, **not PASS results for permissions**.

## Reproduction commands and local quality results

Run from `D:\Hackathon\hackathon-starter` without loading an environment file:

```powershell
node --experimental-strip-types --test tests/registration.test.ts tests/registration-flow.test.ts tests/registration-migration.test.ts tests/responsibilities.test.ts tests/responsibilities-migration.test.ts tests/membership.test.ts tests/provision-preflight.test.ts tests/image-validation.test.ts tests/image-upload.test.ts
npm.cmd run lint
.\node_modules\.bin\tsc.cmd --noEmit --incremental false
node scripts/http-smoke.mjs http://localhost:3000
```

Observed: **41 tests passed, zero failed**, lint exit 0, TypeScript exit 0, app-only health/Home HTTP smoke exit 0. The image harness's grouped cases count as one of the 41 native tests. Typecheck used existing generated types and the explicit pending-schema overlay; it does not establish deployed-schema compatibility. Build and full `npm run check`: **NOT_RUN** in this read-only review; avoided altering build output used by the existing server. Historical build PASS was not reused as fresh evidence.

## Every executed native test: failure, observation, provenance and limit

Paths below are relative to the repository. **P** means actual local production logic/decoder execution, with no database; **M** means simulated dependencies; **S** means source inspection/assertions. All 41 rows observed PASS, only within the stated boundary.

| Test source | Real failure intended to detect | Behavior actually observed | Evidence | Does NOT establish |
| --- | --- | --- | --- | --- |
| `tests/registration.test.ts:7` | Role or leading-zero ID gets changed | All four roles retained; ID trimmed to `0001-A` | P | Auth or stored role/ID |
| `tests/registration.test.ts:15` | Missing/privileged role or invalid ID accepted | Invalid roles and blank/long/control/whitespace/nontext IDs rejected | P | SQL input parity for every Unicode character |
| `tests/registration.test.ts:24` | Client grants approval/reviewer capability | Extra capability fields stripped; Teacher maps to academic-office | P | DB privilege enforcement |
| `tests/registration.test.ts:31` | Viewer leaks private ID or loses pending flag | Private ID removed; pending retained | P | Raw API/table privacy |
| `tests/registration-flow.test.ts:24` | Signup loses Teacher role or sends ID to Auth metadata | Completion receives Teacher/ID/academic scope; Auth metadata only display name; destination Relevant | P+M | Despite test title, no real activation occurred |
| `tests/registration-flow.test.ts:33` | Old schema silently enrolls Student | False readiness gives error; no signup | P+M | Remote RPC availability |
| `tests/registration-flow.test.ts:39` | Staff service/building lost during signup | Exact scope forwarded to completion, absent from Auth metadata | P+M | Stored assignment |
| `tests/registration-flow.test.ts:50` | Invalid Staff building reaches Auth | Missing/wrong-group building rejected with zero calls | P+M | Direct SQL rejection |
| `tests/registration-flow.test.ts:60` | Completion runs without signup session | Confirmation guidance; no completion call | P+M | Email delivery or retained selections after confirmation |
| `tests/registration-flow.test.ts:68` | Duplicate ID falsely succeeds or leaks ID | Incomplete flag and safe error; no redirect/raw ID | P+M | Unique constraint/race execution |
| `tests/registration-flow.test.ts:77` | Lost completion response leaks transport/ID or claims success | Safe error and incomplete recovery; no destination | P+M | Actual lost transaction response |
| `tests/registration-flow.test.ts:85` | Unverified session or invalid role calls completion | No RPC without claims; invalid role rejected | P+M | Token verification infrastructure |
| `tests/registration-flow.test.ts:92` | Completion permission denial treated as enrollment | 42501 becomes error, no destination | P+M | Real cross-account denial |
| `tests/registration-flow.test.ts:99` | Pending user sent Home | Pending routes to completion; active Home; absent claims error | P+M | Signed-in browser routing |
| `tests/registration-flow.test.ts:105` | Legacy inactive login pretends activation | Account destination; only viewer read | P+M | Why an existing user is inactive |
| `tests/registration-flow.test.ts:113` | Viewer error produces active destination | Error and no destination | P+M | Actual service outage behavior |
| `tests/registration-flow.test.ts:119` | Completion recovery creates another account | Failed signup completion, pending login, completion-only retry | P+M | Durable Auth/SQL retry or concurrency |
| `tests/registration-migration.test.ts:8` | Migration retroactively changes existing membership | Source has false default for existing pending flag and pending/inactive new trigger | S | Applied migration effects |
| `tests/registration-migration.test.ts:16` | IDs exposed by grants/viewer | RLS/revoke/unique statements present; viewer lacks IDs | S | Actual grants/RLS or uniqueness |
| `tests/registration-migration.test.ts:24` | Untrusted actor, unsafe retries or premature assignment | Session actor/row-lock/retry guards present in first migration; no assignments there | S | Transaction execution; final assignment behavior is in second migration |
| `tests/responsibilities.test.ts:6` | Teacher/Office get wrong initial service | Academic-office/student-office and empty campus-wide location derived | P | DB assignment persistence |
| `tests/responsibilities.test.ts:13` | Student self-assigns responder scope | Empty accepted; service/location claims rejected | P | Direct RPC denial |
| `tests/responsibilities.test.ts:18` | Staff wrong service/building accepted | Dorm/facilities/IT valid matrix accepted; invalid/foreign scopes rejected | P | Feed/response authorization |
| `tests/responsibilities.test.ts:28` | Teacher/Office forge IT/building restriction | Both invalid combinations rejected | P | DB authorization |
| `tests/responsibilities.test.ts:34` | Assignment DTO leaks user/registration ID | Safe service/location remain; secret fields stripped | P | Database raw access privacy |
| `tests/responsibilities-migration.test.ts:11` | Old overload bypasses responsibility selection | Old overload drop and new revoke present | S | Installed function catalog |
| `tests/responsibilities-migration.test.ts:16` | SQL permits arbitrary self-assignment | Expected role/service/location predicates present | S | Executed positive/negative SQL cases |
| `tests/responsibilities-migration.test.ts:23` | Partial assignment/retry changes scope | Row lock, assignment insert, exact-scope/count checks present; no reviewer insert | S | Atomicity, rollback, concurrency |
| `tests/responsibilities-migration.test.ts:30` | Teacher responds outside public academic scope | Published/public/academic/building predicate present | S | Actual permitted or denied response |
| `tests/membership.test.ts:16` | Inactive confused with incomplete | Inactive state, no completion link or approval-wait wording | P+M | User's real membership row/history |
| `tests/membership.test.ts:24` | Pending user told to wait for approval | Incomplete state and completion link | P+M | Completed registration |
| `tests/membership.test.ts:31` | Viewer failure erases verified session | Null/malformed/error/throw retain signedIn and show unavailable, no raw error | P+M | Live backend outage |
| `tests/membership.test.ts:42` | Missing session mistaken for service error, or viewer queried anonymously | Missing session guest; claims exception unavailable; zero viewer reads | P+M | Real auth/cookie behavior |
| `tests/membership.test.ts:54` | Active-state interpretation elevates privileges | Active Student remains non-reviewer | P+M | Database permissions |
| `tests/provision-preflight.test.ts:6` | Missing/false/malformed readiness permits provisioning | Callback never called | P+M | Real CLI/schema state |
| `tests/provision-preflight.test.ts:14` | Transport exception starts provisioning or leaks error | Safe error; callback never called | P+M | Real network failure |
| `tests/provision-preflight.test.ts:24` | Successful preflight runs out of order/more than once | Readiness then one fake provisioning callback | P+M | Successful privileged provisioning |
| `tests/provision-preflight.test.ts:30` | Actual script retrieves secrets/writes before schema check | Isolated actual script exits 1 at missing readiness; no api-keys/Auth-write/db-query marker | P+M | Real provisioning; CLI and SDK were replaced |
| `tests/image-validation.test.ts:5` | Spoofed/oversize/MIME-mismatched bytes accepted | Rejected; real valid PNG converted to WebP with expected dimensions | P, real Sharp | Upload/storage or all corrupt-image cases |
| `tests/image-validation.test.ts:14` | Boundary valid image incorrectly rejected or oversize accepted | Valid PNG >99% of 3 MiB accepted; >3 MiB PNG rejected | P, real Sharp | Browser multipart/server/host limits |
| `tests/image-upload.test.ts:6` | Recovery destroys published report, drops file intent or skips cleanup | Actual uploader/action fault harness passed; details below | P+M | Live commit, RLS, Storage or physical deletion |

### Image harness cases within the one native test

Source/reproduction: `scripts/audit-image-upload.mjs` via the native test above. All service outcomes are injected; Sharp and uploader/action/validators execute for real. Every row below passed. None establishes real DB/Storage execution.

| Real failure | Observed behavior | Limit beyond simulated services |
| --- | --- | --- |
| Valid image fails normal control flow | Reservation, upload and finish return the expected post ID | No persisted row/object |
| Returned or thrown lost finish response destroys committed report | Matching exact path readback returns success; no withdraw/remove | Readback is fake, not an actual commit observation |
| Null/error/thrown/different-path readback claims not published | All four throw typed uncertainty, retain potentially published fixture, no cleanup | Does not resolve actual publication status |
| Cleanup exception prevents withdrawal | Withdraw happens before remove | No real withdrawal |
| Returned cleanup error or empty deletion list falsely claims deletion | Cleanup remains explicitly unconfirmed | No physical deletion evidence |
| Withdrawal returned/thrown error skips independent cleanup | Removal still attempted; withdrawal remains unconfirmed | No actual capability revocation |
| Visible attachment with absent/zero-byte file silently posts text | Both rejected before create/upload RPC | Test supplies intent; browser wiring checked separately |
| Unconfirmed retry creates another report | Typed state returned; replay with that state makes no further client calls | No durable/cross-tab idempotency |
| Confidential/academic/Student announcement attachment bypass | All three rejected before create/upload | Simulated active membership; not RLS |
| Guard accidentally breaks image or text-only success | Both paths redirect to expected My Posts URL and use appropriate RPC | Redirect is intercepted; no real saved post |

## Additional independent checks

| Check / real failure | Observed behavior | Evidence | Does NOT establish |
| --- | --- | --- | --- |
| Every role/service forwarded incorrectly | Seven cases passed: Student; Teacher academic; Office Student Affairs; Staff dorm maintenance B, dorm management A, facilities Campus, IT campus-wide. Exact completion arguments; Auth metadata only name | Real helpers + fake client, inline Node | SQL activation/assignment persistence |
| Missing RPC, malformed readiness or thrown readiness enrolls Student | All three unavailable, zero signup calls | Real helper + fake client, inline Node | Remote readiness |
| JPEG/PNG/WebP decoder acceptance or MIME mismatch wrong | Each generated format decoded to WebP 31x23; each wrong MIME rejected | Actual Sharp and validator, inline Node | All image metadata/privacy scenarios or hosted decoding |
| Empty/unsupported/huge-dimension/huge-pixel images accepted | Empty PNG, GIF, 8193px-wide PNG and 5001x5000 PNG rejected | Actual Sharp/validator, inline Node | Every malicious image family |
| Lint misses a reported static violation | ESLint exits 0 | Local static tool | Runtime journeys/security |
| Types fail to compile | tsc --noEmit --incremental false exits 0 | Local compiler | Actual remote schema; no fresh type generation |
| Local server unavailable | Health JSON exactly app-only/ok and Home HTML 200 | Browserless localhost HTTP | Auth, DB health, Storage or permissions |

## PO-authorized browser evidence and reproduction

Used installed Playwright in isolated context `campusfix-independent-review`, no cookies/accounts. Browser external requests were blocked; POST allowed only to `/ui-check` without cookies. The development-only fixture imports the actual Composer and ActionForm. Its outer disabled fieldset was enabled **only in the browser DOM**, not in source. Fixture presentation as “member” supplies a component prop, not authentication. The real server action rejected at `features/campusfix/actions.ts:19` before any membership RPC/report write. This is intentionally not live authenticated acceptance.

Steps: open `http://localhost:3000/ui-check?persona=member`; apply the isolation above; select a synthetic PNG, verify blob preview, remove, reselect/replace; fill all fields; submit and wait for the actual sign-in rejection and settled form. Compare title/body/category/location, native `File` name and bytes, preview blob bytes, and hidden attachment intent. Repeat at 1440x1000 and 390x844. A 70-byte PNG was used for browser consistency, separate from actual decoder fixtures.

| Real failure | Actual browser observation | Provenance | Does NOT establish |
| --- | --- | --- | --- |
| Selection/removal/replacement desynchronizes preview/file | Preview appears, removal clears file list and preview, replacement changes blob URL and selected filename | Actual component browser interactions | OS-native chooser behavior; files set through Playwright |
| Rejected desktop submission loses fields/native file | All four requested fields and 70 file bytes retained; preview bytes identical, decoded preview; error focused; no horizontal overflow at 1440px | Actual guest Server Action rejection + browser | Authenticated validation/upload failure or real save |
| Same loss on mobile | Fields/file/preview match after rejection at 390px; error focused; no horizontal overflow | Actual guest Server Action rejection + browser | Physical mobile device/manual visual acceptance |
| Invalid MIME/oversize leaves misleading attachment | GIF and 3,145,729-byte input cleared file and preview | Actual input handler in browser | Server validation/Storage limits |
| Uncertainty lacks recovery link or allows immediate retry | Injected typed uncertain action result renders My Posts `/my-posts` anchor, disables submit, preserves file | Real browser + replaced local Server Action response | Actual lost hosted publication response or My Posts saved record |

Browser harness issues: first desktop call reached its retention assertions but failed on a final broad alert locator matching Next's route announcer too. A subsequent response-finished wait stalled despite settled UI; tab closure ended that run. Neither run was counted as a complete PASS. Fresh bounded desktop/mobile calls completed successfully; focus was confirmed after settlement. These were harness issues, not suppressed application failures. Browser tabs were closed afterward. Playwright generated local trace/snapshot logs; no new visual screenshot review was claimed.

## Remaining authorized-work boundary

No real Auth, RLS, database or Storage test ran in this review. Migration application/history inspection, exact current CLI identity verification, actual allowed/cross-scope-denied response operations, concurrent ID claims, existing-account recovery, real provisioning and hosted upload remain separate authorized operations. Do not infer live acceptance from the 41 tests, source assertions, browser fixture, compiler or HTTP health. Next PO decision: resolve exact remote identity/target without authentication workarounds, then authorize a bounded migration/live-acceptance batch if desired. No automatic pass advancement.

Skills actually used: using-superpowers and verification-before-completion. No implementation/design skill or redesign was needed for this read-only source review; native Windows computer-use instructions were inspected but no native-app automation was used. PO's explicit browser exception superseded the current default prohibition for this bounded check only.
