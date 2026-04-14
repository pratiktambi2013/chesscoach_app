"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import FenComposer from "@/components/coach/FenComposer";
import { Button } from "@/components/shared/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/shared/ui/card";
import { Input } from "@/components/shared/ui/input";
import { Select } from "@/components/shared/ui/select";
import { Textarea } from "@/components/shared/ui/textarea";

interface BatchOption {
  id: number;
  batchName: string;
}

interface HomeworkItem {
  id: number;
  title?: string;
  batchName: string;
}

export default function CreateHomeworkPage() {
  const searchParams = useSearchParams();
  const preselectedBatchId = searchParams.get("batchId") ?? "";

  const [batches, setBatches] = useState<BatchOption[]>([]);
  const [recentHomework, setRecentHomework] = useState<HomeworkItem[]>([]);
  const [batchId, setBatchId] = useState(preselectedBatchId);
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [solutionPgn, setSolutionPgn] = useState("");
  const [fen, setFen] = useState("rn1qkbnr/ppp2ppp/4p3/3p4/3P4/5N2/PPPNPPPP/R1BQKB1R w KQkq - 0 1");
  const [status, setStatus] = useState("");

  const batchOptions = useMemo(
    () => batches.map((batch) => ({ value: String(batch.id), label: batch.batchName })),
    [batches]
  );

  const loadData = useCallback(async () => {
    const [batchesResponse, homeworkResponse] = await Promise.all([
      fetch("/api/coach/batches", { cache: "no-store" }),
      fetch("/api/coach/homework", { cache: "no-store" }),
    ]);

    if (batchesResponse.ok) {
      const payload = await batchesResponse.json();
      setBatches(payload.batches ?? []);
      if (!batchId && payload.batches?.[0]) {
        setBatchId(String(payload.batches[0].id));
      }
    }

    if (homeworkResponse.ok) {
      const payload = await homeworkResponse.json();
      setRecentHomework(payload.homework ?? []);
    }
  }, [batchId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (preselectedBatchId) {
      setBatchId(preselectedBatchId);
    }
  }, [preselectedBatchId]);

  const createHomework = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("Creating homework...");

    const response = await fetch("/api/coach/homework", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        batchId: Number(batchId),
        title,
        instructions,
        solutionPgn,
        initialFen: fen,
      }),
    });

    const payload = await response.json();

    if (!response.ok) {
      setStatus(payload.error ?? "Failed to create homework.");
      return;
    }

    setStatus("Homework created successfully.");
    setTitle("");
    setInstructions("");
    setSolutionPgn("");
    await loadData();
  };

  return (
    <section className="space-y-5">
      <div>
        <h1 className="font-heading text-3xl text-slateboard-900">Create Homework</h1>
        <p className="text-sm text-slateboard-700">
          Build a position on the board, capture FEN, and assign a PGN solution line.
        </p>
      </div>

      <Card className="space-y-5">
        <form onSubmit={createHomework} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slateboard-700">Batch</label>
              <Select
                value={batchId}
                onValueChange={setBatchId}
                options={batchOptions}
                placeholder="Select batch"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slateboard-700">Title</label>
              <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Mate in 2" required />
            </div>
          </div>

          <FenComposer fen={fen} onFenChange={setFen} />

          <div className="space-y-1">
            <label className="text-sm font-medium text-slateboard-700">Solution PGN</label>
            <Textarea
              value={solutionPgn}
              onChange={(event) => setSolutionPgn(event.target.value)}
              placeholder="1. Qh7+ Kxh7 2. Rh3#"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slateboard-700">Instructions</label>
            <Textarea
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder="Find the forced sequence."
            />
          </div>

          <Button type="submit">Publish Homework</Button>
          {status && <p className="text-sm text-slateboard-700">{status}</p>}
        </form>
      </Card>

      <Card className="space-y-3">
        <CardTitle>Recent Homework</CardTitle>
        <CardDescription>Latest homework created across your batches.</CardDescription>
        {recentHomework.length === 0 ? (
          <p className="text-sm text-slateboard-700">No homework created yet.</p>
        ) : (
          <ul className="space-y-2">
            {recentHomework.slice(0, 8).map((item) => (
              <li key={item.id} className="rounded-xl border border-slateboard-100 bg-ivory-50/70 px-3 py-2 text-sm">
                <span className="font-semibold text-slateboard-900">{item.title ?? `Puzzle #${item.id}`}</span>
                <span className="ml-2 text-slateboard-600">({item.batchName})</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}
