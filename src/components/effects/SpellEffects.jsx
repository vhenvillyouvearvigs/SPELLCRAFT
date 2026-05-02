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
    case 'confuzzle':
      return (
        <div className="confuse-effect">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="dizzy-star" style={{
              animationDelay: `${i * 0.3}s`,
            }}>&#10022;</div>
          ))}
          <div className="dizzy-spiral" />
        </div>
      );
    case 'bouncify':
      return (
        <div className="bounce-effect">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="impact-line" style={{
              transform: `rotate(${i * 90}deg)`,
              animationDelay: `${i * 0.15}s`,
            }} />
          ))}
        </div>
      );
    case 'gustify':
      return (
        <div className="wind-effect">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="wind-streak" style={{
              top: `${10 + i * 14}%`,
              animationDelay: `${i * 0.12}s`,
            }} />
          ))}
          {[...Array(4)].map((_, i) => (
            <div key={`leaf-${i}`} className="wind-leaf" style={{
              top: `${15 + i * 20}%`,
              animationDelay: `${0.2 + i * 0.2}s`,
            }}>&#9752;</div>
          ))}
        </div>
      );
    case 'gigantify':
      return (
        <div className="grow-effect">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="grow-ring" style={{
              animationDelay: `${i * 0.3}s`,
            }} />
          ))}
          {[...Array(4)].map((_, i) => (
            <div key={`arrow-${i}`} className="grow-arrow" style={{
              transform: `rotate(${i * 90}deg)`,
              animationDelay: `${i * 0.15}s`,
            }}>&#9650;</div>
          ))}
        </div>
      );
    default:
      return null;
  }
}
