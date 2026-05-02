import { SPELLS } from '../data/spells';
import { useSpell } from '../context/SpellContext';
import './SpellPage.css';

const GESTURE_DIAGRAMS = {
  circle: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <circle cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="40" cy="10" r="4" fill="currentColor" />
    </svg>
  ),
  triangle: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <polygon points="40,10 70,65 10,65" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="40" cy="10" r="4" fill="currentColor" />
    </svg>
  ),
  zigzag: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <polyline points="10,15 70,15 10,65 70,65" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="10" cy="15" r="4" fill="currentColor" />
    </svg>
  ),
  star: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      {/* Pentagram: one-stroke star path top→bottom-right→upper-left→upper-right→bottom-left→top */}
      <polyline points="40,5 62,73 5,28 75,28 18,73 40,5" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="40" cy="5" r="4" fill="currentColor" />
    </svg>
  ),
  arrow: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      {/* Stroke 1: shaft */}
      <line x1="10" y1="40" x2="60" y2="40" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="10" cy="40" r="4" fill="currentColor" />
      {/* Stroke 2: arrowhead */}
      <polyline points="48,22 65,40 48,58" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="48" cy="22" r="3" fill="currentColor" opacity="0.6" />
    </svg>
  ),
  spiral: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <path d="M40,40 C40,30 50,25 55,32 C60,40 52,50 42,48 C32,46 28,36 32,28 C36,20 50,18 58,26 C66,34 62,52 50,56 C38,60 24,52 22,40"
        fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="5 3" />
      <circle cx="40" cy="40" r="3" fill="currentColor" />
    </svg>
  ),
  rectangle: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <rect x="12" y="18" width="56" height="44" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" rx="2" />
      <circle cx="12" cy="18" r="4" fill="currentColor" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <polyline points="10,40 30,65 70,15" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="10" cy="40" r="4" fill="currentColor" />
    </svg>
  ),
  wshape: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <polyline points="10,20 25,65 40,30 55,65 70,20" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="10" cy="20" r="4" fill="currentColor" />
    </svg>
  ),
};

export default function SpellPage({ spellIndex }) {
  const { state } = useSpell();
  const spell = SPELLS[spellIndex];

  if (!spell) {
    return (
      <div className="spell-page empty-page">
        <div className="page-content">
          <p className="empty-text">~ fin ~</p>
        </div>
      </div>
    );
  }

  const isUnlocked = state.unlockedSpells.includes(spell.id);

  return (
    <div className="spell-page" style={{ '--spell-color': spell.color }}>
      {/* Pixel corner ornaments */}
      <div className="page-corner top-left" />
      <div className="page-corner top-right" />
      <div className="page-corner bottom-left" />
      <div className="page-corner bottom-right" />
      {/* Decorative top/bottom dividers */}
      <div className="page-divider top-divider" />
      <div className="page-divider bottom-divider" />
      <div className="page-content">
        <div className="page-number">&mdash; {spellIndex + 1} &mdash;</div>
        {isUnlocked ? (
          <>
            <h3 className="spell-name">{spell.name}</h3>
            <div className="gesture-diagram" style={{ color: spell.color }}>
              {GESTURE_DIAGRAMS[spell.gesture]}
            </div>
            <p className="spell-description">{spell.description}</p>
            <div className="spell-badge">&#10003; Mastered</div>
          </>
        ) : (
          <>
            <h3 className="spell-name locked">???</h3>
            <div className="gesture-diagram locked">
              <div className="locked-icon">?</div>
            </div>
            <p className="spell-description locked">Draw the correct gesture to unlock this spell...</p>
          </>
        )}
      </div>
    </div>
  );
}
