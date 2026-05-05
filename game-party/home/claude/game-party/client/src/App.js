import React, { useState, useEffect } from 'react';
import LobbyPage from './pages/LobbyPage';
import GamePage from './pages/GamePage';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import './App.css';

export default function App() {
  const [page, setPage] = useState('lobby'); // 'lobby' | 'game'
  const [gameData, setGameData] = useState(null);

  const handleGameStart = (data) => {
    setGameData(data);
    setPage('game');
  };

  const handleLeaveGame = () => {
    setGameData(null);
    setPage('lobby');
  };

  return (
    <ThemeProvider>
      <SocketProvider>
        <div className="app-root">
          {page === 'lobby' && <LobbyPage onGameStart={handleGameStart} />}
          {page === 'game' && (
            <GamePage gameData={gameData} onLeave={handleLeaveGame} />
          )}
        </div>
      </SocketProvider>
    </ThemeProvider>
  );
}
