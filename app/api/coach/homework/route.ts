import { NextRequest, NextResponse } from "next/server";
import { Chess } from "chess.js";
import { requireRole } from "@/lib/auth/guards";
import { nextId, readDb, writeDb } from "@/lib/dataStore";

function isValidFen(fen: string): boolean {
  try {
    const chess = new Chess();
    chess.load(fen);
    return true;
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const guard = requireRole(req, "COACH");
  if (guard.response) {
    return guard.response;
  }

  const batchIdQuery = req.nextUrl.searchParams.get("batchId");
  const db = await readDb();
  const myBatchIds = new Set(db.batches.filter((batch) => batch.coachId === guard.user.id).map((batch) => batch.id));

  const homework = db.homeworks
    .filter((item) => {
      if (!myBatchIds.has(item.batchId)) {
        return false;
      }
      if (batchIdQuery) {
        return item.batchId === Number(batchIdQuery);
      }
      return true;
    })
    .map((item) => ({
      ...item,
      batchName: db.batches.find((batch) => batch.id === item.batchId)?.batchName ?? "Unknown batch",
    }));

  return NextResponse.json({ homework });
}

export async function POST(req: NextRequest) {
  const guard = requireRole(req, "COACH");
  if (guard.response) {
    return guard.response;
  }

  const body = await req.json();
  const batchId = Number(body?.batchId);
  const title = String(body?.title ?? "").trim();
  const initialFen = String(body?.initialFen ?? "").trim();
  const solutionPgn = String(body?.solutionPgn ?? "").trim();
  const instructions = String(body?.instructions ?? "").trim();

  if (!batchId || !title || !initialFen || !solutionPgn) {
    return NextResponse.json(
      { error: "batchId, title, initialFen, and solutionPgn are required" },
      { status: 400 }
    );
  }

  if (!isValidFen(initialFen)) {
    return NextResponse.json({ error: "Invalid FEN position" }, { status: 400 });
  }

  const db = await readDb();
  const batch = db.batches.find((candidate) => candidate.id === batchId);

  if (!batch || batch.coachId !== guard.user.id) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  const homework = {
    id: nextId(db.homeworks),
    batchId,
    coachId: guard.user.id,
    title,
    initialFen,
    solutionPgn,
    instructions: instructions || undefined,
  };

  db.homeworks.push(homework);
  await writeDb(db);

  return NextResponse.json({ homework }, { status: 201 });
}