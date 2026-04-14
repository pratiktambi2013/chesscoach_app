import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/guards";
import { readDb } from "@/lib/dataStore";

export async function GET(req: NextRequest) {
  const guard = requireRole(req, "COACH");
  if (guard.response) {
    return guard.response;
  }

  const db = await readDb();
  const myBatches = db.batches.filter((batch) => batch.coachId === guard.user.id);
  const batchIds = new Set(myBatches.map((batch) => batch.id));

  const myEnrollments = db.enrollments.filter((enrollment) => batchIds.has(enrollment.batchId));
  const activeStudents = new Set(myEnrollments.map((enrollment) => enrollment.studentId)).size;

  const myHomework = db.homeworks.filter((homework) => batchIds.has(homework.batchId));
  const pendingHomework = myHomework.reduce((total, homework) => {
    const studentIds = db.enrollments
      .filter((enrollment) => enrollment.batchId === homework.batchId)
      .map((enrollment) => enrollment.studentId);

    const solvedStudents = new Set(
      db.submissions
        .filter((submission) => submission.homeworkId === homework.id && submission.status === "SOLVED")
        .map((submission) => submission.studentId)
    );

    return total + studentIds.filter((studentId) => !solvedStudents.has(studentId)).length;
  }, 0);

  return NextResponse.json({
    stats: {
      activeStudents,
      pendingHomework,
      totalBatches: myBatches.length,
    },
  });
}