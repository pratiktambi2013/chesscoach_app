"use client";

import { useEffect, useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";

interface Stats {
  activeStudents: number;
  pendingHomework: number;
  totalBatches: number;
}

export default function CoachDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/coach/dashboard", { cache: "no-store" });
      if (!response.ok) {
        return;
      }
      const payload = await response.json();
      setStats(payload.stats);
    };

    void load();
  }, []);

  return (
    <section className="space-y-5">
      <h1 className="font-heading text-3xl text-slateboard-900">Coach Dashboard</h1>
      <p className="text-sm text-slateboard-700">Monitor class health and pending work at a glance.</p>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardTitle className="text-4xl">{stats?.activeStudents ?? "-"}</CardTitle>
          <CardDescription>Active students across your batches</CardDescription>
        </Card>
        <Card>
          <CardTitle className="text-4xl">{stats?.pendingHomework ?? "-"}</CardTitle>
          <CardDescription>Pending homework submissions</CardDescription>
        </Card>
        <Card>
          <CardTitle className="text-4xl">{stats?.totalBatches ?? "-"}</CardTitle>
          <CardDescription>Coaching batches currently running</CardDescription>
        </Card>
      </div>
    </section>
  );
}