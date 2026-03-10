import { useState, useEffect, useRef } from 'react';
import './monsters.css';

const PX = 6;

/*
 * ~12x8 green slime sprite, drawn with box-shadow pixel art.
 * Row 0 = top. Coordinates are (col, row).
 *
 * Color key:
 *   L = #5ddb6e  (light green)
 *   M = #45c456  (medium green)
 *   D = #3a9a40  (dark green)
 *   W = #ffffff  (eye white)
 *   P = #1a1a2e  (pupil / dark)
 */
function buildShadow() {
  const pixels = [
    // Row 0 — top highlights
    { x: 3, y: 0, c: '#5ddb6e' },
    { x: 4, y: 0, c: '#5ddb6e' },
    { x: 5, y: 0, c: '#5ddb6e' },
    { x: 6, y: 0, c: '#5ddb6e' },
    { x: 7, y: 0, c: '#5ddb6e' },
    { x: 8, y: 0, c: '#5ddb6e' },

    // Row 1
    { x: 2, y: 1, c: '#5ddb6e' },
    { x: 3, y: 1, c: '#5ddb6e' },
    { x: 4, y: 1, c: '#45c456' },
    { x: 5, y: 1, c: '#45c456' },
    { x: 6, y: 1, c: '#45c456' },
    { x: 7, y: 1, c: '#45c456' },
    { x: 8, y: 1, c: '#5ddb6e' },
    { x: 9, y: 1, c: '#5ddb6e' },

    // Row 2 — eyes row
    { x: 1, y: 2, c: '#45c456' },
    { x: 2, y: 2, c: '#45c456' },
    { x: 3, y: 2, c: '#ffffff' },
    { x: 4, y: 2, c: '#1a1a2e' },
    { x: 5, y: 2, c: '#45c456' },
    { x: 6, y: 2, c: '#45c456' },
    { x: 7, y: 2, c: '#ffffff' },
    { x: 8, y: 2, c: '#1a1a2e' },
    { x: 9, y: 2, c: '#45c456' },
    { x: 10, y: 2, c: '#45c456' },

    // Row 3 — below eyes / mouth
    { x: 1, y: 3, c: '#45c456' },
    { x: 2, y: 3, c: '#45c456' },
    { x: 3, y: 3, c: '#45c456' },
    { x: 4, y: 3, c: '#45c456' },
    { x: 5, y: 3, c: '#3a9a40' },
    { x: 6, y: 3, c: '#3a9a40' },
    { x: 7, y: 3, c: '#45c456' },
    { x: 8, y: 3, c: '#45c456' },
    { x: 9, y: 3, c: '#45c456' },
    { x: 10, y: 3, c: '#45c456' },

    // Row 4 — body
    { x: 0, y: 4, c: '#45c456' },
    { x: 1, y: 4, c: '#45c456' },
    { x: 2, y: 4, c: '#3a9a40' },
    { x: 3, y: 4, c: '#3a9a40' },
    { x: 4, y: 4, c: '#3a9a40' },
    { x: 5, y: 4, c: '#3a9a40' },
    { x: 6, y: 4, c: '#3a9a40' },
    { x: 7, y: 4, c: '#3a9a40' },
    { x: 8, y: 4, c: '#3a9a40' },
    { x: 9, y: 4, c: '#3a9a40' },
    { x: 10, y: 4, c: '#45c456' },
    { x: 11, y: 4, c: '#45c456' },

    // Row 5 — lower body
    { x: 0, y: 5, c: '#3a9a40' },
    { x: 1, y: 5, c: '#3a9a40' },
    { x: 2, y: 5, c: '#3a9a40' },
    { x: 3, y: 5, c: '#3a9a40' },
    { x: 4, y: 5, c: '#3a9a40' },
    { x: 5, y: 5, c: '#3a9a40' },
    { x: 6, y: 5, c: '#3a9a40' },
    { x: 7, y: 5, c: '#3a9a40' },
    { x: 8, y: 5, c: '#3a9a40' },
    { x: 9, y: 5, c: '#3a9a40' },
    { x: 10, y: 5, c: '#3a9a40' },
    { x: 11, y: 5, c: '#3a9a40' },

    // Row 6 — bottom drips / base
    { x: 1, y: 6, c: '#3a9a40' },
    { x: 2, y: 6, c: '#3a9a40' },
    { x: 3, y: 6, c: '#3a9a40' },
    { x: 4, y: 6, c: '#3a9a40' },
    { x: 5, y: 6, c: '#3a9a40' },
    { x: 6, y: 6, c: '#3a9a40' },
    { x: 7, y: 6, c: '#3a9a40' },
    { x: 8, y: 6, c: '#3a9a40' },
    { x: 9, y: 6, c: '#3a9a40' },
    { x: 10, y: 6, c: '#3a9a40' },

    // Row 7 — drip feet
    { x: 0, y: 7, c: '#3a9a40' },
    { x: 3, y: 7, c: '#3a9a40' },
    { x: 8, y: 7, c: '#3a9a40' },
    { x: 11, y: 7, c: '#3a9a40' },
  ];

  return pixels
    .map((p) => `${p.x * PX}px ${p.y * PX}px 0 ${PX - 1}px ${p.c}`)
    .join(',\n');
}

const BOX_SHADOW = buildShadow();

export default function Slimey({ state = 'idle', spellClass = '' }) {
  const [posX, setPosX] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = right, -1 = left
  const dirRef = useRef(1);
  const posRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextPos = posRef.current + dirRef.current * 2;

      if (nextPos > 120) {
        dirRef.current = -1;
        setDirection(-1);
      } else if (nextPos < -120) {
        dirRef.current = 1;
        setDirection(1);
      }

      posRef.current += dirRef.current * 2;
      setPosX(posRef.current);
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const stateClass = state === 'shocked' ? 'shocked' : state === 'hit' ? 'hit' : state === 'frozen' ? 'frozen' : '';

  return (
    <div
      className={`monster-container ${stateClass} ${spellClass}`}
      style={{
        bottom: '60px',
        left: `calc(25% + ${posX}px)`,
        transform: `scaleX(${direction})`,
      }}
    >
      <div
        style={{
          animation: state === 'frozen' ? 'none' : 'idle-bounce 0.8s ease-in-out infinite',
        }}
      >
        <div
          className="monster-sprite"
          style={{ boxShadow: BOX_SHADOW }}
        />
      </div>
      <div
        style={{
          marginTop: `${8 * PX + 8}px`,
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '8px',
          color: '#5ddb6e',
          textAlign: 'center',
          width: `${12 * PX}px`,
          transform: `scaleX(${direction})`,
        }}
      >
        Slimey
      </div>
    </div>
  );
}
