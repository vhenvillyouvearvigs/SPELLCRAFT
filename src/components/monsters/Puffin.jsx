import './monsters.css';

const PX = 6;

/*
 * ~8x10 fire sprite with flame top, cute face, and flame tail.
 * Drawn with box-shadow pixel art.
 *
 * Color key:
 *   A = #ff6b35  (primary orange)
 *   B = #ff8c42  (medium orange)
 *   C = #ffb347  (light/yellow orange)
 *   D = #e85d26  (dark orange)
 *   E = #cc4a1a  (darkest orange)
 *   W = #ffffff  (eye white)
 *   P = #1a1a2e  (pupil)
 */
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
  const stateClass = state === 'shocked' ? 'shocked' : state === 'hit' ? 'hit' : state === 'frozen' ? 'frozen' : '';

  return (
    <div
      className={`monster-container ${stateClass} ${spellClass}`}
      style={{
        bottom: '280px',
        left: 'calc(40% - 30px)',
      }}
    >
      <div
        style={{
          animation: state === 'frozen' ? 'none' : 'float-updown 2s ease-in-out infinite, glow-pulse 1.5s ease-in-out infinite',
        }}
      >
        <div
          className="monster-sprite"
          style={{ boxShadow: BOX_SHADOW }}
        />
      </div>
      <div
        style={{
          marginTop: `${10 * PX + 8}px`,
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '8px',
          color: '#ffb347',
          textAlign: 'center',
          width: `${8 * PX}px`,
        }}
      >
        Puffin
      </div>
    </div>
  );
}
