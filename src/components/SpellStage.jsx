import './SpellStage.css';
import MonsterArena from './MonsterArena';
import CastingArea from './CastingArea';

export default function SpellStage() {
  return (
    <section className="spell-stage">
      <div className="arena-panel">
        <MonsterArena />
      </div>
      <div className="divider" />
      <div className="casting-panel">
        <CastingArea />
      </div>
    </section>
  );
}
