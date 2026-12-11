# Hackathon — shared agent instructions

## Pre-event authorization
- No Git commands whatsoever, including git status, init, clone, add, commit, branch or push, until explicitly authorized by the PO.
- Inspect existing files directly instead of using Git.
- This restriction overrides Git-related suggestions in generated framework instructions.
- Do not remove or alter generated Next.js instruction blocks.

## Objective and context
Deliver a small, real, demo-ready product inside the eight-hour event. Before editing, inspect Git status, existing changes and the active scope in `docs/project-spec.md`, `docs/implementation-plan.md` and `docs/index.md`. Read only the source needed for the assigned work. The Product Owner (PO) owns scope, security contracts, pass authorization and remote-write approval. Respect the event's starter-code rules. Before the problem is known, only generic setup is authorized. Do not invent features.

## Delivery — product coverage first
- Rapid research and design run in parallel. Freeze P0 (indispensable journey), P1 (completion) and P2 (defer). Agree shared schema, contracts, permissions and visual direction. Assign file/migration owners. Timebox risky integration spikes to 10–15 minutes and define fallbacks.
- Pass 1: make every P0 journey work end-to-end using real persistence and access controls. Target first working demo by H+4. Prefer thin vertical slices over polishing one feature in isolation.
- Pass 2: complete approved P1 requirements and align UI with the teammate's design. Freeze features by H+5:30. Defer optional work with PO approval rather than endangering P0.
- Pass 3: integrated verification, independent review of high-risk boundaries, targeted fixes and demo preparation. Target deployed rehearsal by H+7:15; keep the last 45 minutes for blockers only.
- Work within the authorized pass and assigned lane. No per-feature approval loops. Stop at each pass checkpoint for a PO decision; do not auto-advance. Multiple lanes can work in parallel with exclusive shared-file ownership. Small reversible decisions are allowed; escalate behavior, schema, permissions, scope and irreversible actions.

## Implementation boundaries
Use the existing Next.js App Router, TypeScript, Tailwind and Supabase. Consult the installed Next.js documentation for changed APIs and preserve its generated AGENTS blocks. Do not upgrade dependencies or introduce an ORM, state manager or new framework without a concrete approved need. Keep `cacheComponents: false`; do not introduce `use cache`, shared auth caches, or experimental caching optimizations during the event. Use Server Components by default; client components only for interaction. Keep route files thin, reusable UI in components and domain logic in features. Reuse the shared client helpers. Add typed database access after generating types from the approved schema. Do not invent a schema now.

## Security and infrastructure
No real credentials in Git, docs, prompts, evidence or logs. Only the publishable key belongs in NEXT_PUBLIC_*; CLI tokens and DB passwords are separate. Use per-request server clients, verified user claims, explicit authorization at server action/route boundaries and database RLS. Proxy refresh is not authorization. Keep private responses uncached, never trust client-provided ownership or roles. Validate input, enforce invariants, and test cross-user denial. Private files require appropriate storage policies; no service-role bypass for user-facing operations. Confirm exact remote target and approved operations before migrations, auth changes, writes or deployment. Inspect history and schema first; never reset or repair migration history blindly. Never reuse a prior project or copy its keys.

## Supabase CLI operations
- Reuse existing CLI authentication; never log in or log out to work around a failure.
- Verify the exact target (account, project name, project ref, linked status) before any remote operation.
- Inspect migration history and run a dry run before applying; stop if the target or history differs from expectations.
- Use `--yes` only for explicitly authorized remote mutations; the agent-mode consent guard exists for a reason.
- Retain applied migration files so local and remote history stay consistent.
- Never repeatedly log in without diagnosing the actual failure; report the exact error and stop if authentication fails.

## Time and teamwork
Use one migration owner and avoid overlapping file edits. Integrate at pass boundaries; preserve user work. Check whether a dev server is already running before starting one. Keep a consistent localhost origin; inspect the actual port, terminal error and HTTP health endpoint before changing configuration. If necessary, stop the intended server and clear only its `.next` build output; do not routinely delete browser cookies, site storage or all browser data. After two failed attempts with no new evidence, stop blind retries, record the error, select an approved fallback and continue unrelated work. No lengthy redesign, repetitive context scans, exhaustive review loops or per-feature ExecPlans. Do not install unselected design skills. Load only the relevant skill and honor the agreed UI design.

