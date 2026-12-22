import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE_NAME, verifyJWT } from "@/lib/jwt";

const protectedPages = [
  "/admin",
  "/alumni/create",
  "/events/create",
  "/jobs/create",
  "/mentorship/request",
  "/donations/create",
  "/donations/donate",
  "/dashboard",
];

function extractToken(request: NextRequest): string | null {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) return header.slice(7).trim();
  return request.cookies.get(AUTH_COOKIE_NAME)?.value ?? null;
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedPage = protectedPages.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!isProtectedPage) {
    return NextResponse.next();
  }

  const token = extractToken(request);
  if (!token) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const session = await verifyJWT(token);
    if ((pathname === "/admin" || pathname.startsWith("/admin/")) && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  } catch {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.set(AUTH_COOKIE_NAME, "", { path: "/", maxAge: 0 });
    return response;
  }
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/alumni/create/:path*",
    "/events/create/:path*",
    "/jobs/create/:path*",
    "/mentorship/request/:path*",
    "/donations/create/:path*",
    "/donations/donate/:path*",
    "/dashboard/:path*",
  ],
};
