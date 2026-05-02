import './SpellResult.css';

export default function SpellResult({ spell, isFail }) {
  return (
    <div className={`spell-result ${isFail ? 'spell-fail' : ''}`} style={{ '--spell-color': spell.color }}>
      <div className="spell-result-name">{isFail ? spell.name : `${spell.name}!`}</div>
    </div>
  );
}
