import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/dataStore";
import { setSessionCookie } from "@/lib/auth/session";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body?.email ?? "").trim().toLowerCase();

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }

  const db = await readDb();
  const user = db.users.find((candidate) => candidate.email.toLowerCase() === email);

  if (!user) {
    return NextResponse.json(
      { error: "No user found for this email. Please register first." },
      { status: 404 }
    );
  }

  const response = NextResponse.json({ user });
  setSessionCookie(response, user);
  return response;
}