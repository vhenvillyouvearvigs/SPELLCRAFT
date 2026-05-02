import { useState, useEffect, useRef } from 'react';
import SpellEffects from '../effects/SpellEffects';
import './monsters.css';

const PX = 6;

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
  const [posY, setPosY] = useState(0);
  const [facingRight, setFacingRight] = useState(true);
  const dirRef = useRef(1);
  const posRef = useRef(0);
  const timeRef = useRef(0);

  useEffect(() => {
    if (state === 'frozen' || state === 'hit') return;
    const interval = setInterval(() => {
      // X movement — fast, erratic
      const nextX = posRef.current + dirRef.current * 4;
      if (nextX > 160) { dirRef.current = -1; setFacingRight(false); }
      else if (nextX < -160) { dirRef.current = 1; setFacingRight(true); }
      posRef.current += dirRef.current * 4;
      setPosX(posRef.current);

      // Y movement — quick sinusoidal bob
      timeRef.current += 0.12;
      setPosY(Math.sin(timeRef.current) * 30);
    }, 70);

    return () => clearInterval(interval);
  }, [state]);

  const stateClass = state === 'shocked' ? 'shocked' : state === 'startled' ? 'startled' : state === 'hit' ? 'hit' : state === 'frozen' ? 'frozen' : '';

  return (
    <div
      className={`monster-container ${stateClass}`}
      style={{
        bottom: `${160 + posY}px`,
        left: `calc(60% + ${posX}px)`,
      }}
    >
      {/* Direction flip wrapper — OUTSIDE spell wrapper so transformOrigin stays correct */}
      <div style={{ transform: `scaleX(${facingRight ? 1 : -1})` }}>
        {/* Spell animation wrapper */}
        <div className={spellClass || undefined} style={{ transformOrigin: '33px 21px' }}>
          <div
            style={{
              position: 'relative',
              animation: state === 'frozen' ? 'none' : 'flap 0.4s ease-in-out infinite',
            }}
          >
            <div
              className="monster-sprite"
              style={{ boxShadow: BOX_SHADOW }}
            />
            {(state === 'hit' || state === 'frozen') && (
              <div className="monster-effect-anchor" style={{ top: 21, left: 33 }}>
                <SpellEffects />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
