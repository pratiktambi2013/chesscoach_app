import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/guards";
import { readDb } from "@/lib/dataStore";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = requireRole(req, "STUDENT");
  if (guard.response) {
    return guard.response;
  }

  const params = await context.params;
  const homeworkId = Number(params.id);

  if (!homeworkId || Number.isNaN(homeworkId)) {
    return NextResponse.json({ error: "Invalid homework id" }, { status: 400 });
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
    return NextResponse.json({ error: "You do not have access to this homework" }, { status: 403 });
  }

  const batch = db.batches.find((candidate) => candidate.id === homework.batchId);
  const coach = db.users.find((user) => user.id === homework.coachId);
  const submissions = db.submissions
    .filter((submission) => submission.homeworkId === homework.id && submission.studentId === guard.user.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return NextResponse.json({
    homework,
    batch,
    coach: coach
      ? {
          id: coach.id,
          name: coach.name,
          email: coach.email,
        }
      : null,
    latestSubmission: submissions[0] ?? null,
  });
}