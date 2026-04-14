"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/shared/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/shared/ui/dialog";
import { Input } from "@/components/shared/ui/input";

interface PendingHomework {
  id: number;
  title: string;
}

interface StudentBatch {
  id: number;
  batchName: string;
  joinCode: string;
  coach: {
    id: number;
    name: string;
    email: string;
  } | null;
  pendingHomework: PendingHomework[];
}

export default function MyBatchesPage() {
  const [batches, setBatches] = useState<StudentBatch[]>([]);
  const [joinCode, setJoinCode] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [status, setStatus] = useState("");

  const load = async () => {
    const response = await fetch("/api/student/my-batches", { cache: "no-store" });
    if (!response.ok) {
      return;
    }
    const payload = await response.json();
    setBatches(payload.batches ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  const joinBatch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("Joining batch...");

    const response = await fetch("/api/student/my-batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ joinCode }),
    });

    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error ?? "Unable to join batch.");
      return;
    }

    setStatus("Batch joined successfully.");
    setJoinCode("");
    setDialogOpen(false);
    await load();
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl text-slateboard-900">My Batches</h1>
          <p className="text-sm text-slateboard-700">View enrolled coaches, join codes, and pending homework.</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>Join Batch</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle className="font-heading text-2xl">Join Batch</DialogTitle>
            <DialogDescription className="mb-4 text-sm text-slateboard-700">
              Enter your coach-provided join code.
            </DialogDescription>
            <form onSubmit={joinBatch} className="space-y-4">
              <Input
                value={joinCode}
                onChange={(event) => setJoinCode(event.target.value)}
                placeholder="ABC123XY"
                required
              />
              <Button type="submit" className="w-full">
                Join
              </Button>
              {status && <p className="text-sm text-slateboard-700">{status}</p>}
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {batches.map((batch) => (
          <Card key={batch.id} className="space-y-3">
            <div>
              <CardTitle>{batch.batchName}</CardTitle>
              <CardDescription>
                Coach: {batch.coach?.name ?? "Unknown"} ({batch.coach?.email ?? "-"})
              </CardDescription>
            </div>
            <p className="text-xs uppercase tracking-wide text-slateboard-500">Join Code: {batch.joinCode}</p>

            {batch.pendingHomework.length === 0 ? (
              <p className="text-sm text-slateboard-700">No pending homework in this batch.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {batch.pendingHomework.map((homework) => (
                  <li key={homework.id}>
                    <Link
                      href={`/student/homework/${homework.id}`}
                      className="font-semibold text-wood-700 hover:text-wood-600"
                    >
                      {homework.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ))}
      </div>

      {batches.length === 0 && (
        <Card>
          <p className="text-sm text-slateboard-700">You are not enrolled in any batch yet. Use the Join Batch button above.</p>
        </Card>
      )}
    </section>
  );
}