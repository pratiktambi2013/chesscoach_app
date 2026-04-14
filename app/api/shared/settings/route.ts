import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { readDb, writeDb } from "@/lib/dataStore";

export async function GET(req: NextRequest) {
  const guard = requireAuth(req);
  if (guard.response) {
    return guard.response;
  }

  const db = await readDb();
  const existing = db.settings.find((setting) => setting.userId === guard.user.id);

  return NextResponse.json({
    settings: existing ?? {
      userId: guard.user.id,
      boardTheme: "CLASSIC",
      notifications: true,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const guard = requireAuth(req);
  if (guard.response) {
    return guard.response;
  }

  const body = await req.json();
  const boardTheme =
    String(body?.boardTheme ?? "CLASSIC").toUpperCase() === "TOURNAMENT"
      ? "TOURNAMENT"
      : "CLASSIC";
  const notifications = Boolean(body?.notifications);

  const db = await readDb();
  const existing = db.settings.find((setting) => setting.userId === guard.user.id);

  if (existing) {
    existing.boardTheme = boardTheme;
    existing.notifications = notifications;
  } else {
    db.settings.push({
      userId: guard.user.id,
      boardTheme,
      notifications,
    });
  }

  await writeDb(db);

  return NextResponse.json({
    settings: {
      userId: guard.user.id,
      boardTheme,
      notifications,
    },
  });
}