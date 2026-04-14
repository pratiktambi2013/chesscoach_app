'use client';

import { useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';

interface Props {
  initialFen: string;
  solutionPgn: string;
  onSolved?: () => void;
}

export default function ChessHomework({ initialFen, solutionPgn, onSolved }: Props) {
  const [game] = useState(new Chess(initialFen));
  const [moves, setMoves] = useState<string[]>([]);

  const pgnMoves = solutionPgn.split(/\s+/).filter((m) => m.trim() !== '');

  const handleMove = (from: string, to: string) => {
    const move = game.move({ from, to, promotion: 'q' });
    if (move) {
      setMoves((m) => [...m, move.san]);
      const idx = moves.length;
      if (move.san === pgnMoves[idx]) {
        // correct move
        if (idx + 1 === pgnMoves.length) {
          onSolved && onSolved();
        }
      } else {
        // reset to previous state
        game.undo();
        setMoves([]);
        alert('Incorrect move, try again.');
      }
    }
    return true;
  };

  return (
    <div>
      <Chessboard
        position={game.fen()}
        onPieceDrop={(from, to) => {
          handleMove(from, to);
          return true;
        }}
      />
      <p>Moves: {moves.join(' ')}</p>
    </div>
  );
}
