import assert from "node:assert/strict";
const base = process.argv[2] ?? "http://localhost:3000";
const health = await fetch(new URL("/api/health", base), { signal: AbortSignal.timeout(15000) });
assert.equal(health.status, 200);
assert.deepEqual(await health.json(), { status: "ok", scope: "app-only" });
const home = await fetch(new URL("/", base), { signal: AbortSignal.timeout(15000) });
assert.equal(home.status, 200);
assert.match(home.headers.get("content-type") ?? "", /text\/html/);
console.log("PASS: app-only health and home HTTP response. No Supabase/auth verification performed.");
