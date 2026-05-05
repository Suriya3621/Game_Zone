import React, { useState, useEffect } from 'react';
import { useTheme, themes } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import './LobbyPage.css';

export default function LobbyPage({ onGameStart }) {
  const { theme, currentTheme, setCurrentTheme } = useTheme();
  const { socket } = useSocket();
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState('home'); // 'home' | 'create' | 'join'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [waitingRoom, setWaitingRoom] = useState(null);

  useEffect(() => {
    if (!socket) return;

    socket.on('room_created', ({ roomCode, color, theme }) => {
      setWaitingRoom({ roomCode, color });
      setLoading(false);
    });

    socket.on('game_start', (data) => {
      onGameStart({ ...data, playerName });
    });

    socket.on('joined_as_spectator', (data) => {
      onGameStart({ ...data, playerName, isSpectator: true });
    });

    socket.on('error', ({ message }) => {
      setError(message);
      setLoading(false);
    });

    return () => {
      socket.off('room_created');
      socket.off('game_start');
      socket.off('joined_as_spectator');
      socket.off('error');
    };
  }, [socket, playerName, onGameStart]);

  const handleCreate = () => {
    if (!playerName.trim()) { setError('Enter your name!'); return; }
    setError('');
    setLoading(true);
    socket.emit('create_room', { playerName: playerName.trim(), theme: currentTheme });
  };

  const handleJoin = () => {
    if (!playerName.trim()) { setError('Enter your name!'); return; }
    if (!roomCode.trim()) { setError('Enter room code!'); return; }
    setError('');
    setLoading(true);
    socket.emit('join_room', { roomCode: roomCode.trim().toUpperCase(), playerName: playerName.trim() });
  };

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
    <div className="lobby" style={{ background: theme.bg, ...s }}>
      {theme.scanlines && <div className="scanlines" />}
      <div className="lobby-particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 8}s`,
            animationDuration: `${6 + Math.random() * 6}s`,
          }} />
        ))}
      </div>

      <div className="lobby-content">
        {/* Header */}
        <div className="lobby-header">
          <div className="logo-badge">♟</div>
          <h1 className="logo-title">Game<span>Party</span></h1>
          <p className="logo-sub">Chess Multiplayer Experience</p>
        </div>

        {/* Theme Picker */}
        <div className="theme-section">
          <h3 className="section-label">Choose Theme</h3>
          <div className="theme-grid">
            {Object.entries(themes).map(([key, t]) => (
              <button
                key={key}
                className={`theme-btn ${currentTheme === key ? 'active' : ''}`}
                style={{
                  background: key === currentTheme ? theme.btnPrimary : theme.cardBg,
                  border: `2px solid ${key === currentTheme ? theme.accent : theme.cardBorder}`,
                  boxShadow: key === currentTheme ? `0 0 20px ${theme.accentGlow}` : 'none',
                }}
                onClick={() => setCurrentTheme(key)}
              >
                <span className="theme-emoji">{t.emoji}</span>
                <span className="theme-name" style={{ color: key === currentTheme ? theme.btnText : theme.text }}>{t.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Card */}
        <div className="lobby-card" style={{ background: theme.cardBg, border: `1px solid ${theme.cardBorder}` }}>
          {!waitingRoom ? (
            <>
              {mode === 'home' && (
                <div className="home-mode">
                  <div className="input-group">
                    <label>Your Name</label>
                    <input
                      className="lobby-input"
                      placeholder="Enter your name..."
                      value={playerName}
                      onChange={e => setPlayerName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && setMode('create')}
                    />
                  </div>
                  {error && <div className="error-msg">⚠️ {error}</div>}
                  <div className="btn-row">
                    <button className="btn-primary" onClick={() => { if (!playerName.trim()) { setError('Enter your name!'); return; } setError(''); setMode('create'); }}>
                      ✦ Create Room
                    </button>
                    <button className="btn-secondary" onClick={() => { if (!playerName.trim()) { setError('Enter your name!'); return; } setError(''); setMode('join'); }}>
                      ⟶ Join Room
                    </button>
                  </div>
                </div>
              )}

              {mode === 'create' && (
                <div className="create-mode">
                  <button className="back-btn" onClick={() => setMode('home')}>← Back</button>
                  <h2 className="card-title">Create Room</h2>
                  <p className="card-sub">You'll play as <strong>White</strong> ♔</p>
                  <div className="input-group">
                    <label>Player Name</label>
                    <input className="lobby-input" value={playerName} onChange={e => setPlayerName(e.target.value)} />
                  </div>
                  {error && <div className="error-msg">⚠️ {error}</div>}
                  <button className="btn-primary" onClick={handleCreate} disabled={loading}>
                    {loading ? '✦ Creating...' : '✦ Create & Wait'}
                  </button>
                </div>
              )}

              {mode === 'join' && (
                <div className="join-mode">
                  <button className="back-btn" onClick={() => setMode('home')}>← Back</button>
                  <h2 className="card-title">Join Room</h2>
                  <div className="input-group">
                    <label>Player Name</label>
                    <input className="lobby-input" value={playerName} onChange={e => setPlayerName(e.target.value)} />
                  </div>
                  <div className="input-group">
                    <label>Room Code</label>
                    <input
                      className="lobby-input code-input"
                      placeholder="ABC123"
                      value={roomCode}
                      onChange={e => setRoomCode(e.target.value.toUpperCase())}
                      maxLength={6}
                      onKeyDown={e => e.key === 'Enter' && handleJoin()}
                    />
                  </div>
                  {error && <div className="error-msg">⚠️ {error}</div>}
                  <button className="btn-primary" onClick={handleJoin} disabled={loading}>
                    {loading ? '⟶ Joining...' : '⟶ Join Game'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="waiting-room">
              <div className="waiting-icon">⏳</div>
              <h2 className="card-title">Waiting for Opponent</h2>
              <p className="card-sub">Share this code with your friend</p>
              <div className="room-code-display">
                {waitingRoom.roomCode.split('').map((char, i) => (
                  <span key={i} className="room-code-char">{char}</span>
                ))}
              </div>
              <button className="copy-btn" onClick={() => navigator.clipboard.writeText(waitingRoom.roomCode)}>
                📋 Copy Code
              </button>
              <div className="waiting-dots">
                <div className="dot" /><div className="dot" /><div className="dot" />
              </div>
            </div>
          )}
        </div>

        <div className="lobby-footer">
          <span>♟ Game Party</span>
          <span>•</span>
          <span>Real-time Chess</span>
          <span>•</span>
          <span>Multiplayer</span>
        </div>
      </div>
    </div>
  );
}
