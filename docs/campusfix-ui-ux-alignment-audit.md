# CampusFix — Product alignment and Unslop UI/UX audit

**Date:** 11 December 2026, Thailand time\
**Report verification:** 16:10 Thailand time; approximately 40 minutes of audit and report preparation\
**Audited checkpoint:** `2fd00d429af31c37996f275dc99e0fb8e04d5bcb`, local `main`\
**Scope:** Independent, read-only product/UI audit; recommendations only\
**Disposition:** **READY_FOR_REVIEW — audit delivered; visual acceptance remains PARTIAL**

## 1. Executive summary and verdict

CampusFix substantially expresses the approved campus reporting product. It has real role-aware feeds, an authenticated composer, Stars, reporter priority, issue status, staff responses, owner controls and restricted review navigation. It is recognizably KBU, with the supplied logo, campus photograph, useful issue imagery and a social feed. The evidence does **not** support describing it as a generic dashboard or claiming its core interactions are missing.

The strongest problems are concentrated in presentation and navigation:

1. **Priority radios inherit text-input styling.** Their boxes are 44px tall and vary greatly in width; their circles and descriptions do not align. This affects both creation and owner editing.
2. **The default expanded filter form dominates the feed.** At 320 × 740, the first post begins below the fixed bottom navigation. On mobile, users initially see controls rather than campus reports.
3. **Tablet composer shortcuts lose their accessible labels.** Their text is hidden while the icon links remain, without `aria-label`; one measured target is only 19px wide.
4. **Navigation repeatedly replaces the whole application shell with loading text.** This was reproduced on return visits in development mode. It is a loading-boundary problem as well as a latency concern; production prefetch performance remains unverified.

Typography, duplicate navigation, generic copy and authentication layout also deserve a bounded polish pass. Preserve the product identity and the existing behavior. This is **light-to-moderate visual slop with specific usability defects**, not a reason to replace the design or introduce a new framework.

**No Critical defect was demonstrated in this audit.** That is not a fresh security certification: database writes, authorization attacks, persistence regressions and hosted tests were outside this audit. Historical Pass 03A evidence must retain its own provenance.

The recommended immediate batch is three small fixes: correct radio styling, simplify the default filter presentation, and name/size the tablet composer shortcuts. Address shell loading next if the PO allows the necessary verification time. Other refinements are secondary.

## 2. Exact target, authority and methods

| Item | Actual evidence |
|---|---|
| Workspace | `D:\Hackathon\hackathon-starter` |
| Repository | Local `.git/config` identifies `https://github.com/hlahtunthein09/hackathon-starter.git` |
| Branch/revision | `.git/HEAD` identifies `refs/heads/main`; that ref contains the exact requested `2fd00d429af31c37996f275dc99e0fb8e04d5bcb`; checked again during consolidation |
| Working tree limitation | No Git commands were used. A clean working tree or byte-for-byte equivalence to the commit was **not** asserted. Selected current source hashes are in [source-fingerprints.json](../audit-output/campusfix-2026-12-11/source-fingerprints.json). |
| Origin | `http://localhost:3000`; initially connection-refused. No listener was found on 3000. Started the existing `npm.cmd run dev -- --port 3000`; Next reported ready on that exact origin. |
| Runtime | Existing Next.js 16.5.1 development server; `cacheComponents: false` retained. No dependency/configuration change. |
| HTTP health | `/api/health` returned `{"status":"ok","scope":"app-only"}`. This proves app health only. Public feeds also rendered actual records. |
| Browser | Installed Playwright MCP, under the PO's explicit audit-only exception. No report, Star, flag, response, owner edit, withdrawal or review decision was submitted. |
| Sessions | Existing synthetic Student A, Teacher, Staff, Office and independent-reviewer accounts; separate isolated guest context. Credentials were used locally without printing their values or including them in evidence. |
| Permitted local interaction | Navigation, GET discovery, disclosure opening, keyboard checks, priority/category/privacy selection, local image preview/removal and temporary DOM-only wrapping probes. No account creation. |
| Local tooling | Ordinary shell and Node sandbox launch failed with `helper_unknown_error: setup refresh had errors`; approved read-only/outside-sandbox commands worked. |
| Output | This requested Markdown report in `docs`; screenshots/measurements in `audit-output/campusfix-2026-12-11`. Application source, dependencies, DB/Storage content, migrations and Auth settings were not edited. No commit, push or deployment. |

### Context actually consulted

- [AGENTS.md](../AGENTS.md), [research.md](research.md), [project-spec.md](project-spec.md), [implementation-plan.md](implementation-plan.md), [index.md](index.md), [pass-record.md](pass-record.md), and [DESIGN.md](../DESIGN.md). The latest execution contracts and priority extension take precedence over historical proposals and initial NOT_RUN entries.
- [Previous v0 audit](<C:/Users/User/Downloads/Telegram Desktop/audit-result.md>): a reference audit of a **different implementation**, never proof about this app.
- [Team PDF](<C:/Users/User/Documents/KBU campus fix UI bugs report.pdf>): **all four pages rendered and visually inspected**, including CampusFix and Facebook screenshots. Page 1 covers type/filter/guest/navigation/loading; page 2 authentication/composer; page 3 post hierarchy/icons; page 4 Facebook proportions and Save Post. Poppler emitted missing Symbol/ArialUnicode display-font warnings, but the rendered observations and screenshots were readable. `pdftotext` was unavailable; conclusions came from page inspection, not a claimed successful extraction.
- The user's later Threads screenshot: used for composer prominence, quiet chrome, clear author/content/action hierarchy and restraint. The live Threads URL could not be fetched by the web tool; **no live Threads interaction audit is claimed**. Facebook and Threads are composition references, not permission to import their branding, messaging, following, reactions or saving features.

### Skills and technical guidance

