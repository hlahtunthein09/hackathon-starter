# DESIGN.md — CampusFix visual contract

## Pass 03B approved refinement — 2026-12-11

PO accepted the functional checkpoint and independent audit, authorized FUNCTIONAL_FREEZE and this comprehensive UI pass on main. Deadline confirmed as 18:00 Thailand; implementation target 16:30–17:25, preserving deployment/rehearsal time. No new features or backend contracts.

- **Product:** Help the KBU community report campus problems, support reports and follow responsible staff through owner-confirmed resolution.
- **Character:** Approachable, dependable, clear.
- **World:** Campus common spaces and noticeboards; existing KBU logo and photographs, warm off-white surfaces and restrained orange.
- **Moments:** Useful report photography and a clearly attributed service update with actual progress.
- **Signature:** Distinct text-backed progress status alongside a single reporter-priority assessment; neither Stars nor priority imply verification.
- **Composition:** Fluid three-column shell capped at 1536px, 240px navigation, a readable central feed up to 800px and a 300px context rail. Below 1181px the shell uses two columns with 208px navigation; below 741px it retains one feed and accessible bottom destinations. Compact page title replaces duplicate route tabs. Reporting precedes compact Category/Sort controls; secondary filters use one native disclosure.
- **Type and controls:** Existing system font, 400 body / 500 labels / 600 headings, 13px minimum metadata, 4px spacing rhythm, 44px minimum primary targets. Native 20px radios inside generous labels; explicit accessible shortcut names. Quiet borders, purposeful icons, visible focus, short named-property CSS transitions and reduced-motion support.
- **Core screens:** Clear content/category/location/priority/photo/privacy sequence; unchanged submitted values and eligibility. Dedicated auth layout with existing identity, direct sign-in, prominent switching and approval guidance. Author/trust/context/content/progress/support/service response have separate visual roles. All allowedActions and confirmation payloads remain authoritative.
- **Loading:** Shared campus route-group layout with content-level loading, isolated from focused auth routes. No shared auth caching, no cacheComponents change. Verify identity/navigation refresh and no stale route content; retain existing server authorization at every data/action boundary.
- **Verification:** Existing check command and HTTP smoke, read-only role navigation, and PO-approved narrow localhost browser exception for six-size screenshots, keyboard and local fixtures only. No browser-driven hosted mutations. Stress fixtures remain dev-only and unavailable in production.

Execution sequence: shared foundation/shell/feed; cards/forms/auth; bounded loading and interaction checks; realistic local stress fixtures; final verification and finding dispositions in docs/index.md. One coherent implementation batch, no per-feature approval loops. Gemini, Modern Web Guidance, Emil, Break UI and installed Unslop inform execution within this contract. Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0.

Resume verification: the interrupted changes were recovered from the working tree, not inferred from the stale checkpoint. The PO explicitly renewed the narrow localhost browser-inspection exception in the resume conversation. Guest layouts were captured at all six required sizes; auth at 1440/390/320; local long-text, multilingual, image and reviewer-navigation fixtures at 1440/320. Input borders use `#8e8378` (3.71:1 against white). Shared priority controls retain 20px native radios, keyboard selection and edit preselection. Production guest navigation preserves the same shell. Full authenticated browser transitions and hosted writes are not claimed by this evidence. See `docs/pass03b-ui-checkpoint.md` for exact limits and finding dispositions.

## Pass 02 approved direction — 2026-12-11

PO's supplied social-feed screenshot and Pass 02 brief supersede the initial neutral contract below. The private v0 project was inaccessible; its screenshot is the reference. This is a campus community application, not a marketing page or dashboard.

