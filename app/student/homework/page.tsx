"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";

interface HomeworkAlert {
  id: number;
  title: string;
  batchName: string;
}

export default function StudentHomeworkIndexPage() {
  const [homeworkAlerts, setHomeworkAlerts] = useState<HomeworkAlert[]>([]);

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/student/dashboard", { cache: "no-store" });
      if (!response.ok) {
        return;
      }
      const payload = await response.json();
      setHomeworkAlerts(payload.homeworkAlerts ?? []);
    };

    void load();
  }, []);

  return (
    <section className="space-y-5">
      <h1 className="font-heading text-3xl text-slateboard-900">Homework</h1>
      <p className="text-sm text-slateboard-700">Open and solve each assigned puzzle.</p>

      <Card className="space-y-3">
        <CardTitle>Assigned Puzzles</CardTitle>
        <CardDescription>All pending homework for your enrolled batches.</CardDescription>

        {homeworkAlerts.length === 0 ? (
          <p className="text-sm text-slateboard-700">No pending homework.</p>
        ) : (
          <ul className="space-y-2">
            {homeworkAlerts.map((homework) => (
              <li key={homework.id} className="rounded-xl border border-slateboard-100 bg-ivory-50 px-3 py-2 text-sm">
                <Link href={`/student/homework/${homework.id}`} className="font-semibold text-wood-700 hover:text-wood-600">
                  {homework.title}
                </Link>
                <span className="ml-2 text-slateboard-600">({homework.batchName})</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}