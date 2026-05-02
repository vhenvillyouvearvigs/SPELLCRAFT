import { useState, useEffect, useRef } from 'react';
import SpellEffects from '../effects/SpellEffects';
import './monsters.css';

const PX = 6;

function buildShadow() {
  const pixels = [
    // Row 0 — flame tip
    { x: 3, y: 0, c: '#ffb347' },
    { x: 4, y: 0, c: '#ffb347' },

    // Row 1 — flame flicker
    { x: 2, y: 1, c: '#ffb347' },
    { x: 3, y: 1, c: '#ff8c42' },
    { x: 4, y: 1, c: '#ff8c42' },
    { x: 5, y: 1, c: '#ffb347' },

    // Row 2 — flame body top
    { x: 1, y: 2, c: '#ff8c42' },
    { x: 2, y: 2, c: '#ff6b35' },
    { x: 3, y: 2, c: '#ff6b35' },
    { x: 4, y: 2, c: '#ff6b35' },
    { x: 5, y: 2, c: '#ff6b35' },
    { x: 6, y: 2, c: '#ff8c42' },

    // Row 3 — head top
    { x: 1, y: 3, c: '#ff6b35' },
    { x: 2, y: 3, c: '#ff6b35' },
    { x: 3, y: 3, c: '#e85d26' },
    { x: 4, y: 3, c: '#e85d26' },
    { x: 5, y: 3, c: '#ff6b35' },
    { x: 6, y: 3, c: '#ff6b35' },

    // Row 4 — eyes row
    { x: 1, y: 4, c: '#e85d26' },
    { x: 2, y: 4, c: '#ffffff' },
    { x: 3, y: 4, c: '#1a1a2e' },
    { x: 4, y: 4, c: '#e85d26' },
    { x: 5, y: 4, c: '#ffffff' },
    { x: 6, y: 4, c: '#1a1a2e' },
    { x: 7, y: 4, c: '#e85d26' },

    // Row 5 — mouth area
    { x: 1, y: 5, c: '#e85d26' },
    { x: 2, y: 5, c: '#e85d26' },
    { x: 3, y: 5, c: '#cc4a1a' },
    { x: 4, y: 5, c: '#cc4a1a' },
    { x: 5, y: 5, c: '#e85d26' },
    { x: 6, y: 5, c: '#e85d26' },

    // Row 6 — body
    { x: 0, y: 6, c: '#e85d26' },
    { x: 1, y: 6, c: '#cc4a1a' },
    { x: 2, y: 6, c: '#cc4a1a' },
    { x: 3, y: 6, c: '#cc4a1a' },
    { x: 4, y: 6, c: '#cc4a1a' },
    { x: 5, y: 6, c: '#cc4a1a' },
    { x: 6, y: 6, c: '#cc4a1a' },
    { x: 7, y: 6, c: '#e85d26' },

    // Row 7 — lower body
    { x: 1, y: 7, c: '#cc4a1a' },
    { x: 2, y: 7, c: '#cc4a1a' },
    { x: 3, y: 7, c: '#cc4a1a' },
    { x: 4, y: 7, c: '#cc4a1a' },
    { x: 5, y: 7, c: '#cc4a1a' },
    { x: 6, y: 7, c: '#cc4a1a' },

    // Row 8 — base / tail start
    { x: 2, y: 8, c: '#e85d26' },
    { x: 3, y: 8, c: '#e85d26' },
    { x: 4, y: 8, c: '#e85d26' },
    { x: 5, y: 8, c: '#e85d26' },
    { x: 6, y: 8, c: '#ff6b35' },
    { x: 7, y: 8, c: '#ff8c42' },

    // Row 9 — flame tail tip
    { x: 3, y: 9, c: '#ff6b35' },
    { x: 4, y: 9, c: '#ff6b35' },
    { x: 7, y: 9, c: '#ffb347' },
  ];

  return pixels
    .map((p) => `${p.x * PX}px ${p.y * PX}px 0 ${PX - 1}px ${p.c}`)
    .join(',\n');
}

const BOX_SHADOW = buildShadow();

export default function Puffin({ state = 'idle', spellClass = '' }) {
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  const dirRef = useRef(1);
  const posRef = useRef(0);
  const timeRef = useRef(0);

  useEffect(() => {
    if (state === 'frozen' || state === 'hit') return;
    const interval = setInterval(() => {
      // Gentle X drift — slow and dreamy
      const nextX = posRef.current + dirRef.current * 0.8;
      if (nextX > 50) dirRef.current = -1;
      else if (nextX < -50) dirRef.current = 1;
      posRef.current += dirRef.current * 0.8;
      setPosX(posRef.current);

      // Y movement — lazy floating bob
      timeRef.current += 0.04;
      setPosY(Math.sin(timeRef.current) * 15);
    }, 140);

    return () => clearInterval(interval);
  }, [state]);

  const stateClass = state === 'shocked' ? 'shocked' : state === 'startled' ? 'startled' : state === 'hit' ? 'hit' : state === 'frozen' ? 'frozen' : '';

  return (
    <div
      className={`monster-container ${stateClass}`}
      style={{
        bottom: `${280 + posY}px`,
        left: `calc(40% + ${posX}px)`,
      }}
    >
      {/* Spell animation wrapper */}
      <div className={spellClass || undefined} style={{ transformOrigin: '21px 27px' }}>
        <div
          style={{
            position: 'relative',
            animation: state === 'frozen' ? 'none' : 'glow-pulse 1.5s ease-in-out infinite',
          }}
        >
          <div
            className="monster-sprite"
            style={{ boxShadow: BOX_SHADOW }}
          />
          {(state === 'hit' || state === 'frozen') && (
            <div className="monster-effect-anchor" style={{ top: 27, left: 21 }}>
              <SpellEffects />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
