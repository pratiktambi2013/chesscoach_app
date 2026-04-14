import { NextRequest, NextResponse } from "next/server";
import { parseSession, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { roleHomePath } from "@/lib/types";
import { logSecurityWarning } from "@/lib/security";

function isApiPath(pathname: string): boolean {
  return pathname.startsWith("/api/");
}

function redirectToLogin(request: NextRequest): NextResponse {
  const url = new URL("/login", request.url);
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

function unauthorizedResponse(request: NextRequest): NextResponse {
  if (isApiPath(request.nextUrl.pathname)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return redirectToLogin(request);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = parseSession(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  const needsAuth =
    pathname.startsWith("/coach") ||
    pathname.startsWith("/student") ||
    pathname === "/profile" ||
    pathname === "/settings" ||
    pathname.startsWith("/api/coach") ||
    pathname.startsWith("/api/student") ||
    pathname.startsWith("/api/shared");

  if (!needsAuth) {
    return NextResponse.next();
  }

  if (!session) {
    return unauthorizedResponse(request);
  }

  const needsCoach = pathname.startsWith("/coach") || pathname.startsWith("/api/coach");
  const needsStudent = pathname.startsWith("/student") || pathname.startsWith("/api/student");

  if (needsCoach && session.role !== "COACH") {
    const destination = roleHomePath(session.role);
    logSecurityWarning({
      type: session.role === "STUDENT" ? "ANTI_IMPERSONATION" : "FORBIDDEN",
      actorId: session.id,
      actorRole: session.role,
      attemptedPath: pathname,
      destination,
    });
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (needsStudent && session.role !== "STUDENT") {
    const destination = roleHomePath(session.role);
    logSecurityWarning({
      type: "FORBIDDEN",
      actorId: session.id,
      actorRole: session.role,
      attemptedPath: pathname,
      destination,
    });
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/coach/:path*",
    "/student/:path*",
    "/profile",
    "/settings",
    "/api/coach/:path*",
    "/api/student/:path*",
    "/api/shared/:path*",
  ],
};
