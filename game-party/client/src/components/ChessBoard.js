import React, { useState, useEffect, useCallback } from 'react';
import { Chess } from 'chess.js';
import { useTheme } from '../context/ThemeContext';
import './ChessBoard.css';

const PIECE_UNICODE = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

const FILES = ['a','b','c','d','e','f','g','h'];
const RANKS = ['8','7','6','5','4','3','2','1'];

export default function ChessBoard({ fen, playerColor, onMove, lastMove, inCheck, disabled }) {
  const { theme } = useTheme();
  const [selected, setSelected] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [chess] = useState(new Chess());
  const [animatingTo, setAnimatingTo] = useState(null);

  useEffect(() => {
    try { chess.load(fen); } catch(e) {}
    setSelected(null);
    setLegalMoves([]);
  }, [fen, chess]);

  const getSquareKey = (col, row) => `${FILES[col]}${RANKS[row]}`;

  const getLegalMovesFrom = useCallback((square) => {
    return chess.moves({ square, verbose: true }).map(m => m.to);
  }, [chess]);

  const handleSquareClick = (square) => {
    if (disabled) return;
    const piece = chess.get(square);
    const turn = chess.turn();

    // If clicking a legal move target
    if (selected && legalMoves.includes(square)) {
      const movesFromSelected = chess.moves({ square: selected, verbose: true });
      const targetMoves = movesFromSelected.filter(m => m.to === square);
      
      let move = { from: selected, to: square };
      
      // Handle promotion
      if (targetMoves.some(m => m.flags.includes('p'))) {
        move.promotion = 'q'; // auto-queen for now
      }
      
      setAnimatingTo(square);
      setTimeout(() => setAnimatingTo(null), 300);
      onMove(move);
      setSelected(null);
      setLegalMoves([]);
      return;
    }

    // Select a piece
    if (piece && piece.color === playerColor && piece.color === turn) {
      setSelected(square);
      setLegalMoves(getLegalMovesFrom(square));
    } else {
      setSelected(null);
      setLegalMoves([]);
    }
  };

  const isFlipped = playerColor === 'b';

  const renderBoard = () => {
    const rows = isFlipped ? [...RANKS].reverse() : RANKS;
    const cols = isFlipped ? [...FILES].reverse() : FILES;

    return rows.map((rank, rowIdx) => (
      cols.map((file, colIdx) => {
        const square = `${file}${rank}`;
        const piece = chess.get(square);
        const isLight = (FILES.indexOf(file) + parseInt(rank)) % 2 === 1;
        const isSelected = selected === square;
        const isLegal = legalMoves.includes(square);
        const isLastFrom = lastMove?.from === square;
        const isLastTo = lastMove?.to === square;
        const isKingInCheck = inCheck && piece && piece.type === 'k' && piece.color === chess.turn();

        const bgColor = isSelected
          ? theme.accent
          : (isLastFrom || isLastTo)
            ? theme.highlightMove
            : isLight
              ? theme.boardLight
              : theme.boardDark;

        return (
          <div
            key={square}
            className={`chess-square ${isKingInCheck ? 'in-check' : ''} ${animatingTo === square ? 'piece-arrive' : ''}`}
            style={{ background: bgColor }}
            onClick={() => handleSquareClick(square)}
          >
            {/* Rank label on leftmost */}
            {colIdx === 0 && (
              <span className="rank-label" style={{ color: isLight ? theme.boardDark : theme.boardLight }}>
                {rank}
              </span>
            )}
            {/* File label on bottom row */}
            {rowIdx === 7 && (
              <span className="file-label" style={{ color: isLight ? theme.boardDark : theme.boardLight }}>
                {file}
              </span>
            )}

            {/* Legal move dot */}
            {isLegal && !piece && (
              <div className="legal-dot" style={{ background: theme.accent }} />
            )}
            {isLegal && piece && (
              <div className="legal-capture" style={{ borderColor: theme.accent }} />
            )}

            {/* Piece */}
            {piece && (
              <div
                className={`chess-piece ${piece.color === playerColor ? 'own-piece' : 'enemy-piece'}`}
                style={{
                  color: piece.color === 'w' ? '#ffffff' : '#1a1a1a',
                  textShadow: piece.color === 'w'
                    ? '0 1px 3px rgba(0,0,0,0.8), 0 0 1px rgba(0,0,0,0.5)'
                    : '0 1px 3px rgba(255,255,255,0.3)',
                  filter: isKingInCheck ? 'drop-shadow(0 0 8px #ff4444)' : 'none',
                }}
              >
                {PIECE_UNICODE[`${piece.color}${piece.type.toUpperCase()}`]}
              </div>
            )}
          </div>
        );
      })
    )).flat();
  };

  return (
    <div className="chess-board-wrapper">
      <div
        className="chess-board"
        style={{
          border: `4px solid ${theme.boardBorder || theme.accent}`,
          boxShadow: `0 0 40px ${theme.accentGlow}, 0 20px 60px rgba(0,0,0,0.5)`,
        }}
      >
        {renderBoard()}
      </div>
    </div>
  );
}
