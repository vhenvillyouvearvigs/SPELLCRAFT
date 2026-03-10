import { useState, useEffect, useRef } from 'react';
import './monsters.css';

const PX = 6;

/*
 * ~12x8 purple bat sprite, drawn with box-shadow pixel art.
 * Features: pointed ears, yellow eyes, fangs, spread wings.
 *
 * Color key:
 *   A = #7c3aed  (primary purple)
 *   B = #8b5cf6  (medium purple)
 *   C = #a78bfa  (light purple)
 *   D = #6d28d9  (dark purple)
 *   Y = #ffff00  (yellow eyes)
 *   W = #ffffff  (fangs / eye highlights)
 */
function buildShadow() {
  const pixels = [
    // Row 0 — ear tips
    { x: 1, y: 0, c: '#6d28d9' },
    { x: 10, y: 0, c: '#6d28d9' },

    // Row 1 — ears + head top
    { x: 1, y: 1, c: '#7c3aed' },
    { x: 2, y: 1, c: '#7c3aed' },
    { x: 4, y: 1, c: '#8b5cf6' },
    { x: 5, y: 1, c: '#8b5cf6' },
    { x: 6, y: 1, c: '#8b5cf6' },
    { x: 7, y: 1, c: '#8b5cf6' },
    { x: 9, y: 1, c: '#7c3aed' },
    { x: 10, y: 1, c: '#7c3aed' },

    // Row 2 — head with eyes
    { x: 2, y: 2, c: '#7c3aed' },
    { x: 3, y: 2, c: '#8b5cf6' },
    { x: 4, y: 2, c: '#ffff00' },
    { x: 5, y: 2, c: '#8b5cf6' },
    { x: 6, y: 2, c: '#8b5cf6' },
    { x: 7, y: 2, c: '#ffff00' },
    { x: 8, y: 2, c: '#8b5cf6' },
    { x: 9, y: 2, c: '#7c3aed' },

    // Row 3 — face with fangs
    { x: 3, y: 3, c: '#7c3aed' },
    { x: 4, y: 3, c: '#7c3aed' },
    { x: 5, y: 3, c: '#ffffff' },
    { x: 6, y: 3, c: '#ffffff' },
    { x: 7, y: 3, c: '#7c3aed' },
    { x: 8, y: 3, c: '#7c3aed' },

    // Row 4 — fang tips + wing spread
    { x: 0, y: 4, c: '#a78bfa' },
    { x: 1, y: 4, c: '#8b5cf6' },
    { x: 2, y: 4, c: '#8b5cf6' },
    { x: 3, y: 4, c: '#7c3aed' },
    { x: 4, y: 4, c: '#6d28d9' },
    { x: 5, y: 4, c: '#6d28d9' },
    { x: 6, y: 4, c: '#6d28d9' },
    { x: 7, y: 4, c: '#6d28d9' },
    { x: 8, y: 4, c: '#7c3aed' },
    { x: 9, y: 4, c: '#8b5cf6' },
    { x: 10, y: 4, c: '#8b5cf6' },
    { x: 11, y: 4, c: '#a78bfa' },

    // Row 5 — wings spread wide
    { x: 0, y: 5, c: '#8b5cf6' },
    { x: 1, y: 5, c: '#7c3aed' },
    { x: 2, y: 5, c: '#a78bfa' },
    { x: 3, y: 5, c: '#8b5cf6' },
    { x: 4, y: 5, c: '#6d28d9' },
    { x: 5, y: 5, c: '#6d28d9' },
    { x: 6, y: 5, c: '#6d28d9' },
    { x: 7, y: 5, c: '#6d28d9' },
    { x: 8, y: 5, c: '#8b5cf6' },
    { x: 9, y: 5, c: '#a78bfa' },
    { x: 10, y: 5, c: '#7c3aed' },
    { x: 11, y: 5, c: '#8b5cf6' },

    // Row 6 — wing tips + body
    { x: 0, y: 6, c: '#a78bfa' },
    { x: 1, y: 6, c: '#a78bfa' },
    { x: 4, y: 6, c: '#7c3aed' },
    { x: 5, y: 6, c: '#6d28d9' },
    { x: 6, y: 6, c: '#6d28d9' },
    { x: 7, y: 6, c: '#7c3aed' },
    { x: 10, y: 6, c: '#a78bfa' },
    { x: 11, y: 6, c: '#a78bfa' },

    // Row 7 — feet
    { x: 4, y: 7, c: '#6d28d9' },
    { x: 5, y: 7, c: '#6d28d9' },
    { x: 6, y: 7, c: '#6d28d9' },
    { x: 7, y: 7, c: '#6d28d9' },
  ];

  return pixels
    .map((p) => `${p.x * PX}px ${p.y * PX}px 0 ${PX - 1}px ${p.c}`)
    .join(',\n');
}

const BOX_SHADOW = buildShadow();

export default function Batty({ state = 'idle', spellClass = '' }) {
  const [posX, setPosX] = useState(0);
  const [direction, setDirection] = useState(1);
  const dirRef = useRef(1);
  const posRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextPos = posRef.current + dirRef.current * 3;

      if (nextPos > 130) {
        dirRef.current = -1;
        setDirection(-1);
      } else if (nextPos < -130) {
        dirRef.current = 1;
        setDirection(1);
      }

      posRef.current += dirRef.current * 3;
      setPosX(posRef.current);
    }, 120);

    return () => clearInterval(interval);
  }, []);

  const stateClass = state === 'shocked' ? 'shocked' : state === 'hit' ? 'hit' : state === 'frozen' ? 'frozen' : '';

  return (
    <div
      className={`monster-container ${stateClass} ${spellClass}`}
      style={{
        bottom: '160px',
        left: `calc(60% + ${posX}px)`,
        transform: `scaleX(${direction})`,
      }}
    >
      <div
        style={{
          animation: state === 'frozen' ? 'none' : 'float-updown 1.5s ease-in-out infinite',
        }}
      >
        <div
          style={{
            animation: state === 'frozen' ? 'none' : 'flap 0.4s ease-in-out infinite',
          }}
        >
          <div
            className="monster-sprite"
            style={{ boxShadow: BOX_SHADOW }}
          />
        </div>
      </div>
      <div
        style={{
          marginTop: `${8 * PX + 8}px`,
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '8px',
          color: '#a78bfa',
          textAlign: 'center',
          width: `${12 * PX}px`,
          transform: `scaleX(${direction})`,
        }}
      >
        Batty
      </div>
    </div>
  );
}
