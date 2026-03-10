import './SpellResult.css';

export default function SpellResult({ spell }) {
  return (
    <div className="spell-result" style={{ '--spell-color': spell.color }}>
      <div className="spell-result-name">{spell.name}!</div>
    </div>
  );
}
