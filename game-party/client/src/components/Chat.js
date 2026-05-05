import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import './Chat.css';

export default function Chat({ roomCode, playerName }) {
  const { theme } = useTheme();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!socket) return;
    socket.on('new_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    return () => socket.off('new_message');
  }, [socket]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;
    socket.emit('send_message', { roomCode, message: input.trim(), playerName });
    setInput('');
  };

  return (
    <div className="chat-panel" style={{ background: theme.cardBg, border: `1px solid ${theme.cardBorder}` }}>
      <h3 className="chat-title" style={{ color: theme.accent, fontFamily: theme.font }}>Chat</h3>
      <div className="chat-messages">
        {messages.length === 0 && (
          <p className="chat-empty" style={{ color: theme.subtext }}>Say hello! 👋</p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`chat-msg ${msg.playerName === playerName ? 'own' : 'other'}`}>
            <span className="msg-name" style={{ color: theme.accent }}>{msg.playerName}</span>
            <span className="msg-text" style={{ color: theme.text }}>{msg.message}</span>
            <span className="msg-time" style={{ color: theme.subtext }}>{msg.time}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="chat-input-row">
        <input
          className="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Message..."
          style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid ${theme.cardBorder}`, color: theme.text }}
        />
        <button
          className="chat-send"
          onClick={sendMessage}
          style={{ background: theme.btnPrimary, color: theme.btnText }}
        >
          ➤
        </button>
      </div>
    </div>
  );
}
