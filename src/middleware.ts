import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "lowwatt_session";

const PROTECTED = [
  "/ledger",
  "/entries",
  "/car",
  "/flights",
  "/meals",
  "/power",
  "/actions",
  "/factors",
  "/week",
  "/compare",
  "/guide",
  "/export",
  "/notifications",
  "/profile",
  "/admin",
  "/api/entries",
];

function isProtected(pathname: string) {
  return PROTECTED.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get(COOKIE)?.value;
  const secret = process.env.JWT_SECRET;
  let valid = false;
  if (token && secret && secret.length >= 32) {
    try {
      await jwtVerify(token, new TextEncoder().encode(secret));
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (isProtected(path) && !valid) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path);
    const response = NextResponse.redirect(url);
    if (token) response.cookies.delete(COOKIE);
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", path);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