- **Unslop**, actual installed SKILL.md and `references/signs.md`: nine-pass audit, preserve the existing brand, no invented defects or features. Audit framework by **Damir Sokolovsky (@heydamir), CC BY 4.0**. No implementation, generated imagery or story video was requested or produced.
- **Modern Web Guidance**, cached CLI **1.0.4**, telemetry disabled. Reproducible invocation: `$env:DISABLE_TELEMETRY='1'; npx.cmd --offline modern-web-guidance@1.0.4 search 'accessible form controls' --skill-version 2026_12_03-43a3eefc`, followed by `retrieve 'form-factor-adaptation,accessible-error-announcement'`. Actual CLI retrieval succeeded. Applied to labels, target sizes, wrapping, focus and validation observations; no legacy scan.
- **PDF skill** for rendering and inspecting the supplied PDF; **verification-before-completion** for evidence checks; session workflow guidance from **using-superpowers**. No design-generation or implementation workflow was started.
- Context7 lookup failed with an invalid API key; it was not retried. Consulted installed Next documentation under `node_modules/next/dist/docs/app/`, specifically prefetching and loading conventions, and checked the official [Next.js prefetching guide](https://nextjs.org/docs/app/guides/prefetching).

### Evidence labels

**Reproduced in browser** = inspected current rendered behavior. **Source-confirmed** = code inspection, not a runtime/backend guarantee. **Historical reference only** = earlier report/pass evidence. **Design recommendation** = proposed change requiring the next PO decision. **Not reproduced** = prior allegation not observed here. **NOT_RUN/BLOCKED** = evidence unavailable or outside permission/timebox.

## 3. Product understanding and alignment

Research RF-01–07 describes fragmented forms, LINE and in-person reporting, difficult follow-up, mixed-topic communication and unclear routing. It is a firsthand PO account, not a representative survey or proof that official channels do not exist. CampusFix's useful promise is **helping campus issues reach the responsible people and making progress visible**.

| Evaluation lens | Required experience | Current assessment |
|---|---|---|
| Students and residents | Report a categorized, located issue; understand who sees it; support another issue; follow staff response and confirm resolution | Most UI capabilities are exposed. Composer control alignment and default feed density materially weaken the journey. |
| Teachers | Relevant announcements, own issues and permitted academic announcement publishing | Teacher Relevant Feed and announcement entry were inspected; role-specific publication options exist. Being a Teacher does not automatically imply service-response or confidential-review authority. |
| Staff/Office | Find assigned work, acknowledge/respond, publish permitted announcements | Matching Staff had two response disclosures in Relevant Feed, including acknowledgment and an existing-response option. Office had three relevant cards and no review navigation. Per-card relevance rationale could be clearer. |
| Independent reviewer | Separate queue, clear private states and permitted decisions | Review navigation and empty queue reproduced. Populated queue and decision comprehension **NOT_RUN** because no eligible current items were available and the audit could not create them. Source contains keep/hide and conditionally publish. |
| Guests | Understand the product, read public reports/notices, discover joining and why actions require sign-in | Public reading works; guest Stars are counts rather than misleading active buttons. The reminder is weak and the generic heading does not explain routing/progress. |
| Trust and privacy | Anonymous is not the same as confidential; trusted role is not self-selected; target audience is not private visibility | Composer and signup copy make important distinctions. Confidential/academic choices remove image intake locally. Actual backend denial/persistence remains historical evidence, not newly retested. |

### Frozen scope and distinctions to retain

- **P0:** identity, trusted roles, guest public reads, categorized/located reporting, anonymity/confidentiality, Home/Relevant/My Posts, Stars, acknowledgment/response, owner resolve/reopen, announcements and independent moderation.
- **Approved P1:** discovery, versioned title/body editing and withdrawal, required optional-image capability, responsive polish. The later approved **priority extension** adds Low/Medium/High reporter assessment and priority discovery/editing.
- **P2/outside scope:** general comments, messenger, notifications, AI moderation/translation, institutional identity verification, advanced analytics and similar extensions. **Save Post is a new proposal, not a missing requirement.**

| Concept | Meaning | UI rule |
|---|---|---|
| Priority | Reporter's assessment of urgency | Keep Low/Medium/High and the assessment explanation; no SLA, emergency dispatch or staff-verified urgency claim. |
| Status | Open / In Progress / Resolved | Keep separate from priority, moderation and popularity; owner confirms resolution/reopening. |
| Stars | Community support | Reversible member action and count; neither proof of accuracy nor an urgency score. |
| Moderation/visibility | Published, pending, hidden, confidential, withdrawn | Do not collapse into issue status or expose private review reasons publicly. |

## 4. Requirements-to-UI traceability

References below use the current specification's F01–F07 and approved extension, plus research PD-01–11. Runtime observations cover interface availability and local behavior only unless stated otherwise.

| Requirement/journey | Actual representation and evidence | Discoverability/comprehension/permissions | Assessment |
|---|---|---|---|
| Guest understands purpose and browses | `/`, `/announcements`; KBU identity, public cards, fictional-demo labels; E01–E06 | Public reading clear; routing/progress promise weak above the fold | Reproduced; MAN-03 |
| Guest joins/participates | Inline sign-in link; global Sign in points to `/account`, then another sign-in link; registration link on login | Count-only guest Stars correctly avoid pretending a write is available; two-step global sign-in is needless | Reproduced; MAN-06 |
| Real sign-in; protected role | Existing accounts successfully entered role-specific screens | Signup explains unapproved Student default and trusted provisioning; no privileged role picker | Reproduced UI/session entry; F01/backend historical |
| Create Post | Desktop sidebar button, feed composer and mobile plus; E07–E12 | Already implemented, including a social composer; broad “What's happening” copy and tablet unnamed shortcuts weaken it | Reproduced; MAN-07, UX-02 |
| Category/location routing | Grouped category select; dorm/university location options; required state changes | `uni-classroom` offered university locations and required a selection; academic location was optional | Reproduced local state; F02/F03 |
| Priority | Three described native radios; Medium default; create/edit and card text | Keyboard ArrowDown changed Low to Medium; High selectable; severe visual misalignment | Reproduced; UX-01 |
| Anonymous/confidential | Independent checkboxes and explanatory notice | Both can be selected; confidential explicitly never public; role remains visible with anonymity | Reproduced local state; no leakage test rerun |
| Attach/preview/remove | Labeled JPEG/PNG/WebP input, 3 MB label, preview and Remove image | Existing local PNG preview loaded and removal worked; image input absent for confidential and academic choices | Reproduced local state; upload/storage persistence NOT_RUN |
| Star support | Member `Support · n` / `Supported · n`, star icon, `aria-pressed`; guest plain count | Existing selected and unselected states inspected; not just a count for members | Reproduced presentation; toggle write deliberately NOT_RUN |
| Relevant Feed | Global navigation and duplicate central tab; explanation of role/own/assigned content | Staff/Office/Teacher screens inspected; generic explanation does not identify each card's matching reason | Reproduced; F03, MAN-04/08 |
| My Posts | Global nav and own feed | First inspected Student A page contained 12 withdrawn regression items; eligible public owner actions were found by searching Home | Reproduced; data/rehearsal limitation, not missing ownership feature |
| Owner edit/withdraw | Edit link and Withdraw disclosure on eligible public card; edit accepts priority/title/body | Edit route opened; three priority radios present; immutable routing/privacy explanation retained; no write | Reproduced; F07, UX-01 |
| Resolution/reopening | Confirm resolution for open owner issue; Reopen this issue for resolved owner issue | Reopen disclosure included explicit confirmation; no transition submitted | Reproduced; F05 |
| Assigned staff response | `Respond as assigned service` disclosure, action select, response textarea; E23 | Matching Staff sees acknowledgment; action appears below image/engagement and is easy to overlook | Reproduced; MAN-08 |
| Announcements | Teacher academic, Staff service, Office administrative; audience selector | Staff Service and Office Administrative inspected; teacher entry/form inspected; public-audience explanation and no priority | Reproduced/source-confirmed; F02/PD-08 |
| Reviewer queue/decisions | `/moderation`, separate permission-aware navigation | Empty queue reproduced; keep/hide/conditional publish and version field source-confirmed | Populated review, flags and confidential decision states NOT_RUN |
| Search/category/status/priority/type/group | GET form with URL state | Search found public owner examples; High + Highest Priority + Issues returned four cards | Reproduced; MAN-02 |
| Latest / Most Supported / Highest Priority | Sort select | Latest default; supported counts observed descending; priority-filtered query reflected selected values | Reproduced UI/read results; exhaustive sort/tie testing historical |
| Pagination/filter state | Older/Newer links and offset | `?sort=supported&offset=12` retained sort, returned four remaining posts, showed Newer posts | Reproduced |
| Dedicated Announcements normalization | Priority/Type controls absent; incompatible URL priority sort renders Latest | Four announcement cards; no priority/type controls | Reproduced; previous CF-01 is not an open defect |
| Empty/error/loading | Empty search and Clear filters; invalid-filter alert; root loading fallback | Empty/error text exists; invalid priority error mentions search/categories rather than priority; reviewer empty copy is generic | Reproduced; MAN-05 and low-priority copy refinement |

## 5. Team manual findings — independent revalidation

Severity is about user impact, not implementation effort. Delivery labels are recommendations to the PO, not authorization. Related fresh findings UX-01/02 are separated only because they need distinct, small code fixes; they must not be counted twice under MAN-07/09.

### MAN-01 — Typography and compressed wordmark

- **Medium · SHOULD_FIX_IF_TIME.** All roles; shell/feed/auth; desktop 1440/1280/1920, tablet 768 and mobile 390/320. References: RF-01/03, F03, approved DESIGN typography. **Reproduced in browser + Source-confirmed.**
- **Observed:** Wordmark 25px / 800 / 27.5px line-height / **−1.375px tracking**. H1 28px / 750 / 36.4px / −0.7px. Post title 19px / 750 / 26.6px / −0.475px. Author 14px / 750 / 21px. Body 15px / 26.25px desktop; 14px mobile. Mobile role/meta are **13px**, not the v0 report's 8–9px. Small uppercase campus/eyebrow labels add visual intensity.
- **Expected/impact:** Report content should lead and trust metadata remain readable. Heavy emphasis across wordmark, author, title, navigation and buttons flattens hierarchy. Existing heavy weights were explicitly approved in DESIGN; this is a proposed refinement, not an alleged violation of that contract.
- **Evidence/source:** E01, E05, E11; [measured desktop type](../audit-output/campusfix-2026-12-11/desktop-measurements.json); [globals.css:7](<D:/Hackathon/hackathon-starter/app/globals.css:7>), lines 12–15, 18, 24.
- **Localized recommendation/acceptance:** Keep the system font. Try wordmark 25px/600 with tracking −0.02em (−0.5px), H1 28px/600, title 19px/600, author/controls 600, body 400 and metadata 400–500. Use sentence case for non-brand eyebrows. Preserve metadata at least 13px here. Accept only after a 320/390/1440 comparison shows clear hierarchy without new wrapping or clipped labels; no font installation.

### MAN-02 — Excessive default filters

- **High · MUST_FIX_BEFORE_DEMO.** All feed users; `/`, `/relevant`, `/my-posts`; all six viewports, greatest impact at 320/390. References: RF-06/07, F03/F07 and approved priority discovery. **Reproduced in browser + Source-confirmed.**
- **Observed:** `<details open>` exposes Group, Category, Status, Priority, Type, Sort and Apply by default, below a separate search row. The filter grid is about **190px high on desktop** and **264px on mobile**. Guest first post starts at y=532px desktop, y=635px at 390, and y=706px at 320. Student first post starts at y=668px at 390 and y=717px at 320. At 320, bottom navigation starts around y=673px: no first-post content is visible initially.
- **Expected/impact:** A social feed must show campus content quickly. The useful discovery capabilities should remain available without resembling a large administrative query form.
- **Evidence/source:** E01–E12; [discovery-form.tsx:6](<D:/Hackathon/hackathon-starter/components/campusfix/discovery-form.tsx:6>); [globals.css:17](<D:/Hackathon/hackathon-starter/app/globals.css:17>), line 24.
- **Localized recommendation/acceptance:** Keep Category and Sort immediately visible; move Group, Status, Priority and Type behind one **More filters** disclosure, collapsed by default when no advanced state is active. Show an active-filter count or concise summary. Retain search and explicit submission. Preserve query names, GET semantics, selected values, all sorts and offset reset; pagination must retain filters. Dedicated Announcements must continue to omit incompatible controls. At 320 × 740, the initial view should show the composer/guest invitation and the first post's author and title above bottom navigation. No capability removal.

### MAN-03 — Guest participation reminder and product explanation

- **Medium · SHOULD_FIX_IF_TIME.** Guest; Home/Announcements; 1440, 390, 320. References: PD-01/02, RF-01/03/07. **Reproduced in browser; Design recommendation.**
- **Observed:** Plain sentence “Sign in to support an issue or share an update.” Only Sign in is linked. “Campus community,” the sidebar slogan and photograph slogan provide atmosphere but not a clear explanation of reporting, routing and progress. Guest issue cards correctly show passive support counts.
- **Expected/impact:** A visitor should understand the benefit and participation restriction without mistaking a Star count for an actionable button.
- **Evidence/source:** E01/E06; [feed.tsx:18](<D:/Hackathon/hackathon-starter/components/campusfix/feed.tsx:18>), [shell.tsx:17](<D:/Hackathon/hackathon-starter/components/campusfix/shell.tsx:17>), [context-sidebar.tsx:12](<D:/Hackathon/hackathon-starter/components/campusfix/context-sidebar.tsx:12>).
- **Localized recommendation/acceptance:** Use one compact invitation, e.g. **“Report campus issues. Follow the response.”** with a clear **Sign in to participate** action and quiet approval guidance. Avoid a hero, promotional badge or another large nested card. On mobile keep it roughly two lines plus its action. Guest cannot submit/support; registration and approval guidance remain truthful; public browsing stays unobstructed.

### MAN-04 — Duplicate navigation

- **Medium · SHOULD_FIX_IF_TIME.** All roles; feeds and review/My Posts wrappers; desktop/mobile. References: F03, PD-04. **Reproduced in browser + Source-confirmed.**
- **Observed:** Home, Relevant and Announcements appear both in the global navigation and central feed tabs. My Posts and Review queue still receive those same feed tabs, although none describes the current page. At 320, tabs form a horizontal scrolling strip with Announcements partly outside the visible area. This is contained scrolling, not page-wide overflow.
- **Expected/impact:** One coherent set of global destinations; in-feed controls should describe the current view. Repetition uses space and creates uncertainty about whether destinations differ.
- **Evidence/source:** E01/E06/E24; [navigation.tsx:7](<D:/Hackathon/hackathon-starter/components/campusfix/navigation.tsx:7>), [feed.tsx:17](<D:/Hackathon/hackathon-starter/components/campusfix/feed.tsx:17>).
- **Localized recommendation/acceptance:** Keep Home, Relevant, Announcements, My Posts, Account and permission-aware Review in the global sidebar/bottom navigation; remove the redundant central route tabs. Keep a clear current-page title and feed-specific Category/Sort controls. All routes remain reachable on desktop and mobile, active state remains explicit, guests see appropriate destinations, and Review remains easy to find for reviewers. Treat this as one coordinated shell/feed change, not independent removals.

### MAN-05 — Loading and perceived performance

- **High · SHOULD_FIX_IF_TIME**, with a bounded technical spike; visual fallback improvement is valuable, but private-data changes need regression time. All roles; Home/Relevant/Announcements; measured Student at 1440. References: F01/F03 and private no-store contract. **Reproduced in browser + Source-confirmed.**
- **Observed:** Six transitions, including return visits, each showed `.loading-page` while `.campus-shell` was absent. Fallback visibility lasted approximately **1.08–1.31 seconds**. A separate event-timed return navigation showed fallback at **167ms after click**, shell restored at **1168ms**, and a **1073ms RSC resource duration**. This is a development-mode observation, not a production benchmark.
- **Expected/impact:** Keep navigation and useful context stable while new feed data arrives. Replacing everything makes a repeat feed change feel like restarting the app.
- **Evidence/source:** [six-transition timings](../audit-output/campusfix-2026-12-11/navigation-six-transitions.json), [click-timed measurement](../audit-output/campusfix-2026-12-11/navigation-measurements.json); [app/loading.tsx:1](<D:/Hackathon/hackathon-starter/app/loading.tsx:1>), [app/layout.tsx:11](<D:/Hackathon/hackathon-starter/app/layout.tsx:11>), [feed.tsx:11](<D:/Hackathon/hackathon-starter/components/campusfix/feed.tsx:11>), [shell.tsx:11](<D:/Hackathon/hackathon-starter/components/campusfix/shell.tsx:11>), [context-sidebar.tsx:7](<D:/Hackathon/hackathon-starter/components/campusfix/context-sidebar.tsx:7>).
- **Localized recommendation/acceptance:** Give structural shell/navigation a stable rendering boundary and confine pending feedback to the changing feed/form region. Review sequential context/feed work and unnecessary contextual queries on auth/form routes. Retain verified per-request claims, no-store data access and mutation revalidation. Benchmark repeat navigation in production mode before changing prefetch policy. Accept when the shell remains visible through Home → Relevant → Announcements → Home, old results are not mislabeled as the new route, failures remain clear, and sign-out/role changes/private visibility still refresh correctly. **Do not add shared auth caches, `use cache`, experimental caching or optimistic fake success.** Section 9 separates these mechanisms.

### MAN-06 — Authentication experience

- **Medium · SHOULD_FIX_IF_TIME.** Guest; `/auth/login`, `/auth/sign-up`, `/account`; desktop 1440 and mobile 390. References: F01/PD-02 and approved unapproved-Student contract. **Reproduced in browser + Source-confirmed.**
- **Observed:** Sign-in/registration use the entire feed shell, including campus context/sidebar queries. The global guest Sign in link goes to `/account`, which asks the user to follow another sign-in link. Forms have real labels and correct username/current-password/new-password autocomplete. Registration has **no privileged role selector** and explains operator approval. Switching links are visually quiet. Invalid-email local state exposes native validity but no inline field message/`aria-describedby`; server-action errors have alert/focus handling in source.
- **Expected/impact:** A focused entry flow should explain how to participate, avoid an extra navigation, and make sign-in/register switching easy. Adding role selection would undermine the approved contract.
- **Evidence/source:** E21/E22; [navigation.tsx:9](<D:/Hackathon/hackathon-starter/components/campusfix/navigation.tsx:9>), [account/page.tsx:8](<D:/Hackathon/hackathon-starter/app/account/page.tsx:8>), [login/page.tsx:7](<D:/Hackathon/hackathon-starter/app/auth/login/page.tsx:7>), [sign-up/page.tsx:7](<D:/Hackathon/hackathon-starter/app/auth/sign-up/page.tsx:7>), [action-form.tsx:14](<D:/Hackathon/hackathon-starter/components/campusfix/action-form.tsx:14>).
- **Localized recommendation/acceptance:** Point guest Sign in directly to `/auth/login`. Give auth pages a focused KBU layout with a 440–480px form, Back to feed, explicit sign-in/register switch and concise approval explanation; omit feed context panels on those routes. Preserve native labels, validation, focusable server errors, session behavior and controlled Student signup. Do not add social login/recovery or privileged self-assignment. Successful registration/error feedback should remain visible and truthful; no new account was created in this audit.

### MAN-07 — Create Post discoverability and form flow

- **Medium discoverability concern; High radio defect is UX-01 below. SHOULD_FIX_IF_TIME for copy/flow; UX-01 is MUST_FIX.** Approved members; Home/Relevant/composer/edit; all six viewports. References: F02/F07, PD-03/05 and priority extension. **Partly not reproduced; Reproduced local form behavior.**
- **Observed:** The suggested social composer **already exists above Search** for approved members. A sidebar Create post button and 44px mobile plus also exist. Guests appropriately see sign-in instead. Mobile composer says “What's happening on campus?” rather than naming an issue report. The form has category/location dependencies, explicit priority definitions, independent anonymity/confidentiality, title/body limits and image controls. Priority appears before category and the actual report text, magnifying the broken controls. The broad safety notice occupies substantial mobile space but carries necessary restrictions.
- **Expected/impact:** Members should recognize the reporting action and complete the form naturally; users should not confuse a normal campus post with a report or assume anonymity equals confidentiality.
- **Evidence/source:** E07/E11/E13/E17/E19/E20; [feed.tsx:18](<D:/Hackathon/hackathon-starter/components/campusfix/feed.tsx:18>), [composer.tsx:20](<D:/Hackathon/hackathon-starter/components/campusfix/composer.tsx:20>), [shell.tsx:22](<D:/Hackathon/hackathon-starter/components/campusfix/shell.tsx:22>).
- **Localized recommendation/acceptance:** Keep the existing composer and make its prompt **Report an issue on campus**; preserve the authorized announcement shortcut. Fix UX-01/02, then group category/location, report content, reporter priority, privacy and attachment guidance in a readable sequence if PO approves that layout adjustment. Put detailed safety guidance near the fields it explains while retaining an unmistakable demo/privacy warning before submit. Accept category/location reset behavior, Medium default, all priority choices, anonymity/confidentiality explanation and preview/removal with no persistence-contract changes.

### MAN-08 — Post hierarchy, Stars and staff actions

- **Medium · SHOULD_FIX_IF_TIME.** Guest/member/owner/assigned responder; feed/detail; 1440, 390, 320. References: RF-03/07, F04/F05, priority extension. **Reproduced in browser + Source-confirmed.**
- **Observed:** Author/role/time/category share one header cluster; status sits at its edge. Location and priority are already separate from that cluster. Member Stars are real labeled buttons with selected states; guests see counts. Staff acknowledgment exists behind a disclosure below content/images. **Reported priority is rendered twice when a staff response exists**, including inside the “Service update” block; a resolved owner card had two labels.
- **Expected/impact:** Author/trust metadata, issue content, reported urgency, progress, engagement and official response need distinct roles. Repeating reporter priority inside a staff response can imply staff reassessed it, contrary to the approved extension. Staff actions are present but visually subordinate.
- **Evidence/source:** E23/E25; [owner-controls-measurements.json](../audit-output/campusfix-2026-12-11/owner-controls-measurements.json), [staff-controls-measurements.json](../audit-output/campusfix-2026-12-11/staff-controls-measurements.json); [post-card.tsx:16](<D:/Hackathon/hackathon-starter/components/campusfix/post-card.tsx:16>), lines 22, 30–40.
- **Localized recommendation/acceptance:** Keep author/role/time on the trust line; give category/location a quiet context line; keep status and a single **Reported priority** label separate. Remove the repeated priority from the response block. Preserve service author/time/content. Make **Acknowledge / Respond** conspicuous for matching responders near the action row; place secondary owner/reviewer actions in labeled disclosures. Keep Support text, count, selected state and accessible name. No action may appear merely from a client-selected role. Resolved/reopened, anonymous, announcement, confidential and owner states must remain distinguishable.

### MAN-09 — Iconography and AI-generated appearance

- **Low stylistic concern · DEFER broad icon restyling.** Tablet accessible-name defect UX-02 is **Medium · MUST_FIX**. All roles; shell/cards/right rail; desktop/mobile/tablet. References: PD-01, DESIGN. **Partly not reproduced; Source-confirmed.**
- **Observed:** Lucide is consistently used; no decorative emoji, sparkle tile, neon icon set or unrelated illustration was found. Navigation uses 21px/2.2 strokes; card/status/meta icons vary approximately 14–22px. Repeated orange category-icon tiles and bold labels make the chrome louder. The actual functional defect is hidden text on tablet composer links, not the mere use of line icons.
- **Expected/impact:** Icons should help identify destinations/actions rather than decorate every label. Replacing the entire set has little value before the deadline.
- **Evidence/source:** E01/E04/E23; [navigation.tsx:12](<D:/Hackathon/hackathon-starter/components/campusfix/navigation.tsx:12>), [context-sidebar.tsx:17](<D:/Hackathon/hackathon-starter/components/campusfix/context-sidebar.tsx:17>), [globals.css:20](<D:/Hackathon/hackathon-starter/app/globals.css:20>).
- **Localized recommendation/acceptance:** Retain Lucide, use consistent sizes within each role (navigation versus inline metadata), and quiet category tiles. Keep filled selected Stars and semantic status icons. Borrow Threads' restraint and Facebook's recognizable action grouping without their branding/features. Fix UX-02 first; do not force every icon to one size when navigation and metadata serve different functions.

### MAN-10 — Desktop whitespace and proportions

- **Low · DEFER shell-wide resizing.** All roles; desktop 1280/1440/1920 and tablet 768. References: DESIGN's approved three-column shell. **Whitespace reproduced; defect allegation not established.**
- **Observed:** At 1440 the feed is 650px, left navigation 230px and right rail 300px. At 1920 the main feed remains 650px, with outer whitespace increasing; the left rail begins around x=332px. At 1280 the feed is approximately 619px. At 768 the right rail is hidden and main width is about 463px. These largely follow the approved max-1376px shell. Vertical filters/navigation waste more useful space than the outer margins do.
- **Expected/impact:** Readable line length and clear information hierarchy matter more than filling every desktop pixel. Facebook/Threads screenshots use contextual wide layouts; they do not establish that this feed must stretch.
- **Evidence/source:** E01–E04; [desktop-measurements.json](../audit-output/campusfix-2026-12-11/desktop-measurements.json); [globals.css:12](<D:/Hackathon/hackathon-starter/app/globals.css:12>), lines 22–24.
- **Localized recommendation/acceptance:** Preserve the current feed width for this pass. Fix filter density and duplicate navigation first. If time remains, review tablet breakpoint/composer density rather than expanding post text on wide screens. Any shell-width change needs a 1280/1440/1920 comparison and explicit design approval; no horizontal overflow or overlong body lines.

### MAN-11 — Save Post proposal

- **Scope proposal, not a defect · DEFER.** Potentially useful for members revisiting unresolved issues or notices; no affected implementation page or failing viewport. References: frozen P0/P1/P2 scope. **Historical reference only + Design recommendation.**
- **Observed/expected:** Save Post is absent, as permitted by the current specification. My Posts and Star support serve different purposes; neither should silently become bookmarking.
- **Evidence/source:** Team PDF page 4; specification Outcome/scope and F04. There is no missing source implementation to fix under current authorization.
- **Acceptance for any future proposal:** PO-approved behavior, private per-user storage, permission-aware retrieval after hide/withdrawal, clear distinction from Stars and separate tests. Do not add it to Pass 03B or report its absence as failure.

### UX-01 — Oversized, misaligned priority radios (fresh; related to MAN-07)

- **High · MUST_FIX_BEFORE_DEMO.** Approved members/owners; `/posts/new`, `/posts/[id]/edit`; reproduced at all six sizes, stable narrow measurement at 320 × 740. Reference: approved priority extension. **Reproduced in browser + Source-confirmed.**
- **Observed:** The selector `input:not([type=checkbox]):not([type=hidden])` also matches radio inputs, applying width 100%, padding and minimum height 44px. In the stable 320 viewport (305px CSS document width), Low/Medium/High input boxes measured **162.8 / 111.9 / 150.5px wide, all 44px tall**. Their text starts at different x positions. Desktop sampled widths were roughly 219–295px. Keyboard selection still works; this is not a missing priority capability.
- **Expected/impact:** Small aligned native radios with readable adjacent definitions and generous **label** targets. Current circles dominate the form and make a simple three-way choice look broken.
- **Evidence/source:** E13/E19; [composer-320-measurements.json](../audit-output/campusfix-2026-12-11/composer-320-measurements.json); [globals.css:9](<D:/Hackathon/hackathon-starter/app/globals.css:9>), [priority-field.tsx:3](<D:/Hackathon/hackathon-starter/components/campusfix/priority-field.tsx:3>).
- **Localized recommendation/acceptance:** Exclude radio inputs from text-input styling. Give the radio a fixed 18–20px box, no inherited text padding, no flex shrink, and an 8–12px gap; align all label starts and retain a minimum 44px clickable label row. Keep the fieldset/legend, names/values, Medium default and arrow-key behavior. At 320 and 1440, all three labels align, wrap within the form and preserve the same submitted priority values; verify owner edit too.

### UX-02 — Tablet composer shortcuts are unnamed and narrow (fresh; related to MAN-07/09)

- **Medium · MUST_FIX_BEFORE_DEMO.** Approved members, especially publishers; Home/Relevant at **768 × 1024** (same source rule applies 741–1180px). References: F02 and DESIGN accessibility. **Reproduced in browser + Source-confirmed.**
- **Observed:** `.composer-action span { display:none }` hides the only text of Report an issue and Announcement links. Neither anchor has `aria-label`. The sampled Staff links had empty rendered text, no ARIA label, and targets **19 × 44px** and **31.8 × 44px**. The separate composer prompt still works, so the entire journey is not blocked.
- **Expected/impact:** A screen reader and a touch user must be able to identify and activate each distinct shortcut; an unlabeled icon is particularly ambiguous for announcement publishing.
- **Evidence/source:** Browser DOM measurement at 768; [feed.tsx:18](<D:/Hackathon/hackathon-starter/components/campusfix/feed.tsx:18>), [globals.css:23](<D:/Hackathon/hackathon-starter/app/globals.css:23>). Reproduce by signing in as Staff, setting 768px, and inspecting the two `.composer-action` links.
- **Localized recommendation/acceptance:** Keep visually hidden accessible text or add explicit accessible names when visual labels collapse; mark decorative SVGs hidden from assistive technology. Give each shortcut at least 44 × 44px without colliding with the prompt. Inspect the accessibility tree at 768 and 1024; both links must announce the correct action and retain the role guard. No new UI library needed.

## 6. Previous v0 Unslop report — revalidation

The v0 repository was **not** substituted for the actual application and was not cloned. Its report is historical reference evidence. Current findings below come from this workspace/browser.

| Historical v0 observation | Current application evidence | Disposition |
|---|---|---|
| Mobile role labels 8px and metadata 9px | Current mobile author role/meta/location rules are 13px; measured role/meta 13px | **Not reproduced.** Do not carry over the earlier readability defect. MAN-01 concerns weight/hierarchy instead. |
| Category selector duplicated inside a mobile filter sheet | Current UI has one expanded native disclosure with six selects; no such sheet/category duplication | **Not reproduced as described.** Current density is independently reproduced as MAN-02. |
| NEW badge on feeds | No NEW badge found in inspected current feeds/source | **Not reproduced.** Fictional demo label is truthful and should remain. |
| Repeated generic slogans | Current sidebar and campus-photo slogans remain; purpose headline is generic | **Reproduced independently**, MAN-03; preserve KBU identity. |
| Too much orange/tag/shadow emphasis | Orange appears in selected nav, tabs, actions, eyebrow, category tiles and announcement borders; shadows are small | **Partly reproduced**, MAN-01/03/09. Semantic colors and real brand orange are purposeful. |
| Heavy headings and tracked uppercase labels | Current measured weights 750/800; wordmark −1.375px tracking | **Reproduced independently**, MAN-01. |
| 45px navigation rows, 5px gaps | Current source uses minimum 50px rows, 14px vertical padding, 7px gap; not the same component metrics | **Historical numbers not reused.** Spacing polish is secondary. |
| No horizontal page overflow | Current Home guest/student samples at all six widths also fit the document; 320 feed tabs scroll internally | **Reproduced for sampled layouts**, not all possible content/devices. |
| Post entrances/modal transitions | Current loading fallback is static text; current CSS has short named color/transform transitions and reduced-motion override | **Historical motion implementation not present as described.** Do not invent animation cleanup work. |
| Useful real campus/report imagery | Current campus photograph and illustrative issue images support context; captions distinguish curated examples | **Preserve.** No generated hero or replacement imagery needed. |
| Focus/contrast not assessed | This audit checked sampled keyboard focus, disclosure/radio behavior, 30 text contrast samples and reduced motion | Earlier NOT_RUN superseded only for these bounded checks; no WCAG conformance claim. |

## 7. Fresh nine-pass Unslop assessment

These are audit passes, not completed implementation passes. References to “change” mean proposed future work.

| Pass | Observed evidence and assessment | Actionable recommendation / preserve |
|---|---|---|
| **1. Spacing** | Grid columns align; cards repeat consistently. Source has many 7/11/13/17/18/19/23px values, large navigation rows and the extreme priority-radio width mismatch. Filter block dominates vertical rhythm. | Prioritize UX-01 and MAN-02. Then normalize component gaps/padding toward 8/12/16/24px locally. Do not rewrite every spacing declaration or reduce touch targets to meet a desktop density ideal. |
| **2. Color** | Warm neutral background, white cards and KBU orange establish identity. No purple gradient, neon border or colored glow found. Accent repeats in chrome; priority/status colors have different meanings. | Quiet decorative orange category tiles and secondary slogans; retain the primary action/current selection, priority semantics and blue/green/amber status distinctions. Preserve the photograph's legibility overlay; it is not a decorative hue-gradient surface. |
| **3. Icons** | One existing Lucide family, no emoji icons. Nav 21px/2.2 stroke is heavier than inline metadata; category tiles repeat visual emphasis. Tablet hidden labels cause a real accessibility issue. | Fix UX-02. Keep purposeful icons and selected-Star fill. Normalize within component roles, not mechanically to one dimension everywhere. Do not install another icon library. |
| **4. Copy** | Generic campus slogans repeat; “What's happening on campus?” does not identify the report action. Safety/approval copy is honest. Empty reviewer queue uses generic search advice; invalid priority alert talks about search/category. | Use one campus-reporting/progress value statement and explicit reporting prompt. Preserve safety/approval facts while shortening placement. Later refine empty review copy to “No reports awaiting your review” when truly unfiltered, and make invalid-filter feedback identify the invalid field. No fabricated adoption/impact claims. |
| **5. Typography** | Measured 750–800 headings/authors/wordmark, negative tracking, uppercase eyebrows; body and 13px metadata are readable. | MAN-01: reduce routine weights, loosen wordmark tracking and remove small uppercase tracked labels selectively. Retain system font and current mobile metadata size. No wholesale typographic rebrand. |
| **6. Layout** | Approved three-column social shell works across widths; wide margins support a readable 650px feed. Duplicate routes and expanded filters crowd the first screen. Auth/form pages inherit an unrelated context rail. | MAN-02/04/06. Keep a feed-first composition and existing composer; focus auth layout. Preserve campus social identity rather than adding dashboard panels or a marketing hero. |
| **7. Details** | Cards use restrained 7–9px corners, small shadows and ordinary borders, not pill-everything styling. Many bordered controls accumulate in the filter area. Status text/icons, selected Stars, native disclosures and confirmations are strengths. Reporter priority repeats inside staff updates. | MAN-08 removes duplicate priority and improves action grouping. Expand small interaction hit areas; keep genuine state labels. Do not erase confidential/moderation information to make cards visually quieter. |
| **8. Visuals** | KBU and report photography are specific and useful. Curated photos are captioned illustrative; report images use intrinsic sizing/contain. No glossy blobs, holographic content or fake charts found. | Preserve supplied assets. Let an issue image plus a clear staff progress update be the memorable content. No AI image generation or decorative empty image slots are warranted. |
| **9. Motion** | No pulse, ping, shimmer, parallax or looping entrance found in relevant CSS. Feedback uses ~130–140ms color/transform transitions; reduced-motion emulation produced 0s transitions/no animation. The loading complaint is a whole-page replacement, not a gratuitous spinner animation. | Fix MAN-05's boundary behavior. Keep restrained feedback and reduced-motion support. Standardizing the few easing values is low priority; do not add Motion/Framer Motion. |

### Concrete signs found, and signs not found

- **Overweight type / compressed tracking:** wordmark, page titles, author lines — MAN-01.
- **Unbalanced vertical rhythm:** default discovery controls versus actual feed — MAN-02.
- **Generic repeated slogans:** shell footer and campus photograph — MAN-03.
- **Repeated destination controls:** sidebar/bottom nav and feed tabs — MAN-04.
- **Misallocated control space:** priority input boxes and unnamed compact composer actions — UX-01/02.
- **Competing metadata/provenance:** duplicate priority in Service update — MAN-08.
- **Not found:** decorative emoji, gradient wordmark, sparkles, fabricated analytics/testimonials, neon/glow surfaces, decorative bento charts, compulsory marketing hero, perpetual UI animation. Their absence is a successful existing decision.

## 8. Responsive and accessibility observations

### Viewport coverage

All six configured sizes were used for **Guest Home, Student Home and Student Create Post**. Home captures are viewport images; the first composer series is full-page, with an additional stable 320px viewport capture for boundary verification.

| Configured viewport | Home CSS document width | Main feed width, approximately | Guest / Student first-post y | Observation |
|---|---:|---:|---:|---|
| 1440 × 900 | 1425px | 650px | 532 / 567px | Three columns; composer present for member; discovery dominates upper half |
| 1280 × 800 | 1265px | 619px | 532 / 567px | Three columns fit; little initial post content below controls |
| 1920 × 1080 | 1905px | 650px | 532 / 567px | Same readable feed width; larger outer whitespace, not overflow |
| 768 × 1024 | 753px | 463px | 532 / 567px | Right rail hidden; left nav remains; unnamed composer icon shortcuts |
| 390 × 844 | 375px | 375px including padding | 635 / 668px | Fixed bottom nav begins ~777px; first card gets little space |
| 320 × 740 | 305px | 305px including padding | 706 / 717px | Bottom nav begins ~673px; first post initially below visible area; tabs scroll internally |

The roughly 15px difference comes from the observed desktop browser scrollbar. Configured viewport is not interchangeable with CSS content width. Full-page screenshot capture temporarily yielded different available widths in some composer measurements; therefore narrow containment conclusions use the stable [320px viewport measurement](../audit-output/campusfix-2026-12-11/composer-320-measurements.json), where document scrollWidth/clientWidth were both 305px and form/fieldset were about 284.8px. Do not treat the full-page capture's scrollbar/reflow edges as a separate clipping defect.

| Check | Result and limit |
|---|---|
| Horizontal page overflow | **PASS for sampled Home layouts** at all six sizes; Student Home likewise. Stable 320 composer document fit its CSS width. Internal feed-tab scroll at 320 is separate and reduces discoverability. |
| Long names/unbroken text | **PASS for one browser-local 320px probe**: deliberately long author, unbroken content and mixed-script text kept document scrollWidth=clientWidth=305px; article width ~284.8px. Content grew vertically. Reload removed the probe; no remote record was edited. |
| English/Burmese/Thai | Sample text rendered in local composer/title/body and wrapped without page overflow. Screenshot E20. This is **not** a full linguistic review, font-glyph audit, screen-reader test or Android/iOS test. Root `lang="en"`; multilingual content language handling remains a future accessibility consideration. |
| Touch targets | Main buttons/mobile plus are at least 44px; mobile nav rows are at least 48px in source. Search button measured 36px high, filter selects 40px, summary ~36px. Improve these toward the project's 44px target. Tablet composer shortcut widths are UX-02. Target-size observations do not alone establish a WCAG failure, whose exceptions/spacing require broader assessment. |
| Fixed nav | Main mobile padding-bottom is 110px and safe-area padding exists. No final-submit obstruction demonstrated. Mid-scroll content can pass behind the fixed bar; full sequential focus-obscuration testing is **NOT_RUN**. Dev-tool badge visible over Home is development chrome, not a production CampusFix control. |
| Focus and keyboard | First Tab reached Skip to content with a visible orange outline; filter disclosure toggled with Enter and retained focus styling. Native priority arrow navigation changed selection. Full keyboard traversal and assistive-technology testing **NOT_RUN**. |
| Accessible names | Native form labels and mobile Create post name exist. UX-02 found unnamed tablet composer shortcuts. Decorative SVG treatment is inconsistent but no broad icon rewrite is warranted. |
| Contrast sampling | 30 computed foreground/background text samples had minimum **4.91:1**; author role 5.06:1, metadata 4.98:1, body sample 10.81:1. [Raw samples](../audit-output/campusfix-2026-12-11/contrast-samples.json). This excludes many states, placeholders, photo text and non-text contrast; **no WCAG conformance claim**. |
| Form validation | Native required/type/length constraints present. Invalid-email local state had `typeMismatch=true`; inline field-specific ARIA/error linking absent. Server action error alert/focus and success status are source-confirmed. No invalid credential attempt or new registration was needed for this audit. |
| Images | Local attachment preview loaded, removal worked, privacy/category changes removed image input. Public issue imagery and full-image links exist. Actual upload encoding/storage/authorization not retested. |
| Disclosures/dialogs | Native filter, owner confirmation and staff response disclosures opened; priority and select state changed locally. Current composer/auth are routes, not dialogs; no modal-containment defect invented. Native confirmation state was inspected without submitting. |
| Empty/error/loading | Empty search and invalid-filter alert reproduced; empty reviewer queue inspected; root loading disappearance reproduced. Real backend outage reproduction **NOT_RUN**; the PDF's transient unavailable-feed screenshot was not reproduced on this healthy session. |
| Reduced motion | **PASS for sampled controls:** emulation matched reduce, transitions became 0s and animations none. [Measurement](../audit-output/campusfix-2026-12-11/accessibility-measurements.json). No wider OS/browser claim. |

## 9. Loading and navigation analysis

| Mechanism | What this audit established | What it does not establish |
|---|---|---|
| Initial load | Origin was stopped, then existing dev server started and pages rendered | A controlled cold-load/LCP benchmark was **NOT_RUN**; compilation and startup must not be compared directly with repeat navigation |
| Repeat navigation | Six Home/Relevant/Announcements transitions included return visits; each removed the shell during loading | Not a production result or evidence of a permanent server outage |
| Route fallback | `app/loading.tsx` renders only loading heading/paragraph. Root layout contains HTML/body; Shell is rendered inside each page/component tree | Plain loading copy alone is not an animated loading defect |
| Router cache/prefetch | Browser recorded RSC fetches on repeat navigation. Existing links use ordinary `Link` behavior | No proof that production prefetch is broken. Official/installed Next docs state automatic prefetch runs in production; dev mode cannot settle its benefit. [Next documentation](https://nextjs.org/docs/app/guides/prefetching) |
| Server work | Feed awaits context then discovery; Shell calls context again; ContextSidebar requests supported issues and announcements even on auth/form pages and when CSS hides the rail | Actual per-RPC timings, deduplication and backend query count were **not instrumented**; these are source-visible optimization candidates, not measured attribution |
| Private fetching | Shared server helper sets `cache: 'no-store'`; `cacheComponents:false` is explicit | No recommendation to cache per-user DTOs across users or bypass claims/authorization |
| Mutation feedback | ActionForm disables pending buttons, reports errors/success; actions revalidate affected routes after persistence | No optimistic Star/count/status mutation is implemented or tested here. Optimistic UI is feedback strategy, not a synonym for route caching |
| GET filtering | Native form navigation preserves shareable URLs; pagination retained `sort=supported` with `offset=12` | Changing to client navigation/auto-apply is optional behavior work, not necessary to make filters usable |

Measured six-transition RSC durations were roughly **1.07–1.34s**. The accompanying ~2.9–3.3s action-wrapper totals include automation/actionability overhead and **must not be reported as pure click-to-render latency**. The separate event-timed sample measured shell restoration at ~1.17s after the actual click. It is one sample, not a percentile or performance SLA.

Recommended order: preserve structural shell during pending navigation; remove unrelated auth-page context work if implementing focused auth; inspect request-local duplicated work; then measure a production build. Do not add cross-request auth memoization, experimental stale-time tuning, Cache Components, a new state manager or optimistic writes to address this presentation issue. Any shell refactor must verify correct identity/navigation on sign-in, sign-out and account changes, and recheck affected private-data behavior.

## 10. Screenshot and measurement evidence

All paths below point to actual current-app captures unless explicitly labeled reference or local probe. Browser capture uses CSS scale. Some full-page captures include the fixed mobile navigation midway down the image; that records its viewport-fixed position, not a second navigation component. No confidential report content or credential values are included.

### Required viewport series

| Configured viewport | Guest Home `/` | Student Home `/` | Student Create Post `/posts/new` |
|---|---|---|---|
| 1440 × 900 | [E01](../audit-output/campusfix-2026-12-11/guest-home-1440.png) | [E07](../audit-output/campusfix-2026-12-11/student-home-1440.png) | [E13 — full page](../audit-output/campusfix-2026-12-11/student-composer-1440.png) |
| 1280 × 800 | [E02](../audit-output/campusfix-2026-12-11/guest-home-1280.png) | [E08](../audit-output/campusfix-2026-12-11/student-home-1280.png) | [E14 — full page](../audit-output/campusfix-2026-12-11/student-composer-1280.png) |
| 1920 × 1080 | [E03](../audit-output/campusfix-2026-12-11/guest-home-1920.png) | [E09](../audit-output/campusfix-2026-12-11/student-home-1920.png) | [E15 — full page](../audit-output/campusfix-2026-12-11/student-composer-1920.png) |
| 768 × 1024 | [E04](../audit-output/campusfix-2026-12-11/guest-home-768.png) | [E10](../audit-output/campusfix-2026-12-11/student-home-768.png) | [E16 — full page](../audit-output/campusfix-2026-12-11/student-composer-768.png) |
| 390 × 844 | [E05](../audit-output/campusfix-2026-12-11/guest-home-390.png) | [E11](../audit-output/campusfix-2026-12-11/student-home-390.png) | [E17 — full page](../audit-output/campusfix-2026-12-11/student-composer-390.png) |
| 320 × 740 | [E06](../audit-output/campusfix-2026-12-11/guest-home-320.png) | [E12](../audit-output/campusfix-2026-12-11/student-home-320.png) | [E18 — full page](../audit-output/campusfix-2026-12-11/student-composer-320.png) |

### Focused evidence

| ID | Role, route, configured viewport | Capture / purpose |
|---|---|---|
| E19 | Student, `/posts/new`, 320 × 740 | [Stable viewport capture](../audit-output/campusfix-2026-12-11/composer-320-viewport.png): priority alignment, proper document width |
| E20 | Student, `/posts/new`, 320 × 740 | [Local draft only](../audit-output/campusfix-2026-12-11/composer-local-language-320.png): English/Burmese/Thai and visible textarea focus; never submitted |
| E21 | Guest, `/auth/login`, 1440 × 900 | [Sign-in layout](../audit-output/campusfix-2026-12-11/guest-login-1440.png); captured before credential entry. Some image assets were still loading; missing-logo diagnosis is not inferred. |
| E22 | Guest, `/auth/sign-up`, 390 × 844 | [Registration](../audit-output/campusfix-2026-12-11/guest-register-390.png): field labels, approval explanation, no privileged role selector |
| E23 | Assigned Staff, `/relevant`, 1440 × 900 | [Public report element capture](../audit-output/campusfix-2026-12-11/staff-response-card.png): actual selected Support state and opened acknowledgment form; no submission |
| E24 | Teacher, `/relevant`, 1440 × 900 | [Relevant Feed](../audit-output/campusfix-2026-12-11/teacher-relevant-1440.png): existing report/announcement composer and duplicate navigation |
| E25 | Student, `/?priority=high&sort=priority&type=issue`, 1440 × 900 | [Filtered feed](../audit-output/campusfix-2026-12-11/student-priority-filter-1440.png): actual High filter and selected support state |
| E26 | Student, `/?q=campusfix-no-match-zzzz`, 1440 × 900 | [Empty search](../audit-output/campusfix-2026-12-11/student-empty-1440.png) |
| E27 | Guest, `/`, 320 × 740 | [Browser-local long-content probe](../audit-output/campusfix-2026-12-11/guest-local-wrap-320.png), explicitly not real report content; removed by reload |
| E28 | Independent reviewer, `/moderation`, 768 × 1024 | [DOM measurement](../audit-output/campusfix-2026-12-11/reviewer-queue-measurements.json); empty queue. Screenshot attempt timed out; no nonexistent capture linked. |

Supporting measurements: [desktop typography/layout](../audit-output/campusfix-2026-12-11/desktop-measurements.json), [narrow composer](../audit-output/campusfix-2026-12-11/composer-320-measurements.json), [owner controls](../audit-output/campusfix-2026-12-11/owner-controls-measurements.json), [staff controls](../audit-output/campusfix-2026-12-11/staff-controls-measurements.json), [Announcements normalization](../audit-output/campusfix-2026-12-11/announcements-measurements.json), [contrast samples](../audit-output/campusfix-2026-12-11/contrast-samples.json), [reduced motion](../audit-output/campusfix-2026-12-11/accessibility-measurements.json), [navigation samples](../audit-output/campusfix-2026-12-11/navigation-six-transitions.json), [click-timed navigation](../audit-output/campusfix-2026-12-11/navigation-measurements.json).

Historical team-reference pages, **not current-app defect proof**: [PDF page 1](../audit-output/campusfix-2026-12-11/team-report-page-1.png), [page 2](../audit-output/campusfix-2026-12-11/team-report-page-2.png), [page 3](../audit-output/campusfix-2026-12-11/team-report-page-3.png), [page 4](../audit-output/campusfix-2026-12-11/team-report-page-4.png). The latter includes supplied Facebook screenshots; no personal details from those screenshots are transcribed into this report.

Intermittent screenshot timeouts occurred in the first browser tab after extended interaction. Browser DOM/navigation remained responsive. A fresh tab restored capture, allowing a stable composer viewport and the Staff response card. Some role states consequently have measured/source evidence rather than screenshots. No failed screenshot is counted as visual evidence.

Final artifact verification: all linked local files exist; 31 PNGs are present (27 current-app/probe captures and four supplied-PDF page renders); all 11 MAN IDs are included; exact demo password/email scan found zero matches in the report and textual evidence; selected application source hashes were unchanged after report authoring; local main still identifies the requested revision. This check does not extend to OCR of user-supplied reference screenshots or claim a full repository security scan.

## 11. Prioritized consolidated implementation checklist

This is a proposed execution handoff, **not completed work**. Findings with overlapping causes are grouped so a coding agent does not perform duplicate redesigns.

| Priority/disposition | Concrete work and owner boundary | Acceptance evidence required |
|---|---|---|
| **MUST_FIX — UX-01** | Single frontend owner changes `app/globals.css` radio exclusion/sizing; preserve `PriorityField` name/value/legend and default. Reuse for compose and owner edit. | Desktop and 320px radios/labels align; all choices and arrow-key navigation work; Medium default and owner preselection unchanged. No DB/schema change. |
| **MUST_FIX — MAN-02** | Same frontend owner changes `discovery-form.tsx` and local responsive styles: Category/Sort visible; advanced filters in one collapsed disclosure with active-state summary. | Guest/member first post title visible above bottom nav at 320/390; all existing filters work and retain URL state; new filter submission resets offset; pagination retains state; dedicated Announcements still normalizes priority/type. |
| **MUST_FIX — UX-02** | Add accessible names/visually hidden text and ≥44px hit boxes to compact composer links; keep role condition. | Accessibility snapshot names both applicable actions at 768/1024; no clipped prompt; member report action and publisher announcement action go to existing routes. |
| **SHOULD_FIX — MAN-05** | One bounded shell/loading investigation; adjust structural/loading boundaries and inspect redundant per-request work, without caching user data. Stop after 10 minutes if safe scope is unclear; keep existing behavior and record the remaining limitation. | Stable navigation during repeat feed transitions; measured dev and production results labeled separately; errors and auth changes do not leave stale private content. Run affected authorization verification only under the existing/renewed PO-approved test scope. |
| **SHOULD_FIX — MAN-08** | Remove duplicate reporter priority from the Service update block; group response/owner controls without altering `allowedActions` or submission payloads. | One reported-priority label per issue card; service authorship/time still clear; matching Staff sees response, owner sees lifecycle controls, guest sees counts. Never submit test mutations without remote authorization. |
| **SHOULD_FIX — MAN-01/03/04** | One coordinated visual pass: reduce routine font weights/tracking, use specific participation copy, and remove central duplicate route tabs while preserving global destinations. | 320/390/768/1440 comparison; role labels/readability retained; Review/My Posts easy to discover; no new brand, font or imagery. |
| **SHOULD_FIX — MAN-06** | Direct guest Sign in to login; focused auth layout if time permits, preserving existing forms/actions. | Clear login/register switch, approval/trusted-role explanation, correct autocomplete and focused errors. No privileged role picker or new auth methods. |
| **DEFER — MAN-09/10/11** | Broad icon redesign, shell-width rework and Save Post. Also defer generated imagery, a new timeline/comments system and motion embellishment. | Requires a later PO-approved scope; absence is not a current defect. |

After authorized source changes, run the project's existing lint/typecheck/relevant tests/build at the checkpoint and browserless HTTP smoke against the actual origin. Recheck the affected rendered states, selected Star state, member/guest navigation, priority forms and privacy explanations. CSS-only fixes do not need tests that merely mirror CSS declarations. If loading/auth/data boundaries change, do not rely solely on screenshots or historic backend PASS results. No remote write suite should be run without the PO's exact authorization.

For a demo rehearsal, use a known eligible curated owner issue or appropriate search. Student A's first My Posts page currently contains withdrawn regression history; this can distract from owner actions. **Do not delete that history, mutate records or change default visibility as an audit cleanup.** Any data/behavior adjustment is a separate PO decision.

## 12. Recommended design direction and elements to preserve

The following direction is proposed for the bounded polish pass, derived from the product and existing approved brand:

- **Product:** A KBU community feed where people report campus issues, reach responsible participants and follow progress.
- **Character:** Practical, neighborly, accountable.
- **World:** Shared campus rooms, facilities and noticeboards; warm neutral surfaces and restrained KBU orange.
- **Moments:** A useful report photograph and a clearly attributed service response/status update.
- **Signature:** A consistent issue-status label attached to a visible report-to-response progression.

Preserve the CampusFix name, KBU mark/photograph, recognizable warm palette, existing system font, social-feed proportions, supplied illustrative issue images and honest fictional-demo captions. Preserve typed roles/anonymity, distinct priority/status/Stars, restricted confidential handling, real support state, author-only lifecycle controls and explicit confirmations.

Use the supplied Threads screenshot to reduce ornamental chrome and make content/action hierarchy easier to scan. Use the Facebook screenshots for a prominent composer, stable global navigation and balanced feed/context placement. Neither reference justifies copying its visual identity, adding social features, dropping report metadata or changing the approved confidentiality contract. CampusFix should still be identifiable if the logo is hidden because its content explains **campus issue → responsible service → visible progress**.

No image prompt was written: this application already has appropriate product-world photography and does not need generated artwork.

## 13. Limitations and unverified checks

| Status | Check / limitation |
|---|---|
| **PASS — bounded audit evidence** | Exact local HEAD/ref/origin checked; app HTTP health; public and authenticated screens rendered; Home/composer six-size coverage; actual local form controls, search/filters/pagination, role entry, sampled keyboard/contrast/reduced-motion checks described above. |
| **Historical reference only** | Latest pass record reports priority suite 5/5, affected Pass 02 groups 10/10, P0 groups 13/13, native tests 17/17, lint/typecheck/build/HTTP and catalog/security checks. Those supersede initial project NOT_RUN entries **for that checkpoint**, but were not rerun by this audit. |
| **NOT_RUN by audit scope** | Report creation, Star toggling, response persistence, resolve/reopen, edits/withdrawal, moderation writes, actual upload processing/storage access, new signup and backend cross-user denial. Rendering controls does not reverify any of these. |
| **NOT_RUN** | Populated independent review queue, pending academic/flagged/confidential item interaction and reviewer decision errors: current queue was empty; audit cannot manufacture remote fixtures. Source permission gates/decision fields were inspected. |
| **NOT_RUN** | Production-mode prefetch/Router Cache benchmark, controlled cold load, full Core Web Vitals, per-RPC attribution, hosted deployment/auth/upload behavior and real outage recovery. |
| **NOT_RUN** | Full screen-reader audit, every control's contrast/state/target spacing, full sequential keyboard traversal, zoom/OS text scale, physical mobile keyboard/safe-area behavior, all browsers and complete multilingual typography. No WCAG conformance or production-readiness claim. |
| **BLOCKED tool attempt, recovered partially** | Ordinary sandbox launch; Context7 invalid key; intermittent initial-tab screenshots; live Threads web retrieval. Local reads, installed docs, supplied screenshot, fresh-tab captures and DOM measurements supplied alternatives. |
| **NOT_RUN / no claim** | Git status/diff, remote branch verification, commit equality for every working-tree file. No Git commands were used; current source fingerprints and exact local ref identify the audited material. |
| **No authorization implied** | Pass 03B implementation, remote writes, deployment and new scope remain PO decisions. This report does not mark product visual acceptance complete or advance the pass. |

The local development server started for the audit remains on the intended port 3000. Browser-local probes were discarded/reloaded. Only the requested audit report and evidence were authored; no application fixes are bundled with the recommendations. No `docs/index.md` status was rewritten to imply that a new implementation pass occurred.

## 14. Proposed Pass 03B scope — stop for PO review

**Proposed budget: 30 minutes, one frontend owner, one batch review.** Protect the remaining deployment/rehearsal/submission buffer before 17:00 Thailand time; do not expand scope to fill the budget.

1. **First 12 minutes:** UX-01 priority controls, UX-02 accessible tablet shortcuts, MAN-02 progressive filter disclosure. These are the recommended minimum demo batch.
2. **Next 8 minutes, only if the minimum batch is verified:** remove duplicated priority in service updates; reduce excessive type emphasis; direct guest Sign in to login. Choose only localized changes that can be completed and checked. Full auth-layout or navigation restructuring may be deferred if they exceed the remaining time.
3. **Final 10 minutes:** lint/typecheck/relevant existing checks/build as feasible for the authorized changes, HTTP smoke, desktop/mobile/tablet review of the changed journeys and a concise evidence checkpoint. Report actual failures/NOT_RUN without concealing them. Loading-boundary work is a separate optional 10-minute spike **within a PO-adjusted budget**, not an automatic add-on.

**Excluded:** migrations, database content cleanup, new accounts/roles, new packages, shared/private caching changes, Save Post, messaging/comments, rebranding, new imagery, deployment and automatic pass advancement.

**Exit:** return **READY_FOR_REVIEW** or **PARTIAL/BLOCKED**, with changed files, actual check results and remaining gaps. PO decides acceptance and any next action. **This audit stops here; none of the proposed Pass 03B changes has been implemented.**
