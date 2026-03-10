import { useRef, useState, useCallback, useEffect } from 'react';
import { createSpellRecognizer } from '../lib/recognizer';
import { SPELLS } from '../data/spells';
import { useSpell } from '../context/SpellContext';
import SpellResult from './SpellResult';
import './CastingArea.css';

const MONSTERS = ['slimey', 'batty', 'puffin'];
const recognizer = createSpellRecognizer();

export default function CastingArea() {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const pointsRef = useRef([]);
  const [result, setResult] = useState(null);
  const { state, dispatch } = useSpell();

  // Resize canvas to fill container
  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Draw glowing trail
  const drawTrail = useCallback((currentPoints) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (currentPoints.length < 2) return;

    // Multi-layer glow effect
    for (let width = 12; width >= 2; width -= 2) {
      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
      for (let i = 1; i < currentPoints.length; i++) {
        ctx.lineTo(currentPoints[i].x, currentPoints[i].y);
      }
      ctx.strokeStyle = width > 8
        ? 'rgba(245, 200, 66, 0.15)'
        : width > 4
          ? 'rgba(245, 200, 66, 0.4)'
          : '#f5c842';
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Sparkle particles
    const recent = currentPoints.slice(-5);
    recent.forEach((p, i) => {
      const size = 2 + Math.random() * 3;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + i * 0.15})`;
      ctx.fillRect(
        p.x + (Math.random() - 0.5) * 20,
        p.y + (Math.random() - 0.5) * 20,
        size, size
      );
    });
  }, []);

  // Fizzle animation for failed recognition
  const fizzle = useCallback((lastPoints) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let frame = 0;
    const maxFrames = 20;
    const pts = [...lastPoints];

    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const alpha = 1 - frame / maxFrames;

      if (pts.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.strokeStyle = `rgba(150, 150, 150, ${alpha * 0.5})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      for (let i = 0; i < 5; i++) {
        const p = pts[Math.floor(Math.random() * pts.length)];
        if (!p) continue;
        ctx.fillStyle = `rgba(150, 150, 150, ${alpha})`;
        ctx.fillRect(
          p.x + (Math.random() - 0.5) * 30 * (frame / 5),
          p.y + (Math.random() - 0.5) * 30 * (frame / 5),
          2, 2
        );
      }

      if (frame < maxFrames) requestAnimationFrame(animate);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    animate();
  }, []);

  const handlePointerDown = (e) => {
    if (state.activeCast) return;
    setIsDrawing(true);
    setResult(null);
    const rect = canvasRef.current.getBoundingClientRect();
    pointsRef.current = [{ x: e.clientX - rect.left, y: e.clientY - rect.top }];
  };

  const handlePointerMove = (e) => {
    if (!isDrawing) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const p = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    pointsRef.current.push(p);
    drawTrail(pointsRef.current);
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const points = pointsRef.current;

    const match = recognizer.recognize(points);
    if (match) {
      const spell = SPELLS.find(s => s.gesture === match.name);
      if (spell) {
        setResult(spell);
        const target = MONSTERS[Math.floor(Math.random() * MONSTERS.length)];
        const isNewUnlock = !state.unlockedSpells.includes(spell.id);

        dispatch({ type: 'CAST_SPELL', payload: { spellId: spell.id, targetMonster: target } });
        if (isNewUnlock) {
          dispatch({ type: 'UNLOCK_SPELL', spellId: spell.id });
        }

        // Clear canvas trail after brief delay
        setTimeout(() => {
          const ctx = canvasRef.current?.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }, 300);

        // Clear cast after effect duration
        setTimeout(() => {
          dispatch({ type: 'CLEAR_CAST' });
          setResult(null);
        }, 2500);
      }
    } else {
      fizzle(points);
    }
    pointsRef.current = [];
  };

  return (
    <div className="casting-area">
      <div className="casting-label">Draw a spell!</div>
      <canvas
        ref={canvasRef}
        className="casting-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => { if (isDrawing) handlePointerUp(); }}
      />
      {result && <SpellResult spell={result} />}
    </div>
  );
}
