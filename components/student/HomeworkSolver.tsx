"use client";

import { useMemo, useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import { Button } from "@/components/shared/ui/button";

interface HomeworkSolverProps {
  initialFen: string;
  solutionPgn: string;
  onSolved: (studentMovesPgn: string) => void;
}

function parseExpectedMoves(initialFen: string, solutionPgn: string): string[] {
  const parser = new Chess(initialFen);
  parser.loadPgn(solutionPgn, { strict: false });
  return parser.history();
}

export default function HomeworkSolver({ initialFen, solutionPgn, onSolved }: HomeworkSolverProps) {
  const expectedMoves = useMemo(() => parseExpectedMoves(initialFen, solutionPgn), [initialFen, solutionPgn]);
  const [game, setGame] = useState(() => new Chess(initialFen));
  const [moveIndex, setMoveIndex] = useState(0);
  const [feedback, setFeedback] = useState("Replicate the correct move sequence.");

  const resetBoard = () => {
    setGame(new Chess(initialFen));
    setMoveIndex(0);
    setFeedback("Board reset. Try again.");
  };

  const handleDrop = (from: string, to: string) => {
    const nextGame = new Chess(game.fen());
    const move = nextGame.move({ from, to, promotion: "q" });

    if (!move) {
      return false;
    }

    const expected = expectedMoves[moveIndex];
    if (move.san !== expected) {
      setFeedback(`Incorrect move (${move.san}). Expected a different move.`);
      return false;
    }

    setGame(nextGame);
    const nextIndex = moveIndex + 1;
    setMoveIndex(nextIndex);

    if (nextIndex === expectedMoves.length) {
      setFeedback("Puzzle solved. Submission recorded.");
      onSolved(nextGame.pgn());
      return true;
    }

    setFeedback(`Correct. ${expectedMoves.length - nextIndex} move(s) remaining.`);
    return true;
  };

  return (
    <div className="space-y-4">
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-wood-200 bg-white p-4 shadow-board">
        <Chessboard position={game.fen()} onPieceDrop={handleDrop} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={resetBoard}>
          Reset Attempt
        </Button>
        <p className="text-sm text-slateboard-700">{feedback}</p>
      </div>
    </div>
  );
}