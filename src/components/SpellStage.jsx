import './SpellStage.css';
import MonsterArena from './MonsterArena';
import CastingArea from './CastingArea';

export default function SpellStage() {
  return (
    <section className="spell-stage">
      <div className="arena-panel">
        <div className="panel-label">&#9670; Monster Arena &#9670;</div>
        <MonsterArena />
      </div>
      <div className="divider">
        <div className="divider-gem" />
      </div>
      <div className="casting-panel">
        <div className="panel-label">&#9670; Casting Chamber &#9670;</div>
        <CastingArea />
      </div>
    </section>
  );
}
