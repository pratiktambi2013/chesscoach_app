"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import HomeworkSolver from "@/components/student/HomeworkSolver";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";

interface HomeworkPayload {
  homework: {
    id: number;
    title?: string;
    initialFen: string;
    solutionPgn: string;
    instructions?: string;
  };
  batch: {
    id: number;
    batchName: string;
  };
  coach: {
    id: number;
    name: string;
    email: string;
  } | null;
  latestSubmission: {
    id: number;
    status: string;
  } | null;
}

export default function StudentHomeworkPage() {
  const params = useParams();
  const id = Number((params as { id: string }).id);

  const [payload, setPayload] = useState<HomeworkPayload | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/student/homework/${id}`, { cache: "no-store" });
      if (!response.ok) {
        setStatus("Unable to load homework.");
        return;
      }
      const data = await response.json();
      setPayload(data);
    };

    if (id) {
      void load();
    }
  }, [id]);

  const handleSolved = async (studentMovesPgn: string) => {
    const response = await fetch(`/api/student/homework/${id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentMovesPgn, status: "SOLVED" }),
    });

    if (!response.ok) {
      setStatus("Could not submit solution.");
      return;
    }

    setStatus("Great work. Your solution is submitted as SOLVED.");
  };

  if (!payload) {
    return (
      <section>
        <p className="text-sm text-slateboard-700">Loading homework...</p>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <Card className="space-y-3">
        <CardTitle>{payload.homework.title ?? `Puzzle #${payload.homework.id}`}</CardTitle>
        <CardDescription>
          Batch: {payload.batch?.batchName ?? "-"}
          {payload.coach ? ` | Coach: ${payload.coach.name}` : ""}
        </CardDescription>
        {payload.homework.instructions && (
          <p className="rounded-xl border border-slateboard-100 bg-ivory-50 px-3 py-2 text-sm text-slateboard-700">
            {payload.homework.instructions}
          </p>
        )}
        {payload.latestSubmission && (
          <p className="text-xs uppercase tracking-wide text-wood-700">
            Latest submission status: {payload.latestSubmission.status}
          </p>
        )}
      </Card>

      <Card>
        <HomeworkSolver
          initialFen={payload.homework.initialFen}
          solutionPgn={payload.homework.solutionPgn}
          onSolved={handleSolved}
        />
        {status && <p className="mt-3 text-sm text-slateboard-700">{status}</p>}
      </Card>
    </section>
  );
}