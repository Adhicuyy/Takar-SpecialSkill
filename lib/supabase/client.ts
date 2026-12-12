import { createBrowserClient } from "@supabase/ssr";

/** Membuat klien Supabase untuk komponen browser. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
