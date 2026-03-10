import { useSpell } from '../context/SpellContext';
import Slimey from './monsters/Slimey';
import Batty from './monsters/Batty';
import Puffin from './monsters/Puffin';
import SpellEffects from './effects/SpellEffects';
import './MonsterArena.css';

const MONSTERS = ['slimey', 'batty', 'puffin'];
const COMPONENTS = { slimey: Slimey, batty: Batty, puffin: Puffin };

export default function MonsterArena() {
  const { state } = useSpell();
  const { activeCast } = state;

  function getMonsterState(monsterId) {
    if (!activeCast) return 'idle';
    if (activeCast.targetMonster === monsterId) {
      // Freeze stops the monster completely
      if (activeCast.spellId === 'freezify') return 'frozen';
      return 'hit';
    }
    return 'shocked';
  }

  function getSpellClass(monsterId) {
    if (!activeCast || activeCast.targetMonster !== monsterId) return '';
    return `spell-target-${activeCast.spellId}`;
  }

  return (
    <div className="monster-arena">
      <div className="arena-ground" />
      {MONSTERS.map(id => {
        const Component = COMPONENTS[id];
        const monsterState = getMonsterState(id);
        return (
          <div key={id} className={`monster-wrapper ${getSpellClass(id)}`}>
            <Component state={monsterState} />
          </div>
        );
      })}
      {activeCast && (
        <div className={`effect-anchor effect-target-${activeCast.targetMonster}`}>
          <SpellEffects />
        </div>
      )}
    </div>
  );
}
