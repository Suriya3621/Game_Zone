import React from 'react';
import { useTheme } from '../context/ThemeContext';
import './GameOverModal.css';

export default function GameOverModal({ result, playerName, onRematch, onLeave, onRequestRematch }) {
  const { theme } = useTheme();
  const { winner, reason, isCheckmate, isDraw, isStalemate } = result;

  const isWinner = winner === playerName;
  const isLoser = winner && winner !== playerName;

  const getTitle = () => {
    if (isCheckmate) return isWinner ? '👑 Checkmate!' : '💀 Defeated!';
    if (isDraw || isStalemate) return '🤝 Draw!';
    if (reason === 'resignation') return isWinner ? '🏆 Victory!' : '🏳️ Resigned';
    if (reason === 'draw_agreement') return '🤝 Draw Agreed';
    if (reason === 'disconnection') return '⚠️ Opponent Left';
    return '♟ Game Over';
  };

  const getMessage = () => {
    if (isCheckmate) return isWinner ? 'Brilliant! You checkmated your opponent.' : `${winner} delivered checkmate.`;
    if (isDraw) return 'The game ends in a draw.';
    if (isStalemate) return 'Stalemate — no legal moves!';
    if (reason === 'resignation') return isWinner ? 'Your opponent resigned.' : 'You resigned the game.';
    if (reason === 'draw_agreement') return 'Both players agreed to a draw.';
    if (reason === 'disconnection') return 'Your opponent disconnected.';
    return '';
  };

  return (
    <div className="modal-overlay">
      <div
        className="game-over-modal"
        style={{
          background: theme.cardBg,
          border: `2px solid ${theme.accent}`,
          boxShadow: `0 0 60px ${theme.accentGlow}, 0 30px 80px rgba(0,0,0,0.7)`,
          fontFamily: theme.fontBody,
        }}
      >
        <div className="modal-icon">
          {isWinner ? '🏆' : isLoser ? '💔' : '🤝'}
        </div>
        <h2 className="modal-title" style={{ fontFamily: theme.font, color: theme.text }}>
          {getTitle()}
        </h2>
        <p className="modal-msg" style={{ color: theme.subtext }}>{getMessage()}</p>

        <div className="modal-actions">
          <button
            className="modal-btn primary"
            style={{ background: theme.btnPrimary, color: theme.btnText }}
            onClick={onRequestRematch}
          >
            🔄 Rematch
          </button>
          <button
            className="modal-btn secondary"
            style={{ border: `1px solid ${theme.cardBorder}`, color: theme.text }}
            onClick={onLeave}
          >
            🚪 Leave
          </button>
        </div>
      </div>
    </div>
  );
}
