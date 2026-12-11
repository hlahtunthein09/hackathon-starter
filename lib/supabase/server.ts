import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { RegistrationDatabase } from './registration-database';
import { requirePublicConfig } from "./config";

export async function createClient() {
  const { url, key } = requirePublicConfig();
  const store = await cookies();
  return createServerClient<RegistrationDatabase>(url, key, {
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values) store.set(name, value, options);
        } catch {
          // Server Components cannot write cookies; proxy handles refresh.
        }
      },
    },
  });
}
