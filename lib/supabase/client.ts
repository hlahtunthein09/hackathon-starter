import { createBrowserClient } from "@supabase/ssr";
import { requirePublicConfig } from "./config";

export function createClient() {
  const { url, key } = requirePublicConfig();
  return createBrowserClient(url, key);
}
