import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: no cookie → send to /login. The real check (session in the
// database, role) happens in each page and server action via src/lib/auth/dal.ts.
const SESSION_COOKIE = "wi_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login" || request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  // admins have their own sign-in page
  const url = new URL(pathname.startsWith("/admin") ? "/admin/login" : "/login", request.url);
  url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/studio/:path*"],
};
