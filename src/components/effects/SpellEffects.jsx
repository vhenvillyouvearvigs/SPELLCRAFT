import { useSpell } from '../../context/SpellContext';
import './SpellEffects.css';

export default function SpellEffects() {
  const { state } = useSpell();
  const { activeCast } = state;
  if (!activeCast) return null;
  return <EffectVisual type={activeCast.spellId} />;
}

function EffectVisual({ type }) {
  switch (type) {
    case 'bubblify':
      return (
        <div className="bubble-effect">
          <div className="bubble" />
          <div className="bubble small" />
          <div className="bubble tiny" />
        </div>
      );
    case 'pyro':
      return (
        <div className="fire-effect">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flame-pixel" style={{
              left: `${20 + Math.random() * 60}%`,
              animationDelay: `${i * 0.1}s`,
            }} />
          ))}
        </div>
      );
    case 'zappify':
      return (
        <div className="lightning-effect">
          <div className="bolt" />
          <div className="flash-overlay" />
        </div>
      );
    case 'shrinkify':
      return (
        <div className="shrink-stars">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="shrink-star" style={{
              left: `${10 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.15}s`,
            }}>&#10022;</div>
          ))}
        </div>
      );
    case 'freezify':
      return (
        <div className="freeze-effect">
          <div className="ice-block" />
          {[...Array(6)].map((_, i) => (
            <div key={i} className="ice-shard" style={{
              left: `${10 + i * 15}%`,
              animationDelay: `${1.5 + i * 0.1}s`,
            }} />
          ))}
        </div>
      );
    default:
      return null;
  }
}
