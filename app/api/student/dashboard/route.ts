import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/guards";
import { readDb } from "@/lib/dataStore";

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export async function GET(req: NextRequest) {
  const guard = requireRole(req, "STUDENT");
  if (guard.response) {
    return guard.response;
  }

  const db = await readDb();
  const myEnrollments = db.enrollments.filter((enrollment) => enrollment.studentId === guard.user.id);
  const myBatchIds = new Set(myEnrollments.map((enrollment) => enrollment.batchId));
  const myBatches = db.batches.filter((batch) => myBatchIds.has(batch.id));
  const myHomework = db.homeworks.filter((item) => myBatchIds.has(item.batchId));

  const solvedHomeworkIds = new Set(
    db.submissions
      .filter((submission) => submission.studentId === guard.user.id && submission.status === "SOLVED")
      .map((submission) => submission.homeworkId)
  );

  const pendingHomework = myHomework
    .filter((item) => !solvedHomeworkIds.has(item.id))
    .map((item) => ({
      id: item.id,
      title: item.title ?? `Puzzle #${item.id}`,
      batchName: db.batches.find((batch) => batch.id === item.batchId)?.batchName ?? "Unknown",
    }));

  const weeklySchedule = myBatches.map((batch, index) => ({
    batchId: batch.id,
    batchName: batch.batchName,
    day: weekDays[index % weekDays.length],
    time: index % 2 === 0 ? "18:00" : "19:30",
    coachName: db.users.find((user) => user.id === batch.coachId)?.name ?? "Coach",
  }));

  return NextResponse.json({
    weeklySchedule,
    homeworkAlerts: pendingHomework,
  });
}