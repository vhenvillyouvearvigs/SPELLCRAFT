import { useMemo } from 'react';
import { useSpell } from '../context/SpellContext';
import Slimey from './monsters/Slimey';
import Batty from './monsters/Batty';
import Puffin from './monsters/Puffin';
import './MonsterArena.css';
import './effects/SpellEffects.css';

const MONSTERS = ['slimey', 'batty', 'puffin'];
const COMPONENTS = { slimey: Slimey, batty: Batty, puffin: Puffin };

export default function MonsterArena() {
  const { state } = useSpell();
  const { activeCast } = state;

  // Randomly assign shocked vs startled per monster per cast
  const reactions = useMemo(() => {
    if (!activeCast) return {};
    const result = {};
    MONSTERS.forEach(id => {
      if (id !== activeCast.targetMonster) {
        result[id] = Math.random() < 0.5 ? 'shocked' : 'startled';
      }
    });
    return result;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCast]);

  function getMonsterState(monsterId) {
    if (!activeCast) return 'idle';
    if (activeCast.targetMonster === monsterId) {
      if (activeCast.spellId === 'freezify') return 'frozen';
      return 'hit';
    }
    return reactions[monsterId] || 'shocked';
  }

  function getSpellClass(monsterId) {
    if (!activeCast || activeCast.targetMonster !== monsterId) return '';
    return `spell-target-${activeCast.spellId}`;
  }

  return (
    <div className="monster-arena">
      {/* Background scenery silhouettes */}
      <div className="arena-tree" style={{ left: '3%', height: 55, opacity: 0.18 }} />
      <div className="arena-tree" style={{ left: '11%', height: 75, opacity: 0.12 }} />
      <div className="arena-tree tall" style={{ left: '7%', height: 90, opacity: 0.08 }} />
      <div className="arena-tree" style={{ right: '4%', height: 50, opacity: 0.18 }} />
      <div className="arena-tree" style={{ right: '13%', height: 68, opacity: 0.12 }} />
      <div className="arena-tree tall" style={{ right: '9%', height: 85, opacity: 0.08 }} />
      <div className="arena-ground" />
      {MONSTERS.map(id => {
        const Component = COMPONENTS[id];
        return (
          <Component key={id} state={getMonsterState(id)} spellClass={getSpellClass(id)} />
        );
      })}
      {activeCast?.spellId === 'zappify' && (
        <div className="flash-overlay" />
      )}
    </div>
  );
}
