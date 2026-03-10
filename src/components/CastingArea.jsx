import { useRef, useState, useCallback, useEffect } from 'react';
import { createSpellRecognizer } from '../lib/recognizer';
import { SPELLS } from '../data/spells';
import { useSpell } from '../context/SpellContext';
import SpellResult from './SpellResult';
import './CastingArea.css';

const MONSTERS = ['slimey', 'batty', 'puffin'];
const recognizer = createSpellRecognizer();

// Sparkle particle system
class Sparkle {
  constructor(x, y) {
    this.x = x + (Math.random() - 0.5) * 30;
    this.y = y + (Math.random() - 0.5) * 30;
    this.size = 1 + Math.random() * 3;
    this.life = 1;
    this.decay = 0.02 + Math.random() * 0.03;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = (Math.random() - 0.5) * 1.5 - 0.5;
    this.color = Math.random() > 0.5 ? '#f5c842' : '#fff';
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
    this.size *= 0.98;
  }
  draw(ctx) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.size, this.size);
    ctx.globalAlpha = 1;
  }
}

export default function CastingArea() {
  const canvasRef = useRef(null);
  const sparkleCanvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const pointsRef = useRef([]);
  const [result, setResult] = useState(null);
  const { state, dispatch } = useSpell();
  const sparklesRef = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0, active: false });
  const animFrameRef = useRef(null);

  // Resize both canvases
  useEffect(() => {
    const resize = () => {
      [canvasRef.current, sparkleCanvasRef.current].forEach(canvas => {
        if (canvas) {
          canvas.width = canvas.parentElement.clientWidth;
          canvas.height = canvas.parentElement.clientHeight;
        }
      });
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Sparkle animation loop — runs continuously while mouse is in the area
  useEffect(() => {
    const canvas = sparkleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let lastSpawn = 0;

    const animate = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn new sparkles near cursor
      if (mouseRef.current.active && time - lastSpawn > 40) {
        sparklesRef.current.push(
          new Sparkle(mouseRef.current.x, mouseRef.current.y)
        );
        lastSpawn = time;
      }

      // Update and draw sparkles
      sparklesRef.current = sparklesRef.current.filter(s => s.life > 0);
      for (const s of sparklesRef.current) {
        s.update();
        s.draw(ctx);
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  // Track mouse position for sparkles (even when not drawing)
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.x = e.clientX - rect.left;
    mouseRef.current.y = e.clientY - rect.top;
    mouseRef.current.active = true;
  };

  const handleMouseEnter = () => { mouseRef.current.active = true; };
  const handleMouseLeave = () => {
    mouseRef.current.active = false;
    if (isDrawing) handlePointerUp();
  };

  // Draw glowing trail
  const drawTrail = useCallback((currentPoints) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (currentPoints.length < 2) return;

    for (let width = 14; width >= 2; width -= 2) {
      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
      for (let i = 1; i < currentPoints.length; i++) {
        ctx.lineTo(currentPoints[i].x, currentPoints[i].y);
      }
      ctx.strokeStyle = width > 10
        ? 'rgba(245, 200, 66, 0.1)'
        : width > 6
          ? 'rgba(245, 200, 66, 0.3)'
          : width > 3
            ? 'rgba(245, 200, 66, 0.6)'
            : '#f5c842';
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Extra sparkles while drawing
    const recent = currentPoints.slice(-8);
    recent.forEach((p, i) => {
      const size = 1 + Math.random() * 4;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + i * 0.1})`;
      ctx.fillRect(
        p.x + (Math.random() - 0.5) * 24,
        p.y + (Math.random() - 0.5) * 24,
        size, size
      );
    });
  }, []);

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

    // Burst sparkles while drawing
    for (let i = 0; i < 2; i++) {
      sparklesRef.current.push(new Sparkle(p.x, p.y));
    }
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

        setTimeout(() => {
          const ctx = canvasRef.current?.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }, 300);

        // Longer duration for freeze effect
        const effectDuration = spell.id === 'freezify' ? 4500 : 3500;
        setTimeout(() => {
          dispatch({ type: 'CLEAR_CAST' });
          setResult(null);
        }, effectDuration);
      }
    } else {
      fizzle(points);
    }
    pointsRef.current = [];
  };

  return (
    <div
      className="casting-area"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="casting-label">Draw a spell!</div>
      <canvas
        ref={canvasRef}
        className="casting-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />
      <canvas ref={sparkleCanvasRef} className="sparkle-canvas" />
      {result && <SpellResult spell={result} />}
    </div>
  );
}
