import { useEffect, useState } from 'react';
import { useSpell } from '../context/SpellContext';
import { SPELLS } from '../data/spells';
import './UnlockNotification.css';

export default function UnlockNotification() {
  const { state, dispatch } = useSpell();
  const [visible, setVisible] = useState(false);
  const [spell, setSpell] = useState(null);

  useEffect(() => {
    if (state.lastUnlocked) {
      const found = SPELLS.find(s => s.id === state.lastUnlocked);
      setSpell(found);
      setVisible(true);

      const timer = setTimeout(() => {
        setVisible(false);
        dispatch({ type: 'CLEAR_LAST_UNLOCK' });
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [state.lastUnlocked, dispatch]);

  if (!visible || !spell) return null;

  return (
    <div className="unlock-overlay">
      <div className="unlock-popup" style={{ '--spell-color': spell.color }}>
        <div className="unlock-stars">&#10022; &#10022; &#10022;</div>
        <div className="unlock-title">New Spell Unlocked!</div>
        <div className="unlock-spell-name">{spell.name}</div>
        <div className="unlock-desc">{spell.description}</div>
        <div className="unlock-hint">Check the Spellbook below</div>
      </div>
    </div>
  );
}
