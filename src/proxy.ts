import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: no cookie → send to /login. The real check (session in the
// database, role) happens in each page and server action via src/lib/auth/dal.ts.
const SESSION_COOKIE = "wi_session";

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const url = new URL("/login", request.url);
  url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*"],
};