- Desktop: three columns, 230px navigation, flexible central feed (up to 650px), 300px contextual sidebar; centered max shell 1376px. Hide context below 1181px. Below 741px use compact branding, readable single feed and fixed bottom navigation with safe-area spacing. Permission-aware compose and review links.
- Warm background `#f5f2ed`, white cards, strong dark foreground; orange `#c44719` informed by supplied university branding. Darker orange for selected navigation. Blue progress, green resolution, amber open always have accompanying text/icons.
- Existing Arial/system typography; headings 750–800 weight, body 15px desktop/14px mobile, metadata generally 13px. No new font dependency. Restrained 7–9px corners, thin warm borders, modest shadows.
- Existing Lucide icons with consistent emphasized navigation strokes, filled selected Star and active navigation. No sparkle motifs, fake notification dots, analytics or dead controls.
- Dynamic cards show trusted role, safe identity/anonymity, real status, category/location, actual support and staff response. Announcements have a restrained top accent. Confidential/moderation labels remain separate from issue status.
- Supplied campus photograph and university logo establish identity; five curated report images are explicitly illustrative. All community content is fictional. User-uploaded images use a separate private Storage path and are never substituted by curated assets.
- Mixed image ratios use intrinsic dimensions and `object-fit: contain`; image links allow closer inspection. Uploaded images bypass Next image optimization and use a no-store authorization route so optimized copies cannot outlive publication.
- Native dedicated compose/edit routes, labeled controls, native filter disclosure, explicit withdrawal/resolution confirmation. Pending buttons disable duplicate submission, errors receive focus, Star selection reflects actual persistence. Image preview/removal and a validating/uploading pending state.
- CSS hover/press transitions only, reduced-motion honored. Semantic forms, visible focus and keyboard access. Aim for 44px primary touch targets; manual desktop/mobile/keyboard validation remains NOT_RUN pending hands-on review.

Skills applied: Gemini Frontend Design for feed hierarchy/composition, Modern Web Guidance for grid/navigation/forms/images, Emil Design Engineering for press/pending/selected states. Break UI reserved for Pass 03. PO later supplied `https://github.com/YanNaingYan/V0_Design`; its CSS and CampusFix components informed localized gutter/alignment corrections, without importing mock behavior or dependencies. Template below retained as historical context, not current implementation authority.

## Historical Pass 01 minimum

Approved by PO in kickoff chat, 2026-12-11. Superseded for Pass 02 by the direction above.

- Responsive single-column social feed; desktop side navigation and mobile wrapping navigation.
- Existing system typography, neutral palette and Tailwind scales; no decorative imagery or animation.
- Text labels for trusted author role, category, anonymity, issue status and moderation visibility.
- Semantic native forms, clear errors and persistence feedback, visible keyboard focus, at least 44px action targets.
- Home, Relevant, My Posts, compose, sign in/register, account and independent review queue support the P0 journeys.
- Modern Web Guidance informs form semantics, autofill, validation after submission, focus on errors and accessible status announcements. Manual visual verification remains NOT_RUN.

## Original template (retained for later completion)

> Status: **UNFILLED TEMPLATE**. Every field below is a placeholder. The Product Owner (PO) fills and approves this document before any visual direction is implemented. Do not invent product-specific decisions here. Human-approved Figma files or an approved DESIGN.md override skill defaults.

## Fast-fill policy
- Before Pass 01, approve only the minimum design contract: primary user, P0 journey, product point of view, approved visual target, basic typography/colors, core layouts, responsive navigation and required UI states.
- Remaining details may be filled progressively as work proceeds.
- Do not block implementation on every TBD.
- Do not invent consequential product or visual decisions.
- Small reversible visual choices may follow the approved design target.

## Source responsibilities
- `docs/project-spec.md` governs product behavior, scope and permissions.
- The latest PO-approved Figma governs visual appearance and screen composition.
- `DESIGN.md` governs shared tokens, conventions and interaction states.
- Skills (`.claude/skills/`, `.agents/skills/`) provide supporting guidance only.
- Escalate substantive conflicts instead of silently changing approved designs.

## 1. Product point of view
- **Product:** _TBD_
- **Primary user and context:** _TBD (who uses it, where, on what device)_
- **The one thing the product must feel like:** _TBD (one sentence)_
- **P0 journey this design must serve:** _TBD (from docs/project-spec.md)_

