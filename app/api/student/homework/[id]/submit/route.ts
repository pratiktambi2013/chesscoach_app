import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/guards";
import { nextId, readDb, writeDb } from "@/lib/dataStore";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = requireRole(req, "STUDENT");
  if (guard.response) {
    return guard.response;
  }

  const params = await context.params;
  const homeworkId = Number(params.id);
  const body = await req.json();
  const studentMovesPgn = String(body?.studentMovesPgn ?? "").trim();
  const status = String(body?.status ?? "SUBMITTED").trim().toUpperCase();

  if (!homeworkId || !studentMovesPgn) {
    return NextResponse.json({ error: "homeworkId and studentMovesPgn are required" }, { status: 400 });
  }

  const db = await readDb();
  const homework = db.homeworks.find((item) => item.id === homeworkId);

  if (!homework) {
    return NextResponse.json({ error: "Homework not found" }, { status: 404 });
  }

  const isEnrolled = db.enrollments.some(
    (enrollment) =>
      enrollment.batchId === homework.batchId &&
      enrollment.studentId === guard.user.id
  );

  if (!isEnrolled) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const submission = {
    id: nextId(db.submissions),
    homeworkId,
    studentId: guard.user.id,
    status,
    studentMovesPgn,
    createdAt: new Date().toISOString(),
  };

  db.submissions.push(submission);
  await writeDb(db);

  return NextResponse.json({ submission }, { status: 201 });
}