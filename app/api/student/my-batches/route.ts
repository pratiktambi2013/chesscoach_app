import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/guards";
import { nextId, readDb, writeDb } from "@/lib/dataStore";

export async function GET(req: NextRequest) {
  const guard = requireRole(req, "STUDENT");
  if (guard.response) {
    return guard.response;
  }

  const db = await readDb();
  const myEnrollments = db.enrollments.filter((enrollment) => enrollment.studentId === guard.user.id);

  const batches = myEnrollments
    .map((enrollment) => db.batches.find((batch) => batch.id === enrollment.batchId))
    .filter(Boolean)
    .map((batch) => {
      const coach = db.users.find((user) => user.id === batch!.coachId);
      const homework = db.homeworks.filter((item) => item.batchId === batch!.id);
      const solvedHomeworkIds = new Set(
        db.submissions
          .filter((submission) => submission.studentId === guard.user.id && submission.status === "SOLVED")
          .map((submission) => submission.homeworkId)
      );

      return {
        id: batch!.id,
        batchName: batch!.batchName,
        joinCode: batch!.joinCode,
        coach: coach
          ? {
              id: coach.id,
              name: coach.name,
              email: coach.email,
            }
          : null,
        pendingHomework: homework
          .filter((item) => !solvedHomeworkIds.has(item.id))
          .map((item) => ({
            id: item.id,
            title: item.title ?? `Puzzle #${item.id}`,
          })),
      };
    });

  return NextResponse.json({ batches });
}

export async function POST(req: NextRequest) {
  const guard = requireRole(req, "STUDENT");
  if (guard.response) {
    return guard.response;
  }

  const body = await req.json();
  const joinCode = String(body?.joinCode ?? "").trim();

  if (!joinCode) {
    return NextResponse.json({ error: "Join code is required" }, { status: 400 });
  }

  const db = await readDb();
  const batch = db.batches.find((candidate) => candidate.joinCode === joinCode);

  if (!batch) {
    return NextResponse.json({ error: "Invalid join code" }, { status: 404 });
  }

  const existing = db.enrollments.find(
    (enrollment) => enrollment.batchId === batch.id && enrollment.studentId === guard.user.id
  );

  if (!existing) {
    db.enrollments.push({
      id: nextId(db.enrollments),
      batchId: batch.id,
      studentId: guard.user.id,
    });
    await writeDb(db);
  }

  return NextResponse.json({ batch });
}