## 2. Approved visual references
| Reference | Link / location | Approved by | What to take from it |
| --- | --- | --- | --- |
| Figma file | _TBD_ | _TBD_ | _TBD_ |
| Competitor / exemplar | _TBD_ | _TBD_ | _TBD_ |
| Screenshot / moodboard | _TBD_ | _TBD_ | _TBD_ |

_Out-of-scope references (explicitly rejected):_ _TBD or none_

## 3. Visual identity
- **Tone (3 adjectives):** _TBD_
- **Brand marks / logos:** _TBD (or: none — text wordmark only)_
- **Imagery style:** _TBD (none / photography / illustration / icons — source?)_
- **Deliberate constraints:** _TBD (e.g. no gradients, no stock photos)_

## 4. Color and typography
- **Palette:**
  | Token | Value | Usage |
  | --- | --- | --- |
  | background | _TBD_ | _TBD_ |
  | foreground / text | _TBD_ | _TBD_ |
  | accent / brand | _TBD_ | _TBD_ |
  | success / warning / danger | _TBD_ | _TBD_ |
  | border / muted | _TBD_ | _TBD_ |
- **Contrast requirement:** _TBD (default: WCAG AA for text)_
- **Typefaces (must be locally available or licensed):**
  | Role | Family | Weight(s) | Scale |
  | --- | --- | --- | --- |
  | display / heading | _TBD_ | _TBD_ | _TBD_ |
  | body | _TBD_ | _TBD_ | _TBD_ |
  | mono / data | _TBD_ | _TBD_ | _TBD_ |
- **Type scale and line-height:** _TBD (or: Tailwind defaults, unchanged)_

## 5. Spacing and layout
- **Spacing scale:** _TBD (or: Tailwind default scale, unchanged)_
- **Grid / max content width:** _TBD_
- **Page archetypes:** _TBD (e.g. single-column form, list + detail, dashboard)_
- **Density:** _TBD (comfortable / compact)_
- **Breakpoints:** _TBD (or: Tailwind defaults, unchanged)_

## 6. Components and interaction states
- **Approved component set:** _TBD (button, input, card, … — or: reuse existing `components/ui` as-is)_
- **Required states per interactive element:** _TBD (default, hover, focus-visible, active, disabled, loading, error)_
- **Focus style:** _TBD (must be visible and consistent)_
- **Forms:** _TBD (validation timing, error placement, submit behavior)_
- **Empty / loading / error patterns:** _TBD_
- **Icon set:** _TBD (lucide-react is installed — approved?)_

## 7. Responsive behavior
- **Mobile-first rules:** _TBD_
- **Behavior at each breakpoint:** _TBD (what collapses, reorders, hides)_
- **Touch targets:** _TBD (default: ≥ 44×44 px)_
- **Text scaling:** _TBD (must respect OS text scale)_

## 8. Motion and accessibility
- **Motion intent:** _TBD (none / subtle / expressive) — establish static layout and functional behavior first; animation is optional and last._
- **Approved transitions (property, duration, easing):** _TBD or none_
- **Reduced motion:** _TBD (default: honor `prefers-reduced-motion`)_
- **Accessibility floor:** _TBD (default: keyboard operable, visible focus, semantic HTML, AA contrast)_
- **Manual verification:** desktop and mobile checks by hand; browser automation is not used in this event. Unperformed visual checks are recorded as NOT_RUN.

## 9. Anti-slop constraints
- No invented statistics, testimonials, user counts, ratings, or logos.
- No fake functionality (dead buttons, pretend charts, placeholder data presented as real).
- No unverified claims of testing, security, or performance.
- No generic AI-typical styling (default gradient blobs, ornamental chrome) unless explicitly approved above.
- No decorative effects that block or obscure the P0 journey, readability, or accessibility.
- Realistic content only: believable names, counts, empty states, and edge cases.
- Preserve approved designs; apply localized fixes rather than re-theming.
- Batch visual feedback; one review pass per checkpoint.

---
_Approval: PO signature / date: _TBD_. Revision: 0._
