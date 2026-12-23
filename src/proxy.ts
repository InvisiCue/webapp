import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";

const PRIVATE = ["/account", "/dashboard", "/reset-password"];

/**
 * Runs before every signed-in page.
 * 1. Keeps the Supabase session cookie fresh.
 * 2. Sends signed-out visitors to the login page before any part of a private page is sent.
 *    The pages check again themselves, so this is a second lock, not the only one.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response; // accounts aren't switched on: the pages say so

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  let to: URL | null = null;
  if (!data.user && PRIVATE.some((p) => path === p || path.startsWith(`${p}/`))) {
    to = new URL("/login", request.url);
    if (path === "/reset-password") to.searchParams.set("error", "1");
    else to.searchParams.set("next", path + request.nextUrl.search);
  } else if (data.user && path === "/login") {
    to = new URL(safeNext(request.nextUrl.searchParams.get("next"), "/dashboard"), request.url);
  }
  if (!to) return response;
  const redirect = NextResponse.redirect(to);
  response.cookies.getAll().forEach((c) => redirect.cookies.set(c)); // keep any refreshed or cleared session
  return redirect;
}

export const config = {
  matcher: ["/account/:path*", "/dashboard/:path*", "/admin", "/login", "/reset-password", "/desktop/:path*", "/auth/:path*"],
};
