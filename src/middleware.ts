import { NextRequest, NextResponse } from "next/server";

// Sends visitors without a login cookie to /login, and logged-in visitors away from /login and /signup.
// (The backend still checks the token on every call; this just saves a trip.)
const PUBLIC_PAGES = ["/login", "/signup"];

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const hasLogin = req.cookies.has("pg_token");
  const isPublic = PUBLIC_PAGES.includes(pathname);

  if (!hasLogin && !isPublic) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  // "expired=1" means the backend refused the old token, so show the login page instead of looping.
  if (hasLogin && isPublic && !searchParams.has("expired")) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