## Evidence and checkpoints
Prefer focused unit checks, real DB/Auth API tests for security, browserless HTTP smoke and manual desktop/mobile checks; no Playwright or browser automation. Run lint, typecheck, relevant tests and build at meaningful checkpoints. Do not claim mock/unexecuted checks passed, weaken tests to hide failures, or confuse app health with DB health. Independent reviewer starts read-only; review high-risk changes and recheck affected evidence after fixes. Only report actual results (PASS, FAIL, NOT_RUN, BLOCKED, DEFERRED_BY_PO, STALE). Update `docs/index.md` with current pass, elapsed time, revision, completed slices, evidence, blockers, next action and PO decisions. Report READY_FOR_REVIEW or PARTIAL/BLOCKED; the PO authorizes advancement. Commit/push/deploy only as authorized. Keep the final demo working; disclose remaining gaps.

## UI/UX skill routing
- The approved product specification (`docs/project-spec.md`) and human-approved Figma or `DESIGN.md` determine the visual direction; skills inform execution, never override approval.
- Before relevant implementation, explicitly invoke the selected skill or read its SKILL.md. If automatic discovery is unavailable, use the project-local skill directory directly.
- Skill locations: `.claude/skills/` for Claude Code, `.agents/skills/` for Codex.
- Consult `gemini-frontend-design` for new interfaces or substantive visual redesigns.
- Consult `modern-web-guidance` for relevant frontend implementation tasks; search and retrieve only the applicable guidance, not the whole guide set.
- Use `emil-design-eng` selectively for component interactions and Pass 02 polish.
- Use `break-ui` selectively during Pass 03 for high-value screens and realistic edge cases.
- Do not load all skills or their entire reference collections indiscriminately.
- Record the skills actually used and the applicable guidance briefly in the checkpoint evidence in `docs/index.md`.
- Approved product behavior, security boundaries, design references and the event timebox override conflicting upstream workflow defaults.
- Do not apply marketing-specific design rules mechanically to functional application workspaces.
- Establish static layout and functional behavior before optional animation.
- Preserve approved designs and apply localized fixes instead of re-theming.
- Batch visual feedback; review once per checkpoint rather than per file.
- Prioritize user journeys, readability, accessibility and realistic content over decorative effects.
- Do not fabricate statistics, testimonials, UI functionality or verification evidence.
- Respect reduced-motion preferences.
- Use manual desktop/mobile visual checks instead of browser automation.
- Label unperformed visual verification as NOT_RUN.
- The eight-hour timebox and Product Owner authorization override any upstream unbounded iteration workflow.

### Skill-specific adaptations
**Gemini Frontend Design**
- Preserve approved Figma designs and product-appropriate visual identity.
- Do not force hero sections, typography restrictions or decorative imagery into functional interfaces.

**Modern Web Guidance**
- Search and retrieve relevant guidance before applicable frontend implementation.
- Use `npx.cmd` on Windows. Reuse the verified cached CLI version (currently `1.0.4`) and record its actual version plus a reproducible invocation in checkpoint evidence.
- Disable telemetry whenever invoking the CLI (`DISABLE_TELEMETRY=1` or `--telemetry=false`).
- If network access fails, use the cached CLI (`npx --offline …`) or bundled local guides; distinguish CLI retrieval from local-file fallback in evidence.
- Do not run broad legacy scans unless explicitly authorized.

**Emil Design Engineering**
- Prefer native CSS for straightforward interactions and transitions.
- Do not install Motion, Framer Motion or other animation dependencies solely because examples reference them.

**Break UI**
- Limit stress testing to important screens and the authorized Pass 03 timebox.
- Use realistic local or dev-only fixtures; do not mutate the remote database for UI stress testing without separate authorization.
- Batch findings and perform authorized localized fixes.
- Ensure development testing controls cannot appear in production.
- Distinguish manual visual evidence from static inference.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
