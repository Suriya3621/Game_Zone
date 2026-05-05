import React, { createContext, useContext, useState } from 'react';

export const themes = {
  classic: {
    name: 'Classic Oak',
    emoji: '♟️',
    bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    boardLight: '#f0d9b5',
    boardDark: '#b58863',
    boardBorder: '#8B6914',
    accent: '#e8c96d',
    accentGlow: 'rgba(232,201,109,0.4)',
    cardBg: 'rgba(255,255,255,0.05)',
    cardBorder: 'rgba(232,201,109,0.2)',
    text: '#f5e6c8',
    subtext: '#b8a88a',
    btnPrimary: 'linear-gradient(135deg, #e8c96d, #c9a84c)',
    btnText: '#1a1a2e',
    font: '"Playfair Display", Georgia, serif',
    fontBody: '"EB Garamond", Georgia, serif',
    highlightMove: 'rgba(232,201,109,0.5)',
    pieceSet: 'classic',
  },
  neon: {
    name: 'Cyber Neon',
    emoji: '⚡',
    bg: 'linear-gradient(135deg, #0a0a0a 0%, #0d0d1a 50%, #050510 100%)',
    boardLight: '#1a1a2e',
    boardDark: '#0a0a18',
    boardBorder: '#00ffff',
    accent: '#00ffff',
    accentGlow: 'rgba(0,255,255,0.4)',
    cardBg: 'rgba(0,255,255,0.05)',
    cardBorder: 'rgba(0,255,255,0.2)',
    text: '#e0ffff',
    subtext: '#80c0c0',
    btnPrimary: 'linear-gradient(135deg, #00ffff, #0080ff)',
    btnText: '#0a0a0a',
    font: '"Orbitron", monospace',
    fontBody: '"Rajdhani", sans-serif',
    highlightMove: 'rgba(0,255,255,0.4)',
    pieceSet: 'neon',
    scanlines: true,
  },
  nature: {
    name: 'Forest Grove',
    emoji: '🌿',
    bg: 'linear-gradient(135deg, #1a2f1a 0%, #0d1f0d 50%, #162b16 100%)',
    boardLight: '#d4e8c2',
    boardDark: '#5a8a4a',
    boardBorder: '#3a6a2a',
    accent: '#7bc34a',
    accentGlow: 'rgba(123,195,74,0.4)',
    cardBg: 'rgba(123,195,74,0.07)',
    cardBorder: 'rgba(123,195,74,0.2)',
    text: '#d8f0d0',
    subtext: '#90b880',
    btnPrimary: 'linear-gradient(135deg, #7bc34a, #5a9a32)',
    btnText: '#0d1f0d',
    font: '"Lora", Georgia, serif',
    fontBody: '"Source Serif 4", serif',
    highlightMove: 'rgba(123,195,74,0.45)',
    pieceSet: 'classic',
  },
  royal: {
    name: 'Royal Crimson',
    emoji: '👑',
    bg: 'linear-gradient(135deg, #1a0a0a 0%, #2d0a14 50%, #1a0510 100%)',
    boardLight: '#f5d5c5',
    boardDark: '#8b2035',
    boardBorder: '#gold',
    accent: '#ffd700',
    accentGlow: 'rgba(255,215,0,0.4)',
    cardBg: 'rgba(255,215,0,0.05)',
    cardBorder: 'rgba(255,215,0,0.2)',
    text: '#fff0e0',
    subtext: '#c8a090',
    btnPrimary: 'linear-gradient(135deg, #ffd700, #cc8800)',
    btnText: '#1a0a0a',
    font: '"Cinzel", serif',
    fontBody: '"Crimson Text", serif',
    highlightMove: 'rgba(255,215,0,0.4)',
    pieceSet: 'classic',
  },
  ice: {
    name: 'Arctic Frost',
    emoji: '❄️',
    bg: 'linear-gradient(135deg, #0a1520 0%, #0d1e2e 50%, #081018 100%)',
    boardLight: '#e8f4ff',
    boardDark: '#4a80b0',
    boardBorder: '#88c8ff',
    accent: '#88c8ff',
    accentGlow: 'rgba(136,200,255,0.4)',
    cardBg: 'rgba(136,200,255,0.07)',
    cardBorder: 'rgba(136,200,255,0.2)',
    text: '#d0eeff',
    subtext: '#88aac8',
    btnPrimary: 'linear-gradient(135deg, #88c8ff, #4488cc)',
    btnText: '#0a1520',
    font: '"Raleway", sans-serif',
    fontBody: '"Nunito", sans-serif',
    highlightMove: 'rgba(136,200,255,0.4)',
    pieceSet: 'classic',
  },
  midnight: {
    name: 'Midnight Gold',
    emoji: '🌙',
    bg: 'linear-gradient(135deg, #080810 0%, #10101e 50%, #080812 100%)',
    boardLight: '#2a2a4a',
    boardDark: '#141428',
    boardBorder: '#8060ff',
    accent: '#a080ff',
    accentGlow: 'rgba(160,128,255,0.4)',
    cardBg: 'rgba(160,128,255,0.07)',
    cardBorder: 'rgba(160,128,255,0.2)',
    text: '#e0d8ff',
    subtext: '#9088b8',
    btnPrimary: 'linear-gradient(135deg, #a080ff, #6040cc)',
    btnText: '#080810',
    font: '"Space Grotesk", sans-serif',
    fontBody: '"DM Sans", sans-serif',
    highlightMove: 'rgba(160,128,255,0.4)',
    pieceSet: 'classic',
  },
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState('classic');

  const theme = themes[currentTheme];

  return (
    <ThemeContext.Provider value={{ theme, currentTheme, setCurrentTheme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
