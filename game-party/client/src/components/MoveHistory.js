import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import './MoveHistory.css';

export default function MoveHistory({ moves }) {
  const { theme } = useTheme();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [moves]);

  const pairs = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({ n: Math.floor(i / 2) + 1, w: moves[i], b: moves[i + 1] });
  }

  return (
    <div className="move-history" style={{ background: theme.cardBg, border: `1px solid ${theme.cardBorder}` }}>
      <h3 className="mh-title" style={{ color: theme.accent, fontFamily: theme.font }}>Move History</h3>
      <div className="mh-list">
        {pairs.length === 0 && (
          <p className="mh-empty" style={{ color: theme.subtext }}>No moves yet</p>
        )}
        {pairs.map((pair) => (
          <div key={pair.n} className="mh-row">
            <span className="mh-num" style={{ color: theme.subtext }}>{pair.n}.</span>
            <span className="mh-move white" style={{ color: theme.text }}>{pair.w?.san}</span>
            <span className="mh-move black" style={{ color: theme.subtext }}>{pair.b?.san || ''}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
