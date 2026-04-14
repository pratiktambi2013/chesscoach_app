import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { requireRole } from "@/lib/auth/guards";
import { nextId, readDb, writeDb } from "@/lib/dataStore";

export async function GET(req: NextRequest) {
  const guard = requireRole(req, "COACH");
  if (guard.response) {
    return guard.response;
  }

  const db = await readDb();
  const batches = db.batches
    .filter((batch) => batch.coachId === guard.user.id)
    .map((batch) => {
      const students = db.enrollments.filter((enrollment) => enrollment.batchId === batch.id);
      const homework = db.homeworks.filter((item) => item.batchId === batch.id);
      return {
        ...batch,
        studentCount: students.length,
        homeworkCount: homework.length,
      };
    });

  return NextResponse.json({ batches });
}

export async function POST(req: NextRequest) {
  const guard = requireRole(req, "COACH");
  if (guard.response) {
    return guard.response;
  }

  const body = await req.json();
  const batchName = String(body?.batchName ?? "").trim();

  if (!batchName) {
    return NextResponse.json({ error: "Batch name is required" }, { status: 400 });
  }

  const db = await readDb();
  const joinCode = nanoid(8);

  const batch = {
    id: nextId(db.batches),
    coachId: guard.user.id,
    batchName,
    joinCode,
  };

  db.batches.push(batch);
  await writeDb(db);

  return NextResponse.json({ batch }, { status: 201 });
}