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
  line: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <line x1="10" y1="40" x2="70" y2="40" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="10" cy="40" r="4" fill="currentColor" />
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
