import { useState, useEffect } from 'react';
import { useSpell } from '../context/SpellContext';
import { SPELLS } from '../data/spells';
import SpellPage from './SpellPage';
import './Spellbook.css';

export default function Spellbook() {
  const { state } = useSpell();
  const [currentPage, setCurrentPage] = useState(0);
  const [flipping, setFlipping] = useState(null);
  const totalPages = SPELLS.length;

  // Auto-flip to newly unlocked spell page after notification dismisses
  useEffect(() => {
    if (state.lastUnlocked) {
      const idx = SPELLS.findIndex(s => s.id === state.lastUnlocked);
      if (idx !== -1) {
        setTimeout(() => setCurrentPage(idx), 3500);
      }
    }
  }, [state.lastUnlocked]);

  const flipNext = () => {
    if (currentPage >= totalPages - 1 || flipping) return;
    setFlipping('next');
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setFlipping(null);
    }, 600);
  };

  const flipPrev = () => {
    if (currentPage <= 0 || flipping) return;
    setFlipping('prev');
    setTimeout(() => {
      setCurrentPage(prev => prev - 1);
      setFlipping(null);
    }, 600);
  };

  return (
    <section className="spellbook-section">
      <h2 className="spellbook-title">&#10022; Spellbook &#10022;</h2>
      <p className="spellbook-subtitle">
        {state.unlockedSpells.length} / {SPELLS.length} spells mastered
      </p>

      <div className="book">
        <div className="book-spine" />
        <div className="book-pages">
          <div className={`page page-left ${flipping === 'prev' ? 'flipping-prev' : ''}`}>
            <SpellPage spellIndex={currentPage} />
          </div>

          <div className={`page page-right ${flipping === 'next' ? 'flipping-next' : ''}`}>
            <SpellPage spellIndex={currentPage + 1} />
          </div>
        </div>

        <button
          className="page-nav prev"
          onClick={flipPrev}
          disabled={currentPage <= 0}
          aria-label="Previous page"
        >
          &#9664;
        </button>
        <button
          className="page-nav next"
          onClick={flipNext}
          disabled={currentPage >= totalPages - 1}
          aria-label="Next page"
        >
          &#9654;
        </button>
      </div>
    </section>
  );
}
