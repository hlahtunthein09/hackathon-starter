import { createBrowserClient } from "@supabase/ssr";
import { requirePublicConfig } from "./config";
import type { Database } from './database.types';

export function createClient() {
  const { url, key } = requirePublicConfig();
  return createBrowserClient<Database>(url, key);
}
