import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { readDb, writeDb } from "@/lib/dataStore";
import { setSessionCookie } from "@/lib/auth/session";

export async function GET(req: NextRequest) {
  const guard = requireAuth(req);
  if (guard.response) {
    return guard.response;
  }

  const db = await readDb();
  const user = db.users.find((candidate) => candidate.id === guard.user.id);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const guard = requireAuth(req);
  if (guard.response) {
    return guard.response;
  }

  const body = await req.json();
  const name = String(body?.name ?? "").trim();

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const db = await readDb();
  const user = db.users.find((candidate) => candidate.id === guard.user.id);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  user.name = name;
  await writeDb(db);

  const response = NextResponse.json({ user });
  setSessionCookie(response, user);
  return response;
}