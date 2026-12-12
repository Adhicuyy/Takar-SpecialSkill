import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Membuat klien Supabase untuk Server Component, Route Handler, dan Server Action. */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Dipanggil dari Server Component; pembaruan cookie ditangani oleh proxy.ts
          }
        },
      },
    }
  );
}
