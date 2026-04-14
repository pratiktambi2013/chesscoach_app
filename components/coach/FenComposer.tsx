"use client";

import { useEffect, useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import { Button } from "@/components/shared/ui/button";
import { Input } from "@/components/shared/ui/input";

interface FenComposerProps {
  fen: string;
  onFenChange: (fen: string) => void;
}

export default function FenComposer({ fen, onFenChange }: FenComposerProps) {
  const [game, setGame] = useState(() => new Chess(fen));
  const [fenInput, setFenInput] = useState(fen);

  useEffect(() => {
    setFenInput(fen);
    try {
      setGame(new Chess(fen));
    } catch {
      setGame(new Chess());
    }
  }, [fen]);

  const syncFen = (nextFen: string) => {
    setFenInput(nextFen);
    onFenChange(nextFen);
  };

  const onDrop = (from: string, to: string) => {
    const nextGame = new Chess(game.fen());
    const move = nextGame.move({ from, to, promotion: "q" });
    if (!move) {
      return false;
    }
    setGame(nextGame);
    syncFen(nextGame.fen());
    return true;
  };

  const reset = () => {
    const fresh = new Chess();
    setGame(fresh);
    syncFen(fresh.fen());
  };

  const undo = () => {
    const nextGame = new Chess(game.fen());
    nextGame.undo();
    setGame(nextGame);
    syncFen(nextGame.fen());
  };

  const loadFen = () => {
    try {
      const loaded = new Chess(fenInput.trim());
      setGame(loaded);
      syncFen(loaded.fen());
    } catch {
      // invalid FEN is handled by API validation, keep current board state
    }
  };

  return (
    <div className="space-y-4">
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-wood-200 bg-white p-4 shadow-board">
        <Chessboard position={game.fen()} onPieceDrop={onDrop} />
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <Input value={fenInput} onChange={(event) => setFenInput(event.target.value)} placeholder="Paste or build FEN" />
        <Button variant="secondary" onClick={loadFen}>
          Load FEN
        </Button>
        <Button variant="ghost" onClick={undo}>
          Undo
        </Button>
        <Button variant="ghost" onClick={reset}>
          Reset Board
        </Button>
      </div>
    </div>
  );
}