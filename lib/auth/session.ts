import type { NextRequest, NextResponse } from "next/server";
import type { SessionUser } from "@/lib/types";
import { normalizeRole } from "@/lib/types";

export const SESSION_COOKIE_NAME = "chesscoach_session";

function sanitizeSessionUser(value: unknown): SessionUser | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const raw = value as Record<string, unknown>;
  const parsedId = Number(raw.id);
  const name = String(raw.name ?? "").trim();
  const email = String(raw.email ?? "").trim();

  if (!Number.isFinite(parsedId) || parsedId <= 0 || !name || !email) {
    return null;
  }

  return {
    id: parsedId,
    name,
    email,
    role: normalizeRole(raw.role),
  };
}

export function serializeSession(user: SessionUser): string {
  return encodeURIComponent(JSON.stringify(user));
}

export function parseSession(value: string | undefined): SessionUser | null {
  if (!value) {
    return null;
  }

  try {
    const decoded = decodeURIComponent(value);
    const parsed = JSON.parse(decoded);
    return sanitizeSessionUser(parsed);
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: NextRequest): SessionUser | null {
  const raw = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return parseSession(raw);
}

export function setSessionCookie(res: NextResponse, user: SessionUser) {
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: serializeSession(user),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}