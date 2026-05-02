import { useState, useEffect, useRef } from 'react';
import SpellEffects from '../effects/SpellEffects';
import './monsters.css';

const PX = 6;

function buildShadow() {
  const pixels = [
    { x: 3, y: 0, c: '#5ddb6e' }, { x: 4, y: 0, c: '#5ddb6e' }, { x: 5, y: 0, c: '#5ddb6e' },
    { x: 6, y: 0, c: '#5ddb6e' }, { x: 7, y: 0, c: '#5ddb6e' }, { x: 8, y: 0, c: '#5ddb6e' },
    { x: 2, y: 1, c: '#5ddb6e' }, { x: 3, y: 1, c: '#5ddb6e' }, { x: 4, y: 1, c: '#45c456' },
    { x: 5, y: 1, c: '#45c456' }, { x: 6, y: 1, c: '#45c456' }, { x: 7, y: 1, c: '#45c456' },
    { x: 8, y: 1, c: '#5ddb6e' }, { x: 9, y: 1, c: '#5ddb6e' },
    { x: 1, y: 2, c: '#45c456' }, { x: 2, y: 2, c: '#45c456' }, { x: 3, y: 2, c: '#ffffff' },
    { x: 4, y: 2, c: '#1a1a2e' }, { x: 5, y: 2, c: '#45c456' }, { x: 6, y: 2, c: '#45c456' },
    { x: 7, y: 2, c: '#ffffff' }, { x: 8, y: 2, c: '#1a1a2e' }, { x: 9, y: 2, c: '#45c456' },
    { x: 10, y: 2, c: '#45c456' },
    { x: 1, y: 3, c: '#45c456' }, { x: 2, y: 3, c: '#45c456' }, { x: 3, y: 3, c: '#45c456' },
    { x: 4, y: 3, c: '#45c456' }, { x: 5, y: 3, c: '#3a9a40' }, { x: 6, y: 3, c: '#3a9a40' },
    { x: 7, y: 3, c: '#45c456' }, { x: 8, y: 3, c: '#45c456' }, { x: 9, y: 3, c: '#45c456' },
    { x: 10, y: 3, c: '#45c456' },
    { x: 0, y: 4, c: '#45c456' }, { x: 1, y: 4, c: '#45c456' }, { x: 2, y: 4, c: '#3a9a40' },
    { x: 3, y: 4, c: '#3a9a40' }, { x: 4, y: 4, c: '#3a9a40' }, { x: 5, y: 4, c: '#3a9a40' },
    { x: 6, y: 4, c: '#3a9a40' }, { x: 7, y: 4, c: '#3a9a40' }, { x: 8, y: 4, c: '#3a9a40' },
    { x: 9, y: 4, c: '#3a9a40' }, { x: 10, y: 4, c: '#45c456' }, { x: 11, y: 4, c: '#45c456' },
    { x: 0, y: 5, c: '#3a9a40' }, { x: 1, y: 5, c: '#3a9a40' }, { x: 2, y: 5, c: '#3a9a40' },
    { x: 3, y: 5, c: '#3a9a40' }, { x: 4, y: 5, c: '#3a9a40' }, { x: 5, y: 5, c: '#3a9a40' },
    { x: 6, y: 5, c: '#3a9a40' }, { x: 7, y: 5, c: '#3a9a40' }, { x: 8, y: 5, c: '#3a9a40' },
    { x: 9, y: 5, c: '#3a9a40' }, { x: 10, y: 5, c: '#3a9a40' }, { x: 11, y: 5, c: '#3a9a40' },
    { x: 1, y: 6, c: '#3a9a40' }, { x: 2, y: 6, c: '#3a9a40' }, { x: 3, y: 6, c: '#3a9a40' },
    { x: 4, y: 6, c: '#3a9a40' }, { x: 5, y: 6, c: '#3a9a40' }, { x: 6, y: 6, c: '#3a9a40' },
    { x: 7, y: 6, c: '#3a9a40' }, { x: 8, y: 6, c: '#3a9a40' }, { x: 9, y: 6, c: '#3a9a40' },
    { x: 10, y: 6, c: '#3a9a40' },
    { x: 0, y: 7, c: '#3a9a40' }, { x: 3, y: 7, c: '#3a9a40' },
    { x: 8, y: 7, c: '#3a9a40' }, { x: 11, y: 7, c: '#3a9a40' },
  ];
  return pixels.map(p => `${p.x * PX}px ${p.y * PX}px 0 ${PX - 1}px ${p.c}`).join(',');
}

const BOX_SHADOW = buildShadow();

export default function Slimey({ state = 'idle', spellClass = '' }) {
  const [posX, setPosX] = useState(0);
  const [facingRight, setFacingRight] = useState(true);
  const dirRef = useRef(1);
  const posRef = useRef(0);

  useEffect(() => {
    if (state === 'frozen' || state === 'hit') return;
    const interval = setInterval(() => {
      const next = posRef.current + dirRef.current * 1.2;
      if (next > 90) { dirRef.current = -1; setFacingRight(false); }
      else if (next < -90) { dirRef.current = 1; setFacingRight(true); }
      posRef.current += dirRef.current * 1.2;
      setPosX(posRef.current);
    }, 160);
    return () => clearInterval(interval);
  }, [state]);

  const stateClass = state === 'shocked' ? 'shocked' : state === 'startled' ? 'startled' : state === 'hit' ? 'hit' : state === 'frozen' ? 'frozen' : '';

  return (
    <div
      className={`monster-container ${stateClass}`}
      style={{
        bottom: '100px',
        left: `calc(25% + ${posX}px)`,
      }}
    >
      {/* Direction flip wrapper — OUTSIDE spell wrapper so transformOrigin stays correct */}
      <div style={{ transform: `scaleX(${facingRight ? 1 : -1})` }}>
        {/* Spell animation wrapper */}
        <div className={spellClass || undefined} style={{
          transformOrigin: (spellClass.includes('shrinkify') || spellClass.includes('gigantify'))
            ? '33px 48px'  /* bottom-center: grow/shrink from ground */
            : '33px 21px', /* visual center: spin in place */
        }}>
          <div style={{ position: 'relative', animation: state === 'frozen' ? 'none' : 'idle-bounce 0.8s ease-in-out infinite' }}>
            <div className="monster-sprite" style={{ boxShadow: BOX_SHADOW }} />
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
