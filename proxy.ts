import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function salinCookie(sumber: NextResponse, tujuan: NextResponse) {
  sumber.cookies.getAll().forEach((cookie) => {
    tujuan.cookies.set(cookie.name, cookie.value, cookie);
  });
}

/**
 * Memeriksa sesi Supabase pada setiap permintaan (Next.js 16 Proxy).
 * Halaman selain /masuk hanya dapat dibuka setelah login (PRD.md C2.3).
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (!user && pathname !== "/masuk") {
    const url = request.nextUrl.clone();
    url.pathname = "/masuk";
    const redirectResponse = NextResponse.redirect(url);
    salinCookie(supabaseResponse, redirectResponse);
    return redirectResponse;
  }

  if (user && pathname === "/masuk") {
    const url = request.nextUrl.clone();
    url.pathname = "/kasir";
    const redirectResponse = NextResponse.redirect(url);
    salinCookie(supabaseResponse, redirectResponse);
    return redirectResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
