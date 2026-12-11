# Hackathon Starter
Generic pre-event scaffold only; check competition rules before use. No domain functionality, database schema or auth flow is included. Design skills will be selected separately.

## Windows / PowerShell
Use Node 22.13+ (or a newer supported LTS version) and npm. Extract to a new folder, open it in VS Code, then:

```powershell
node -v
npm -v
npm install
npm run check
npm run dev
```

Open http://localhost:3000. From a second terminal, run `npm run test:smoke`. If a server is already running, verify the actual port and pass its base URL to the smoke command. `npm run check` performs lint, type generation/typecheck, unit tests and production build. Stop and diagnose the exact failing command rather than force-installing incompatible packages. The starter is intended to run without Supabase keys until the next stage. Health only checks the app.

Commit package-lock.json after successful verification; team members use `npm ci`. Do not commit .env.local. Use `Copy-Item .env.example .env.local` only if the file does not already exist; fill the new dedicated Supabase project's public URL/key during the next stage. CLI login/link/remote checks are not performed by this starter. Do not reuse a project or its credentials. See `supabase/README.md`.

## Localhost and session troubleshooting
- `cacheComponents: false` is intentional; do not enable it or add `use cache` during the event. User-scoped Supabase server requests use `no-store`, and the session-refresh proxy sends private/no-store headers when configured. This does not disable every browser or Next.js cache.
- Use one origin (`http://localhost:3000`) consistently. `127.0.0.1` and `localhost` have separate browser cookies; another app on localhost can also share host cookies across ports. Use separate browser profiles if testing different apps.
- If localhost does not load, first read the terminal error, check `Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue` and test `/api/health`. Do not launch a second server blindly. Stop only the intended server with Ctrl+C before restarting. If build artifacts are suspected, run `Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue` from this repo after stopping its server. Try Ctrl+F5 in the browser; avoid clearing cookies/site data unless diagnosis requires it.
- A browser session may still expire legitimately. Browser Auth cookies are separate from Supabase CLI credentials; clearing browser cookies is not a fix for CLI login failures. A healthy scaffold does not prove Supabase sessions work; verify those in the next stage.

## Design and stack decisions
Next.js 16, React 19, TypeScript, npm, Tailwind v3 (as in the prior successful NoteShare setup), ESLint matching Next, Supabase SSR, Lucide, Zod and small class utilities. Exact prior lockfile versions are used where possible; matched ESLint config and Tailwind v3-compatible tailwind-merge are deliberate changes. Package resolution must be verified locally. No TanStack Query, form framework, global state store, full UI library, ORM, browser automation, or extra agents by default. Add only if the approved product requires them. Keep styles neutral until teammate design and skill decisions arrive.

`AGENTS.md` is shared governance; Claude imports it via `CLAUDE.md`. `docs/` holds the single product spec, plan and live index. See official Next.js installation/ESLint and Supabase SSR guides for API conventions. If Next generates its own instruction blocks, retain them.
