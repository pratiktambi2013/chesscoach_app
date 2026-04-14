"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";

interface WeeklyItem {
  batchId: number;
  batchName: string;
  day: string;
  time: string;
  coachName: string;
}

interface HomeworkAlert {
  id: number;
  title: string;
  batchName: string;
}

export default function StudentDashboardPage() {
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklyItem[]>([]);
  const [homeworkAlerts, setHomeworkAlerts] = useState<HomeworkAlert[]>([]);

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/student/dashboard", { cache: "no-store" });
      if (!response.ok) {
        return;
      }
      const payload = await response.json();
      setWeeklySchedule(payload.weeklySchedule ?? []);
      setHomeworkAlerts(payload.homeworkAlerts ?? []);
    };

    void load();
  }, []);

  return (
    <section className="space-y-5">
      <h1 className="font-heading text-3xl text-slateboard-900">Student Dashboard</h1>
      <p className="text-sm text-slateboard-700">Track your weekly classes and pending puzzles.</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <CardTitle>Weekly Schedule</CardTitle>
          <CardDescription>Your recurring batch sessions.</CardDescription>
          {weeklySchedule.length === 0 ? (
            <p className="text-sm text-slateboard-700">No schedule available yet.</p>
          ) : (
            <ul className="space-y-2">
              {weeklySchedule.map((item) => (
                <li key={`${item.batchId}-${item.day}`} className="rounded-xl border border-slateboard-100 bg-ivory-50 px-3 py-2 text-sm">
                  <span className="font-semibold text-slateboard-900">{item.batchName}</span>
                  <span className="ml-2 text-slateboard-600">{item.day} at {item.time}</span>
                  <span className="ml-2 text-slateboard-500">with {item.coachName}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="space-y-3">
          <CardTitle>Homework Alerts</CardTitle>
          <CardDescription>Complete these pending puzzles.</CardDescription>
          {homeworkAlerts.length === 0 ? (
            <p className="text-sm text-slateboard-700">No pending homework alerts.</p>
          ) : (
            <ul className="space-y-2">
              {homeworkAlerts.map((item) => (
                <li key={item.id} className="rounded-xl border border-slateboard-100 bg-ivory-50 px-3 py-2 text-sm">
                  <Link href={`/student/homework/${item.id}`} className="font-semibold text-wood-700 hover:text-wood-600">
                    {item.title}
                  </Link>
                  <span className="ml-2 text-slateboard-600">({item.batchName})</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}