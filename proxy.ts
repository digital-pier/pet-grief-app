import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/session";

const publicRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];
// Open routes are accessible to both guests and signed-in users without redirect.
const openExactRoutes = ["/", "/terms", "/privacy", "/pricing"];
const openPrefixRoutes = ["/gift", "/give", "/auth/magic-link"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = matchesPrefix(pathname, publicRoutes);
  const isOpen =
    openExactRoutes.includes(pathname) || matchesPrefix(pathname, openPrefixRoutes);

  const sessionCookie = request.cookies.get("session")?.value;
  const session = await decrypt(sessionCookie);
  const isAuthenticated = !!session;

  if (!isAuthenticated && !isPublic && !isOpen) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isAuthenticated && isPublic) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
