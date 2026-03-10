import { createContext, useContext, useReducer, useEffect } from 'react';

const SpellContext = createContext(null);

const STORAGE_KEY = 'pixel-spellcraft-unlocks';

function loadUnlocks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function spellReducer(state, action) {
  switch (action.type) {
    case 'UNLOCK_SPELL': {
      if (state.unlockedSpells.includes(action.spellId)) {
        return state;
      }
      return {
        ...state,
        unlockedSpells: [...state.unlockedSpells, action.spellId],
        lastUnlocked: action.spellId,
      };
    }
    case 'CLEAR_LAST_UNLOCK':
      return { ...state, lastUnlocked: null };
    case 'CAST_SPELL':
      return {
        ...state,
        activeCast: action.payload,
      };
    case 'CLEAR_CAST':
      return { ...state, activeCast: null };
    default:
      return state;
  }
}

export function SpellProvider({ children }) {
  const [state, dispatch] = useReducer(spellReducer, {
    unlockedSpells: loadUnlocks(),
    lastUnlocked: null,
    activeCast: null,
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.unlockedSpells));
  }, [state.unlockedSpells]);

  return (
    <SpellContext.Provider value={{ state, dispatch }}>
      {children}
    </SpellContext.Provider>
  );
}

export function useSpell() {
  const context = useContext(SpellContext);
  if (!context) throw new Error('useSpell must be used within SpellProvider');
  return context;
}
