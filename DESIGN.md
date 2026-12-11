# DESIGN.md — CampusFix minimum visual contract

Approved by PO in kickoff chat, 2026-12-11. This minimum contract supersedes the unfilled placeholders below; broader visual identity remains unspecified.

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
