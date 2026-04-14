import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/guards";
import { nextId, readDb, writeDb } from "@/lib/dataStore";

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = requireRole(req, "COACH");
  if (guard.response) {
    return guard.response;
  }

  const params = await context.params;
  const batchId = Number(params.id);
  const date = req.nextUrl.searchParams.get("date") ?? todayDate();

  if (!batchId || Number.isNaN(batchId)) {
    return NextResponse.json({ error: "Invalid batch id" }, { status: 400 });
  }

  const db = await readDb();
  const batch = db.batches.find((candidate) => candidate.id === batchId);

  if (!batch || batch.coachId !== guard.user.id) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  const students = db.enrollments
    .filter((enrollment) => enrollment.batchId === batchId)
    .map((enrollment) => db.users.find((user) => user.id === enrollment.studentId))
    .filter(Boolean)
    .map((student) => {
      const attendance = db.attendances.find(
        (entry) =>
          entry.batchId === batchId &&
          entry.studentId === student!.id &&
          entry.date === date
      );

      return {
        id: student!.id,
        name: student!.name,
        email: student!.email,
        status: attendance?.status ?? "ABSENT",
      };
    });

  return NextResponse.json({
    batch,
    date,
    students,
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = requireRole(req, "COACH");
  if (guard.response) {
    return guard.response;
  }

  const params = await context.params;
  const batchId = Number(params.id);
  const body = await req.json();
  const studentId = Number(body?.studentId);
  const date = String(body?.date ?? todayDate());
  const status: "PRESENT" | "ABSENT" =
    String(body?.status ?? "ABSENT").toUpperCase() === "PRESENT" ? "PRESENT" : "ABSENT";

  if (!batchId || !studentId) {
    return NextResponse.json({ error: "batchId and studentId are required" }, { status: 400 });
  }

  const db = await readDb();
  const batch = db.batches.find((candidate) => candidate.id === batchId);

  if (!batch || batch.coachId !== guard.user.id) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  const enrolled = db.enrollments.some(
    (enrollment) => enrollment.batchId === batchId && enrollment.studentId === studentId
  );

  if (!enrolled) {
    return NextResponse.json({ error: "Student is not enrolled in this batch" }, { status: 400 });
  }

  const existing = db.attendances.find(
    (attendance) =>
      attendance.batchId === batchId &&
      attendance.studentId === studentId &&
      attendance.date === date
  );

  if (existing) {
    existing.status = status;
    await writeDb(db);
    return NextResponse.json({ attendance: existing });
  }

  const attendance = {
    id: nextId(db.attendances),
    batchId,
    studentId,
    date,
    status,
  };

  db.attendances.push(attendance);
  await writeDb(db);

  return NextResponse.json({ attendance }, { status: 201 });
}
