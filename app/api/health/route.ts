export function GET() {
  return Response.json({ status: "ok", scope: "app-only" }, {
    headers: { "Cache-Control": "no-store" },
  });
}
