export function parsePublicConfig(url?: string, key?: string) {
  if (!url && !key) return null;
  if (!url || !key || !key.startsWith("sb_publishable_") || key.length <= "sb_publishable_".length) {
    throw new Error("Configure Supabase URL and publishable key in .env.local.");
  }
  let parsed: URL;
  try { parsed = new URL(url); } catch { throw new Error("Invalid Supabase URL."); }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
  if ((parsed.protocol !== "https:" && !(local && parsed.protocol === "http:")) ||
      parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== "/") {
    throw new Error("Use the Supabase project base URL.");
  }
  return { url: parsed.origin, key };
}

export function getPublicConfig() {
  return parsePublicConfig(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export function requirePublicConfig() {
  const config = getPublicConfig();
  if (!config) throw new Error("Supabase is not configured.");
  return config;
}
