import { NextResponse, type NextRequest } from "next/server";
import type { SessionUser, UserRole } from "@/lib/types";
import { getSessionFromRequest } from "@/lib/auth/session";
import { roleHomePath } from "@/lib/types";
import { logSecurityWarning } from "@/lib/security";

export type GuardResult =
  | {
      user: SessionUser;
      response: null;
    }
  | {
      user: null;
      response: NextResponse;
    };

function unauthorizedJson(message = "Unauthorized") {
  return NextResponse.json({ error: message }, { status: 401 });
}

function forbiddenRedirect(req: NextRequest, destination: string) {
  return NextResponse.redirect(new URL(destination, req.url), 307);
}

export function requireAuth(req: NextRequest): GuardResult {
  const session = getSessionFromRequest(req);
  if (!session) {
    return {
      user: null,
      response: unauthorizedJson(),
    };
  }

  return { user: session, response: null };
}

export function requireRole(req: NextRequest, role: UserRole): GuardResult {
  const auth = requireAuth(req);
  if (auth.response) {
    return auth;
  }

  if (auth.user.role === role) {
    return auth;
  }

  const fallback = roleHomePath(auth.user.role);
  logSecurityWarning({
    type: auth.user.role === "STUDENT" && role === "COACH" ? "ANTI_IMPERSONATION" : "FORBIDDEN",
    actorId: auth.user.id,
    actorRole: auth.user.role,
    attemptedPath: req.nextUrl.pathname,
    destination: fallback,
  });

  return {
    user: null,
    response: forbiddenRedirect(req, fallback),
  };
}