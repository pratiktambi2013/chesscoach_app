"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/shared/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/shared/ui/dialog";
import { Input } from "@/components/shared/ui/input";
import { Table, TBody, TD, TH, THead, TR } from "@/components/shared/ui/table";

interface CoachBatch {
  id: number;
  batchName: string;
  joinCode: string;
  studentCount: number;
  homeworkCount: number;
}

export default function CoachBatchesPage() {
  const [batches, setBatches] = useState<CoachBatch[]>([]);
  const [open, setOpen] = useState(false);
  const [batchName, setBatchName] = useState("");
  const [error, setError] = useState("");

  const loadBatches = async () => {
    const response = await fetch("/api/coach/batches", { cache: "no-store" });
    if (!response.ok) {
      return;
    }
    const payload = await response.json();
    setBatches(payload.batches);
  };

  useEffect(() => {
    void loadBatches();
  }, []);

  const createBatch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const response = await fetch("/api/coach/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchName }),
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error ?? "Unable to create batch");
      return;
    }

    setBatchName("");
    setOpen(false);
    await loadBatches();
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl text-slateboard-900">Batches</h1>
          <p className="text-sm text-slateboard-700">Create and manage all coaching groups.</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Create Batch</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle className="font-heading text-2xl text-slateboard-900">Create Batch</DialogTitle>
            <DialogDescription className="mb-4 text-sm text-slateboard-700">
              Add a new batch and share the auto-generated join code with students.
            </DialogDescription>
            <form onSubmit={createBatch} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slateboard-700">Batch Name</label>
                <Input value={batchName} onChange={(event) => setBatchName(event.target.value)} required />
              </div>
              {error && <p className="text-sm text-red-700">{error}</p>}
              <Button type="submit" className="w-full">
                Create
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="overflow-hidden p-0">
        {batches.length === 0 ? (
          <div className="p-6 text-sm text-slateboard-700">No batches yet. Create your first batch.</div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Batch</TH>
                <TH>Join Code</TH>
                <TH>Students</TH>
                <TH>Homework</TH>
                <TH>Actions</TH>
              </TR>
            </THead>
            <TBody>
              {batches.map((batch) => (
                <TR key={batch.id}>
                  <TD className="font-semibold">{batch.batchName}</TD>
                  <TD>{batch.joinCode}</TD>
                  <TD>{batch.studentCount}</TD>
                  <TD>{batch.homeworkCount}</TD>
                  <TD>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/coach/batches/${batch.id}/attendance`}
                        className="rounded-lg border border-slateboard-200 px-2 py-1 text-xs font-medium text-slateboard-700 hover:bg-slateboard-50"
                      >
                        Attendance
                      </Link>
                      <Link
                        href={`/coach/homework/create?batchId=${batch.id}`}
                        className="rounded-lg border border-wood-300 px-2 py-1 text-xs font-medium text-wood-700 hover:bg-wood-50"
                      >
                        Create Homework
                      </Link>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </section>
  );
}