import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import ChessBoard from '../components/ChessBoard';
import MoveHistory from '../components/MoveHistory';
import Chat from '../components/Chat';
import GameOverModal from '../components/GameOverModal';
import './GamePage.css';

const INIT_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export default function GamePage({ gameData, onLeave }) {
  const { theme } = useTheme();
  const { socket } = useSocket();

  const [fen, setFen] = useState(gameData?.fen || INIT_FEN);
  const [turn, setTurn] = useState('w');
  const [lastMove, setLastMove] = useState(null);
  const [moves, setMoves] = useState(gameData?.moves || []);
  const [inCheck, setInCheck] = useState(false);
  const [gameOver, setGameOver] = useState(null);
  const [drawOffered, setDrawOffered] = useState(false);
  const [rematchRequested, setRematchRequested] = useState(false);
  const [notification, setNotification] = useState('');
  const [capturedWhite, setCapturedWhite] = useState([]);
  const [capturedBlack, setCapturedBlack] = useState([]);

  const playerColor = gameData?.color || 'w';
  const playerName = gameData?.playerName || 'Player';
  const opponent = gameData?.opponent || 'Opponent';
  const roomCode = gameData?.roomCode;
  const isSpectator = gameData?.isSpectator;

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  const computeCaptured = useCallback((movesArr) => {
    const whiteCaptures = [];
    const blackCaptures = [];
    movesArr.forEach(m => {
      if (m.captured) {
        const sym = getPieceSymbol(m.captured);
        if (m.color === 'w') whiteCaptures.push(sym);
        else blackCaptures.push(sym);
      }
    });
    setCapturedWhite(whiteCaptures);
    setCapturedBlack(blackCaptures);
  }, []);

  function getPieceSymbol(type) {
    const map = { p:'♟', n:'♞', b:'♝', r:'♜', q:'♛', k:'♚' };
    return map[type] || type;
  }

  useEffect(() => {
    if (!socket) return;

    socket.on('move_made', (data) => {
      setFen(data.fen);
      setTurn(data.turn);
      setLastMove(data.lastMove);
      setMoves(data.moves);
      setInCheck(data.inCheck);
      computeCaptured(data.moves);

      if (data.isCheckmate) {
        setGameOver({ winner: data.winner, reason: 'checkmate', isCheckmate: true });
      } else if (data.isDraw) {
        setGameOver({ winner: null, reason: 'draw', isDraw: true });
      } else if (data.isStalemate) {
        setGameOver({ winner: null, reason: 'stalemate', isStalemate: true });
      } else if (data.inCheck) {
        showNotification('⚠️ Check!');
      }
    });

    socket.on('game_over', (data) => {
      setGameOver(data);
    });

    socket.on('draw_offered', ({ from }) => {
      setDrawOffered(true);
      showNotification(`${from} offers a draw`);
    });

    socket.on('draw_declined', () => {
      showNotification('Draw declined');
    });

    socket.on('rematch_requested', ({ from }) => {
      setRematchRequested(true);
      showNotification(`${from} wants a rematch!`);
    });

    socket.on('opponent_disconnected', ({ name }) => {
      showNotification(`${name} disconnected`);
      setGameOver({ winner: playerName, reason: 'disconnection' });
    });

    socket.on('game_start', (data) => {
      // Rematch accepted — reset state
      setFen(data.fen || INIT_FEN);
      setTurn('w');
      setLastMove(null);
      setMoves([]);
      setInCheck(false);
      setGameOver(null);
      setDrawOffered(false);
      setRematchRequested(false);
      setCapturedWhite([]);
      setCapturedBlack([]);
      showNotification('New game started!');
    });

    return () => {
      socket.off('move_made');
      socket.off('game_over');
      socket.off('draw_offered');
      socket.off('draw_declined');
      socket.off('rematch_requested');
      socket.off('opponent_disconnected');
      socket.off('game_start');
    };
  }, [socket, playerName, computeCaptured]);

  const handleMove = (move) => {
    socket.emit('make_move', { roomCode, move });
  };

  const handleResign = () => {
    if (window.confirm('Resign this game?')) {
      socket.emit('resign', { roomCode });
    }
  };

  const handleOfferDraw = () => {
    socket.emit('offer_draw', { roomCode });
    showNotification('Draw offered');
  };

  const handleAcceptDraw = () => {
    socket.emit('accept_draw', { roomCode });
    setDrawOffered(false);
  };

  const handleDeclineDraw = () => {
    socket.emit('decline_draw', { roomCode });
    setDrawOffered(false);
  };

  const handleRequestRematch = () => {
    socket.emit('request_rematch', { roomCode });
    showNotification('Rematch requested...');
  };

  const handleAcceptRematch = () => {
    socket.emit('accept_rematch', { roomCode });
    setRematchRequested(false);
  };

  const isMyTurn = turn === playerColor && !isSpectator;

  const s = {
    '--accent': theme.accent,
    '--accentGlow': theme.accentGlow,
    '--bg': theme.bg,
    '--cardBg': theme.cardBg,
    '--cardBorder': theme.cardBorder,
    '--text': theme.text,
    '--subtext': theme.subtext,
    '--btnPrimary': theme.btnPrimary,
    '--btnText': theme.btnText,
    '--font': theme.font,
    '--fontBody': theme.fontBody,
  };

  return (
    <div className="game-page" style={{ background: theme.bg, ...s }}>
      {theme.scanlines && <div className="scanlines" />}

      {/* Notification */}
      {notification && (
        <div className="game-notification" style={{ background: theme.cardBg, border: `1px solid ${theme.accent}`, color: theme.text }}>
          {notification}
        </div>
      )}

      {/* Header */}
      <div className="game-header">
        <div className="game-header-left">
          <button className="leave-btn" onClick={onLeave} style={{ color: theme.subtext }}>
            ← Leave
          </button>
          <div className="header-logo" style={{ color: theme.accent, fontFamily: theme.font }}>
            ♟ Game Zone
          </div>
        </div>
        <div className="room-badge" style={{ background: theme.cardBg, border: `1px solid ${theme.cardBorder}`, color: theme.text }}>
          Room: <strong style={{ color: theme.accent }}>{roomCode}</strong>
        </div>
        <div className="turn-indicator" style={{
          background: isMyTurn ? theme.btnPrimary : theme.cardBg,
          color: isMyTurn ? theme.btnText : theme.subtext,
          fontFamily: theme.font,
        }}>
          {isSpectator ? '👁 Spectating' : isMyTurn ? '⚡ Your Turn' : `⏳ ${opponent}'s Turn`}
        </div>
      </div>

      {/* Main layout */}
      <div className="game-layout">
        {/* Left panel */}
        <div className="side-panel left-panel">
          {/* Opponent info */}
          <div className="player-card" style={{ background: theme.cardBg, border: `1px solid ${theme.cardBorder}` }}>
            <div className="player-avatar" style={{ background: theme.btnPrimary, color: theme.btnText }}>
              {opponent[0]?.toUpperCase()}
            </div>
            <div className="player-info">
              <span className="player-name" style={{ color: theme.text, fontFamily: theme.font }}>{opponent}</span>
              <span className="player-color" style={{ color: theme.subtext }}>
                {playerColor === 'w' ? '♔ White' : '♟ Black'}
              </span>
            </div>
            <div className="captured-pieces" style={{ color: theme.subtext }}>
              {(playerColor === 'w' ? capturedBlack : capturedWhite).join(' ')}
            </div>
          </div>

          <MoveHistory moves={moves} />
          <Chat roomCode={roomCode} playerName={playerName} />
        </div>

        {/* Board */}
        <div className="board-section">
          <ChessBoard
            key={fen}
            fen={fen}
            playerColor={playerColor}
            onMove={handleMove}
            lastMove={lastMove}
            inCheck={inCheck}
            disabled={!isMyTurn || !!gameOver}
          />

          {/* Draw offer banner */}
          {drawOffered && !gameOver && (
            <div className="draw-offer-banner" style={{ background: theme.cardBg, border: `1px solid ${theme.accent}` }}>
              <span style={{ color: theme.text }}>🤝 Draw offered!</span>
              <button className="accept-btn" style={{ background: theme.btnPrimary, color: theme.btnText }} onClick={handleAcceptDraw}>Accept</button>
              <button className="decline-btn" style={{ color: theme.subtext }} onClick={handleDeclineDraw}>Decline</button>
            </div>
          )}

          {/* Rematch banner */}
          {rematchRequested && !gameOver && (
            <div className="draw-offer-banner" style={{ background: theme.cardBg, border: `1px solid ${theme.accent}` }}>
              <span style={{ color: theme.text }}>🔄 Rematch requested!</span>
              <button className="accept-btn" style={{ background: theme.btnPrimary, color: theme.btnText }} onClick={handleAcceptRematch}>Accept</button>
              <button className="decline-btn" style={{ color: theme.subtext }} onClick={() => setRematchRequested(false)}>Decline</button>
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="side-panel right-panel">
          {/* Your info */}
          <div className="player-card" style={{ background: theme.cardBg, border: `1px solid ${isMyTurn ? theme.accent : theme.cardBorder}`, boxShadow: isMyTurn ? `0 0 20px ${theme.accentGlow}` : 'none' }}>
            <div className="player-avatar own" style={{ background: theme.accent, color: theme.btnText }}>
              {playerName[0]?.toUpperCase()}
            </div>
            <div className="player-info">
              <span className="player-name" style={{ color: theme.text, fontFamily: theme.font }}>{playerName} <span style={{ fontSize: '0.7em', opacity: 0.7 }}>(You)</span></span>
              <span className="player-color" style={{ color: theme.subtext }}>
                {playerColor === 'w' ? '♔ White' : '♟ Black'}
              </span>
            </div>
            <div className="captured-pieces" style={{ color: theme.subtext }}>
              {(playerColor === 'w' ? capturedWhite : capturedBlack).join(' ')}
            </div>
          </div>

          {/* Game controls */}
          {!isSpectator && !gameOver && (
            <div className="game-controls" style={{ background: theme.cardBg, border: `1px solid ${theme.cardBorder}` }}>
              <h3 style={{ color: theme.accent, fontFamily: theme.font, fontSize: '0.85rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>Controls</h3>
              <button className="ctrl-btn resign" onClick={handleResign} style={{ border: `1px solid rgba(255,80,80,0.3)`, color: '#ff8080' }}>
                🏳️ Resign
              </button>
              <button className="ctrl-btn draw" onClick={handleOfferDraw} style={{ border: `1px solid ${theme.cardBorder}`, color: theme.subtext }}>
                🤝 Offer Draw
              </button>
            </div>
          )}

          {/* Spectator badge */}
          {isSpectator && (
            <div className="spectator-badge" style={{ background: theme.cardBg, border: `1px solid ${theme.cardBorder}`, color: theme.subtext }}>
              👁 You are watching as a spectator
            </div>
          )}
        </div>
      </div>

      {/* Game over modal */}
      {gameOver && (
        <GameOverModal
          result={gameOver}
          playerName={playerName}
          onLeave={onLeave}
          onRequestRematch={handleRequestRematch}
        />
      )}
    </div>
  );
}
