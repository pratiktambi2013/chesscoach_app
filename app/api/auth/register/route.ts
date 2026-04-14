import { NextRequest, NextResponse } from "next/server";
import { nextId, readDb, writeDb } from "@/lib/dataStore";
import { isUserRole, normalizeRole } from "@/lib/types";
import { setSessionCookie } from "@/lib/auth/session";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const roleInput = String(body?.role ?? "").toUpperCase();

  if (!name || !isValidEmail(email) || !isUserRole(roleInput)) {
    return NextResponse.json(
      { error: "Name, valid email, and role (COACH/STUDENT) are required." },
      { status: 400 }
    );
  }

  const db = await readDb();
  const existing = db.users.find((user) => user.email.toLowerCase() === email);

  if (existing) {
    return NextResponse.json(
      { error: "Email already exists. Please use login." },
      { status: 409 }
    );
  }

  const user = {
    id: nextId(db.users),
    name,
    email,
    role: normalizeRole(roleInput),
  };

  db.users.push(user);
  await writeDb(db);

  const response = NextResponse.json({ user });
  setSessionCookie(response, user);
  return response;
}