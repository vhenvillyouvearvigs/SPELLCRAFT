# Pixel Spellcraft Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an interactive pixel-art magic spell website where users draw gestures to cast spells on cute monsters.

**Architecture:** React SPA with two main sections — a full-viewport spell stage (monster arena + casting canvas) and a below-fold spellbook. Gesture recognition via $1 Unistroke Recognizer. Monsters rendered as CSS pixel art with CSS animations. Spell trail drawn on HTML Canvas. Spellbook uses CSS 3D transforms for page flip.

**Tech Stack:** React 18, Vite, Canvas API, CSS 3D Transforms, $1 Unistroke Recognizer (inline), Press Start 2P pixel font.

**Spec:** `docs/superpowers/specs/2026-03-10-pixel-spellcraft-design.md`

---

## File Structure

```
spell-website/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css             # Global styles, pixel font, CSS variables
│   ├── data/
│   │   └── spells.js         # Spell registry (data-driven config)
│   ├── lib/
│   │   └── recognizer.js     # $1 Unistroke Recognizer implementation
│   ├── context/
│   │   └── SpellContext.jsx   # Unlock state + localStorage persistence
│   ├── components/
│   │   ├── Header.jsx         # Title bar with pixel decoration
│   │   ├── Header.css
│   │   ├── SpellStage.jsx     # 100vh container: arena + casting area
│   │   ├── SpellStage.css
│   │   ├── MonsterArena.jsx   # Left panel: 3 monsters + effects
│   │   ├── MonsterArena.css
│   │   ├── monsters/
│   │   │   ├── Slimey.jsx     # Green slime sprite + animations
│   │   │   ├── Batty.jsx      # Purple bat sprite + animations
│   │   │   ├── Puffin.jsx     # Orange fire sprite + animations
│   │   │   └── monsters.css   # Shared monster animation styles
│   │   ├── effects/
│   │   │   ├── SpellEffects.jsx  # Visual effects overlay per spell
│   │   │   └── SpellEffects.css  # Effect animations and styles
│   │   ├── CastingArea.jsx    # Right panel: wand cursor + canvas
│   │   ├── CastingArea.css
│   │   ├── SpellResult.jsx    # Spell name popup on successful cast
│   │   ├── SpellResult.css
│   │   ├── UnlockNotification.jsx  # First-unlock popup
│   │   ├── UnlockNotification.css
│   │   ├── Spellbook.jsx      # Below-fold book with pages
│   │   ├── Spellbook.css
│   │   ├── SpellPage.jsx      # Individual page content
│   │   └── SpellPage.css
```

---

## Chunk 1: Project Setup + Core Engine

### Task 1: Install Node.js and scaffold Vite + React project

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`

- [ ] **Step 1: Install Node.js**

```bash
brew install node
```

- [ ] **Step 2: Create Vite project**

```bash
cd /Users/cindyliu/Desktop/spell-website
npm create vite@latest . -- --template react
```

If prompted about existing files, choose to overwrite (only default Vite files, our docs/ is safe).

- [ ] **Step 3: Install dependencies**

```bash
npm install
```

- [ ] **Step 4: Verify dev server starts**

```bash
npm run dev
```

Expected: Vite dev server on http://localhost:5173

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json vite.config.js index.html src/ .gitignore
git commit -m "feat: scaffold Vite + React project"
```

---

### Task 2: Global styles + pixel font

**Files:**
- Create: `src/index.css`
- Modify: `index.html` (add font link)

- [ ] **Step 1: Add Press Start 2P font to index.html**

Add to `<head>` in `index.html`:

```html
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet">
```

- [ ] **Step 2: Write global styles in src/index.css**

```css
:root {
  /* RPG color palette */
  --bg-dark: #1a1a2e;
  --bg-darker: #0f0f1a;
  --panel-bg: #16213e;
  --border-pixel: #e94560;
  --accent-gold: #f5c842;
  --accent-purple: #a855f7;
  --accent-cyan: #06d6a0;
  --text-primary: #e0e0e0;
  --text-glow: #f5c842;

  --font-pixel: 'Press Start 2P', monospace;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  background-color: var(--bg-dark);
  color: var(--text-primary);
  font-family: var(--font-pixel);
  overflow-x: hidden;
  /* Pixel grid background texture */
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 16px 16px;
}

/* Pixelated rendering for all images/canvas */
img, canvas {
  image-rendering: pixelated;
}
```

- [ ] **Step 3: Verify styles load**

```bash
npm run dev
```

Check browser: dark background with subtle grid, pixel font loaded.

- [ ] **Step 4: Commit**

```bash
git add index.html src/index.css
git commit -m "feat: add global pixel-art styles and Press Start 2P font"
```

---

### Task 3: Spell data registry

**Files:**
- Create: `src/data/spells.js`

- [ ] **Step 1: Create spell registry**

```js
// src/data/spells.js

export const SPELLS = [
  {
    id: 'bubblify',
    name: 'Bubblify',
    gesture: 'circle',
    effect: 'bubble',
    description: 'Wraps the target in a magical bubble!',
    color: '#06d6a0',
  },
  {
    id: 'pyro',
    name: 'Pyro',
    gesture: 'triangle',
    effect: 'fire',
    description: 'Sets the target ablaze with pixel flames!',
    color: '#ef4444',
  },
  {
    id: 'zappify',
    name: 'Zappify',
    gesture: 'zigzag',
    effect: 'lightning',
    description: 'A bolt of lightning strikes the target!',
    color: '#f5c842',
  },
  {
    id: 'shrinkify',
    name: 'Shrinkify',
    gesture: 'star',
    effect: 'shrink',
    description: 'Shrinks the target to a tiny size!',
    color: '#a855f7',
  },
  {
    id: 'freezify',
    name: 'Freezify',
    gesture: 'line',
    effect: 'freeze',
    description: 'Encases the target in a block of ice!',
    color: '#38bdf8',
  },
];

// To add a new spell: push a new object here and add its effect in SpellEffects.jsx
```

- [ ] **Step 2: Commit**

```bash
git add src/data/spells.js
git commit -m "feat: add extensible spell data registry"
```

---

### Task 4: $1 Unistroke Recognizer

**Files:**
- Create: `src/lib/recognizer.js`

This is the gesture recognition engine. The $1 algorithm works by:
1. Resample the drawn path to N equidistant points
2. Rotate to a canonical orientation
3. Scale to a reference square
4. Compare against stored templates using path distance

- [ ] **Step 1: Implement the recognizer**

```js
// src/lib/recognizer.js
// Based on the $1 Unistroke Recognizer by Wobbrock, Wilson, and Li

const NUM_POINTS = 64;
const SQUARE_SIZE = 250;
const HALF_DIAGONAL = 0.5 * Math.sqrt(SQUARE_SIZE * SQUARE_SIZE + SQUARE_SIZE * SQUARE_SIZE);
const ANGLE_RANGE = Math.PI * 0.75;
const ANGLE_PRECISION = Math.PI / 90; // 2 degrees
const PHI = 0.5 * (-1 + Math.sqrt(5)); // golden ratio

class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}

function distance(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function pathLength(points) {
  let d = 0;
  for (let i = 1; i < points.length; i++) {
    d += distance(points[i - 1], points[i]);
  }
  return d;
}

function centroid(points) {
  let x = 0, y = 0;
  for (const p of points) { x += p.x; y += p.y; }
  return new Point(x / points.length, y / points.length);
}

function resample(points, n) {
  const I = pathLength(points) / (n - 1);
  let D = 0;
  const newPoints = [new Point(points[0].x, points[0].y)];

  for (let i = 1; i < points.length; i++) {
    const d = distance(points[i - 1], points[i]);
    if (D + d >= I) {
      const qx = points[i - 1].x + ((I - D) / d) * (points[i].x - points[i - 1].x);
      const qy = points[i - 1].y + ((I - D) / d) * (points[i].y - points[i - 1].y);
      const q = new Point(qx, qy);
      newPoints.push(q);
      points.splice(i, 0, q);
      D = 0;
    } else {
      D += d;
    }
  }
  if (newPoints.length === n - 1) {
    newPoints.push(new Point(points[points.length - 1].x, points[points.length - 1].y));
  }
  return newPoints;
}

function indicativeAngle(points) {
  const c = centroid(points);
  return Math.atan2(c.y - points[0].y, c.x - points[0].x);
}

function rotateBy(points, radians) {
  const c = centroid(points);
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return points.map(p => {
    const qx = (p.x - c.x) * cos - (p.y - c.y) * sin + c.x;
    const qy = (p.x - c.x) * sin + (p.y - c.y) * cos + c.y;
    return new Point(qx, qy);
  });
}

function boundingBox(points) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function scaleTo(points, size) {
  const b = boundingBox(points);
  return points.map(p => new Point(
    p.x * (size / b.width),
    p.y * (size / b.height)
  ));
}

function translateTo(points, pt) {
  const c = centroid(points);
  return points.map(p => new Point(
    p.x + pt.x - c.x,
    p.y + pt.y - c.y
  ));
}

function distanceAtAngle(points, T, radians) {
  const newPoints = rotateBy(points, radians);
  return pathDistance(newPoints, T);
}

function pathDistance(pts1, pts2) {
  let d = 0;
  for (let i = 0; i < pts1.length; i++) {
    d += distance(pts1[i], pts2[i]);
  }
  return d / pts1.length;
}

function distanceAtBestAngle(points, T, a, b, threshold) {
  let x1 = PHI * a + (1 - PHI) * b;
  let f1 = distanceAtAngle(points, T, x1);
  let x2 = (1 - PHI) * a + PHI * b;
  let f2 = distanceAtAngle(points, T, x2);

  while (Math.abs(b - a) > threshold) {
    if (f1 < f2) {
      b = x2; x2 = x1; f2 = f1;
      x1 = PHI * a + (1 - PHI) * b;
      f1 = distanceAtAngle(points, T, x1);
    } else {
      a = x1; x1 = x2; f1 = f2;
      x2 = (1 - PHI) * a + PHI * b;
      f2 = distanceAtAngle(points, T, x2);
    }
  }
  return Math.min(f1, f2);
}

function normalize(points) {
  points = resample(points, NUM_POINTS);
  const radians = indicativeAngle(points);
  points = rotateBy(points, -radians);
  points = scaleTo(points, SQUARE_SIZE);
  points = translateTo(points, new Point(0, 0));
  return points;
}

// Pre-defined gesture templates
function makeCircle() {
  const pts = [];
  for (let i = 0; i <= 32; i++) {
    const angle = (i / 32) * Math.PI * 2;
    pts.push(new Point(Math.cos(angle) * 100, Math.sin(angle) * 100));
  }
  return pts;
}

function makeTriangle() {
  const pts = [];
  const verts = [
    new Point(0, -100),   // top
    new Point(87, 50),    // bottom right
    new Point(-87, 50),   // bottom left
    new Point(0, -100),   // back to top
  ];
  for (let i = 0; i < verts.length - 1; i++) {
    for (let t = 0; t <= 10; t++) {
      pts.push(new Point(
        verts[i].x + (verts[i + 1].x - verts[i].x) * (t / 10),
        verts[i].y + (verts[i + 1].y - verts[i].y) * (t / 10),
      ));
    }
  }
  return pts;
}

function makeZigzag() {
  const pts = [];
  const verts = [
    new Point(-100, -80),
    new Point(100, -80),
    new Point(-100, 80),
    new Point(100, 80),
  ];
  for (let i = 0; i < verts.length - 1; i++) {
    for (let t = 0; t <= 10; t++) {
      pts.push(new Point(
        verts[i].x + (verts[i + 1].x - verts[i].x) * (t / 10),
        verts[i].y + (verts[i + 1].y - verts[i].y) * (t / 10),
      ));
    }
  }
  return pts;
}

function makeStar() {
  const pts = [];
  const outerR = 100, innerR = 40;
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI / 5) - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    starPts.push(new Point(Math.cos(angle) * r, Math.sin(angle) * r));
  }
  starPts.push(starPts[0]); // close
  for (let i = 0; i < starPts.length - 1; i++) {
    for (let t = 0; t <= 6; t++) {
      pts.push(new Point(
        starPts[i].x + (starPts[i + 1].x - starPts[i].x) * (t / 6),
        starPts[i].y + (starPts[i + 1].y - starPts[i].y) * (t / 6),
      ));
    }
  }
  return pts;
}

function makeLine() {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    pts.push(new Point(-100 + (200 * i / 20), 0));
  }
  return pts;
}

export class GestureRecognizer {
  constructor() {
    this.templates = [];
  }

  addTemplate(name, points) {
    this.templates.push({ name, points: normalize(points) });
  }

  recognize(points) {
    if (points.length < 10) return null;

    points = points.map(p => new Point(p.x, p.y));
    points = normalize(points);

    let bestDistance = Infinity;
    let bestTemplate = null;

    for (const template of this.templates) {
      const d = distanceAtBestAngle(
        points, template.points,
        -ANGLE_RANGE, ANGLE_RANGE, ANGLE_PRECISION
      );
      if (d < bestDistance) {
        bestDistance = d;
        bestTemplate = template;
      }
    }

    const score = 1 - bestDistance / HALF_DIAGONAL;
    if (score > 0.65 && bestTemplate) {
      return { name: bestTemplate.name, score };
    }
    return null;
  }
}

// Create a pre-configured recognizer with all spell gestures
export function createSpellRecognizer() {
  const recognizer = new GestureRecognizer();
  recognizer.addTemplate('circle', makeCircle());
  recognizer.addTemplate('triangle', makeTriangle());
  recognizer.addTemplate('zigzag', makeZigzag());
  recognizer.addTemplate('star', makeStar());
  recognizer.addTemplate('line', makeLine());
  return recognizer;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/recognizer.js
git commit -m "feat: implement $1 Unistroke Recognizer with spell gesture templates"
```

---

### Task 5: SpellContext (unlock state + localStorage)

**Files:**
- Create: `src/context/SpellContext.jsx`

- [ ] **Step 1: Create the context provider**

```jsx
// src/context/SpellContext.jsx
import { createContext, useContext, useReducer, useEffect } from 'react';

const SpellContext = createContext(null);

const STORAGE_KEY = 'pixel-spellcraft-unlocks';

function loadUnlocks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function spellReducer(state, action) {
  switch (action.type) {
    case 'UNLOCK_SPELL': {
      if (state.unlockedSpells.includes(action.spellId)) {
        return state;
      }
      return {
        ...state,
        unlockedSpells: [...state.unlockedSpells, action.spellId],
        lastUnlocked: action.spellId,
      };
    }
    case 'CLEAR_LAST_UNLOCK':
      return { ...state, lastUnlocked: null };
    case 'CAST_SPELL':
      return {
        ...state,
        activeCast: action.payload, // { spellId, targetMonster }
      };
    case 'CLEAR_CAST':
      return { ...state, activeCast: null };
    default:
      return state;
  }
}

export function SpellProvider({ children }) {
  const [state, dispatch] = useReducer(spellReducer, {
    unlockedSpells: loadUnlocks(),
    lastUnlocked: null,
    activeCast: null,
  });

  // Persist unlocks to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.unlockedSpells));
  }, [state.unlockedSpells]);

  return (
    <SpellContext.Provider value={{ state, dispatch }}>
      {children}
    </SpellContext.Provider>
  );
}

export function useSpell() {
  const context = useContext(SpellContext);
  if (!context) throw new Error('useSpell must be used within SpellProvider');
  return context;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/context/SpellContext.jsx
git commit -m "feat: add SpellContext with unlock state and localStorage persistence"
```

---

## Chunk 2: Monster Arena + Pixel Sprites

### Task 6: App shell + SpellStage layout

**Files:**
- Create: `src/App.jsx`, `src/App.css`, `src/components/Header.jsx`, `src/components/Header.css`, `src/components/SpellStage.jsx`, `src/components/SpellStage.css`

- [ ] **Step 1: Create Header component**

```jsx
// src/components/Header.jsx
import './Header.css';

export default function Header() {
  return (
    <header className="header">
      <div className="header-decoration left">✦ ✦ ✦</div>
      <h1 className="header-title">Pixel Spellcraft</h1>
      <div className="header-decoration right">✦ ✦ ✦</div>
    </header>
  );
}
```

```css
/* src/components/Header.css */
.header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 12px 0;
  background: var(--bg-darker);
  border-bottom: 4px solid var(--border-pixel);
  position: relative;
  z-index: 10;
}

.header-title {
  font-family: var(--font-pixel);
  font-size: 20px;
  color: var(--accent-gold);
  text-shadow: 3px 3px 0 rgba(0,0,0,0.5);
  letter-spacing: 2px;
}

.header-decoration {
  font-size: 10px;
  color: var(--border-pixel);
}
```

- [ ] **Step 2: Create SpellStage layout**

```jsx
// src/components/SpellStage.jsx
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
```

```css
/* src/components/SpellStage.css */
.spell-stage {
  display: flex;
  height: calc(100vh - 52px); /* minus header */
}

.arena-panel {
  flex: 1;
  position: relative;
  overflow: hidden;
  background: linear-gradient(180deg, var(--bg-dark) 0%, #1e1e3a 100%);
  border-right: none;
}

.divider {
  width: 4px;
  background: var(--border-pixel);
  box-shadow: 0 0 10px rgba(233, 69, 96, 0.3);
}

.casting-panel {
  flex: 1;
  position: relative;
  overflow: hidden;
  background: linear-gradient(180deg, #1a1a3e 0%, var(--bg-darker) 100%);
}
```

- [ ] **Step 3: Wire up App.jsx**

```jsx
// src/App.jsx
import { SpellProvider } from './context/SpellContext';
import Header from './components/Header';
import SpellStage from './components/SpellStage';
import UnlockNotification from './components/UnlockNotification';
import Spellbook from './components/Spellbook';
import './App.css';

export default function App() {
  return (
    <SpellProvider>
      <div className="app">
        <Header />
        <SpellStage />
        <Spellbook />
        <UnlockNotification />
      </div>
    </SpellProvider>
  );
}
```

```css
/* src/App.css */
.app {
  min-height: 100vh;
}
```

Create placeholder components so the app compiles:

```jsx
// src/components/MonsterArena.jsx
import './MonsterArena.css';
export default function MonsterArena() {
  return <div className="monster-arena"><p style={{color:'#666',fontSize:'10px'}}>Monster Arena</p></div>;
}
```

```css
/* src/components/MonsterArena.css */
.monster-arena {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
```

```jsx
// src/components/CastingArea.jsx
import './CastingArea.css';
export default function CastingArea() {
  return <div className="casting-area"><p style={{color:'#666',fontSize:'10px'}}>Casting Area</p></div>;
}
```

```css
/* src/components/CastingArea.css */
.casting-area {
  width: 100%;
  height: 100%;
}
```

```jsx
// src/components/UnlockNotification.jsx
export default function UnlockNotification() {
  return null; // placeholder
}
```

```jsx
// src/components/Spellbook.jsx
export default function Spellbook() {
  return null; // placeholder
}
```

- [ ] **Step 4: Update src/main.jsx**

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 5: Verify layout renders**

```bash
npm run dev
```

Expected: Dark page with gold "Pixel Spellcraft" header, left/right panels separated by red divider, full viewport height.

- [ ] **Step 6: Commit**

```bash
git add src/
git commit -m "feat: add app shell with Header, SpellStage layout, and placeholder components"
```

---

### Task 7: Pixel monster sprites with CSS pixel art

**Files:**
- Create: `src/components/monsters/Slimey.jsx`, `src/components/monsters/Batty.jsx`, `src/components/monsters/Puffin.jsx`, `src/components/monsters/monsters.css`
- Modify: `src/components/MonsterArena.jsx`, `src/components/MonsterArena.css`

The monsters are built with CSS pixel art using the box-shadow technique: a single transparent element with many box-shadows, each representing one "pixel" of the sprite. Each shadow is `Npx Npx 0 0 #color`.

- [ ] **Step 1: Create shared monster styles**

```css
/* src/components/monsters/monsters.css */

.monster-container {
  position: absolute;
  bottom: 60px;
}

.monster-sprite {
  width: 1px;
  height: 1px;
  position: relative;
  /* Each monster sets box-shadow for its pixels */
}

/* Shared idle bounce for all monsters */
@keyframes idle-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

/* Shared shocked/bristle animation */
@keyframes shocked {
  0% { transform: scale(1) translateY(0); }
  10% { transform: scale(1.3, 0.8) translateY(4px); }
  25% { transform: scale(0.85, 1.2) translateY(-10px); }
  40% { transform: scale(1.1, 0.95) translateY(-4px); }
  55% { transform: scale(0.95, 1.05) translateY(-2px); }
  70% { transform: scale(1.02, 0.98) translateY(0); }
  100% { transform: scale(1) translateY(0); }
}

.monster-container.shocked {
  animation: shocked 0.5s ease-out;
}

/* Hit flash */
.monster-container.hit {
  animation: hit-flash 0.15s ease-in-out 3;
}

@keyframes hit-flash {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(3) saturate(0); }
}

/* Slide left/right for walking monsters */
@keyframes slide-lr {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(40px); }
}

/* Float for Puffin */
@keyframes float-updown {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}

/* Wing flap */
@keyframes flap {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.85); }
}

/* Glow pulse */
@keyframes glow-pulse {
  0%, 100% { filter: brightness(1) drop-shadow(0 0 4px rgba(255, 150, 50, 0.5)); }
  50% { filter: brightness(1.3) drop-shadow(0 0 12px rgba(255, 150, 50, 0.9)); }
}
```

- [ ] **Step 2: Create Slimey component**

Green slime: ~12x10 pixel sprite, bouncy squash/stretch + slide left/right.

```jsx
// src/components/monsters/Slimey.jsx
import { useState, useEffect } from 'react';
import './monsters.css';

const PX = 6; // scale factor: each "pixel" is 6x6 CSS pixels

// Slimey sprite data — green jelly slime
// Each array entry: [x, y, color]
const SPRITE = [
  // Row 0-1: top highlights
  [4,0,'#5ddb6e'],[5,0,'#5ddb6e'],[6,0,'#5ddb6e'],[7,0,'#5ddb6e'],
  [3,1,'#5ddb6e'],[4,1,'#7aef8a'],[5,1,'#7aef8a'],[6,1,'#5ddb6e'],[7,1,'#5ddb6e'],[8,1,'#45c456'],
  // Row 2-3: eyes area
  [2,2,'#45c456'],[3,2,'#5ddb6e'],[4,2,'#fff'],[5,2,'#5ddb6e'],[6,2,'#5ddb6e'],[7,2,'#fff'],[8,2,'#5ddb6e'],[9,2,'#45c456'],
  [2,3,'#45c456'],[3,3,'#5ddb6e'],[4,3,'#222'],[5,3,'#5ddb6e'],[6,3,'#5ddb6e'],[7,3,'#222'],[8,3,'#5ddb6e'],[9,3,'#45c456'],
  // Row 4: mouth
  [2,4,'#45c456'],[3,4,'#5ddb6e'],[4,4,'#5ddb6e'],[5,4,'#3aaa45'],[6,4,'#3aaa45'],[7,4,'#5ddb6e'],[8,4,'#5ddb6e'],[9,4,'#45c456'],
  // Row 5-6: body
  [1,5,'#45c456'],[2,5,'#45c456'],[3,5,'#5ddb6e'],[4,5,'#5ddb6e'],[5,5,'#5ddb6e'],[6,5,'#5ddb6e'],[7,5,'#5ddb6e'],[8,5,'#5ddb6e'],[9,5,'#45c456'],[10,5,'#3a9a40'],
  [1,6,'#3a9a40'],[2,6,'#45c456'],[3,6,'#45c456'],[4,6,'#5ddb6e'],[5,6,'#5ddb6e'],[6,6,'#5ddb6e'],[7,6,'#5ddb6e'],[8,6,'#45c456'],[9,6,'#45c456'],[10,6,'#3a9a40'],
  // Row 7: base
  [2,7,'#3a9a40'],[3,7,'#3a9a40'],[4,7,'#45c456'],[5,7,'#45c456'],[6,7,'#45c456'],[7,7,'#45c456'],[8,7,'#3a9a40'],[9,7,'#3a9a40'],
];

export default function Slimey({ state = 'idle' }) {
  const [posX, setPosX] = useState(0);
  const [facingRight, setFacingRight] = useState(true);

  // Slide left/right idle
  useEffect(() => {
    if (state !== 'idle') return;
    const interval = setInterval(() => {
      setPosX(prev => {
        const next = prev + (facingRight ? 2 : -2);
        if (next > 50) { setFacingRight(false); return prev - 2; }
        if (next < -50) { setFacingRight(true); return prev + 2; }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [state, facingRight]);

  const boxShadow = SPRITE.map(([x, y, color]) =>
    `${x * PX}px ${y * PX}px 0 0 ${color}`
  ).join(',');

  return (
    <div
      className={`monster-container ${state === 'shocked' ? 'shocked' : ''} ${state === 'hit' ? 'hit' : ''}`}
      style={{
        left: `calc(50% - 30px + ${posX}px)`,
        transform: `scaleX(${facingRight ? 1 : -1})`,
      }}
    >
      <div
        className="monster-sprite"
        style={{
          boxShadow,
          animation: state === 'idle' ? 'idle-bounce 0.8s ease-in-out infinite' : undefined,
        }}
      />
      <div style={{
        textAlign: 'center',
        marginTop: `${8 * PX + 10}px`,
        marginLeft: `${5 * PX}px`,
        fontSize: '8px',
        color: '#5ddb6e',
        fontFamily: 'var(--font-pixel)',
      }}>
        Slimey
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create Batty component**

Purple bat with wing flapping.

```jsx
// src/components/monsters/Batty.jsx
import { useState, useEffect } from 'react';
import './monsters.css';

const PX = 6;

const SPRITE = [
  // Wings spread - top
  [0,1,'#7c3aed'],[1,1,'#7c3aed'],[2,1,'#8b5cf6'],
  [9,1,'#8b5cf6'],[10,1,'#7c3aed'],[11,1,'#7c3aed'],
  // Wings
  [0,2,'#6d28d9'],[1,2,'#8b5cf6'],[2,2,'#8b5cf6'],[3,2,'#7c3aed'],
  [8,2,'#7c3aed'],[9,2,'#8b5cf6'],[10,2,'#8b5cf6'],[11,2,'#6d28d9'],
  // Head row
  [1,3,'#6d28d9'],[2,3,'#8b5cf6'],[3,3,'#8b5cf6'],[4,3,'#a78bfa'],[5,3,'#a78bfa'],[6,3,'#a78bfa'],[7,3,'#a78bfa'],[8,3,'#8b5cf6'],[9,3,'#8b5cf6'],[10,3,'#6d28d9'],
  // Ears
  [3,0,'#7c3aed'],[4,0,'#8b5cf6'],
  [7,0,'#8b5cf6'],[8,0,'#7c3aed'],
  [3,1,'#8b5cf6'],[4,1,'#a78bfa'],
  [7,1,'#a78bfa'],[8,1,'#8b5cf6'],
  // Eyes
  [4,4,'#fff'],[5,4,'#a78bfa'],[6,4,'#a78bfa'],[7,4,'#fff'],
  [4,5,'#ff0'],[5,5,'#a78bfa'],[6,5,'#a78bfa'],[7,5,'#ff0'],
  // Mouth / fangs
  [4,6,'#a78bfa'],[5,6,'#6d28d9'],[6,6,'#6d28d9'],[7,6,'#a78bfa'],
  [4,7,'#fff'],[7,7,'#fff'], // fangs
  // Body bottom
  [3,4,'#8b5cf6'],[8,4,'#8b5cf6'],
  [3,5,'#7c3aed'],[8,5,'#7c3aed'],
  [3,6,'#7c3aed'],[8,6,'#7c3aed'],
];

export default function Batty({ state = 'idle' }) {
  const [posX, setPosX] = useState(0);
  const [facingRight, setFacingRight] = useState(true);

  useEffect(() => {
    if (state !== 'idle') return;
    const interval = setInterval(() => {
      setPosX(prev => {
        const next = prev + (facingRight ? 3 : -3);
        if (next > 60) { setFacingRight(false); return prev - 3; }
        if (next < -60) { setFacingRight(true); return prev + 3; }
        return next;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [state, facingRight]);

  const boxShadow = SPRITE.map(([x, y, color]) =>
    `${x * PX}px ${y * PX}px 0 0 ${color}`
  ).join(',');

  return (
    <div
      className={`monster-container ${state === 'shocked' ? 'shocked' : ''} ${state === 'hit' ? 'hit' : ''}`}
      style={{
        left: `calc(50% - 35px + ${posX}px)`,
        bottom: '120px',
        transform: `scaleX(${facingRight ? 1 : -1})`,
      }}
    >
      <div
        className="monster-sprite"
        style={{
          boxShadow,
          animation: state === 'idle' ? 'float-updown 1.5s ease-in-out infinite, flap 0.4s ease-in-out infinite' : undefined,
        }}
      />
      <div style={{
        textAlign: 'center',
        marginTop: `${8 * PX + 10}px`,
        marginLeft: `${5 * PX}px`,
        fontSize: '8px',
        color: '#a78bfa',
        fontFamily: 'var(--font-pixel)',
      }}>
        Batty
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create Puffin component**

Orange fire sprite with glow pulse.

```jsx
// src/components/monsters/Puffin.jsx
import { useState, useEffect } from 'react';
import './monsters.css';

const PX = 6;

const SPRITE = [
  // Flame top
  [5,0,'#ff6b35'],[6,0,'#ff6b35'],
  [4,1,'#ff8c42'],[5,1,'#ffb347'],[6,1,'#ffb347'],[7,1,'#ff8c42'],
  // Head
  [3,2,'#ff6b35'],[4,2,'#ff8c42'],[5,2,'#ffb347'],[6,2,'#ffb347'],[7,2,'#ff8c42'],[8,2,'#ff6b35'],
  [3,3,'#ff6b35'],[4,3,'#ffb347'],[5,3,'#fff'],[6,3,'#ffb347'],[7,3,'#fff'],[8,3,'#ff6b35'],
  [3,4,'#ff6b35'],[4,4,'#ffb347'],[5,4,'#222'],[6,4,'#ffb347'],[7,4,'#222'],[8,4,'#ff6b35'],
  // Smile
  [3,5,'#e85d26'],[4,5,'#ff8c42'],[5,5,'#ff8c42'],[6,5,'#e85d26'],[7,5,'#ff8c42'],[8,5,'#e85d26'],
  // Body
  [4,6,'#ff6b35'],[5,6,'#ff8c42'],[6,6,'#ff8c42'],[7,6,'#ff6b35'],
  // Flame tail bottom
  [5,7,'#e85d26'],[6,7,'#e85d26'],
  [5,8,'#cc4a1a'],[6,8,'#cc4a1a'],
  [5,9,'#aa3310'],
];

export default function Puffin({ state = 'idle' }) {
  const boxShadow = SPRITE.map(([x, y, color]) =>
    `${x * PX}px ${y * PX}px 0 0 ${color}`
  ).join(',');

  return (
    <div
      className={`monster-container ${state === 'shocked' ? 'shocked' : ''} ${state === 'hit' ? 'hit' : ''}`}
      style={{
        left: 'calc(50% - 30px)',
        bottom: '180px',
      }}
    >
      <div
        className="monster-sprite"
        style={{
          boxShadow,
          animation: state === 'idle' ? 'float-updown 2s ease-in-out infinite, glow-pulse 1.5s ease-in-out infinite' : undefined,
        }}
      />
      <div style={{
        textAlign: 'center',
        marginTop: `${10 * PX + 10}px`,
        marginLeft: `${5 * PX}px`,
        fontSize: '8px',
        color: '#ffb347',
        fontFamily: 'var(--font-pixel)',
      }}>
        Puffin
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Update MonsterArena to render all 3 monsters**

```jsx
// src/components/MonsterArena.jsx
import { useSpell } from '../context/SpellContext';
import Slimey from './monsters/Slimey';
import Batty from './monsters/Batty';
import Puffin from './monsters/Puffin';
import './MonsterArena.css';

const MONSTERS = ['slimey', 'batty', 'puffin'];
const COMPONENTS = { slimey: Slimey, batty: Batty, puffin: Puffin };

export default function MonsterArena() {
  const { state } = useSpell();
  const { activeCast } = state;

  function getMonsterState(monsterId) {
    if (!activeCast) return 'idle';
    if (activeCast.targetMonster === monsterId) return 'hit';
    return 'shocked';
  }

  return (
    <div className="monster-arena">
      {/* Pixel ground */}
      <div className="arena-ground" />
      {MONSTERS.map(id => {
        const Component = COMPONENTS[id];
        return <Component key={id} state={getMonsterState(id)} />;
      })}
    </div>
  );
}
```

```css
/* src/components/MonsterArena.css */
.monster-arena {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.arena-ground {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50px;
  background:
    repeating-linear-gradient(
      90deg,
      #2d5a3d 0px, #2d5a3d 16px,
      #245230 16px, #245230 32px
    );
  border-top: 4px solid #3a7a4d;
}
```

- [ ] **Step 6: Verify monsters render with idle animations**

```bash
npm run dev
```

Expected: Three pixel monsters visible on the left panel. Slimey bounces and slides, Batty floats and flaps, Puffin glows and floats.

- [ ] **Step 7: Commit**

```bash
git add src/components/monsters/ src/components/MonsterArena.jsx src/components/MonsterArena.css
git commit -m "feat: add pixel monster sprites (Slimey, Batty, Puffin) with idle animations"
```

---

## Chunk 3: Casting Area + Gesture Recognition

### Task 8: Wand cursor + trail drawing canvas

**Files:**
- Modify: `src/components/CastingArea.jsx`, `src/components/CastingArea.css`

- [ ] **Step 1: Create pixel wand cursor as data URI and implement trail canvas**

```jsx
// src/components/CastingArea.jsx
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
  const [points, setPoints] = useState([]);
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

  // Draw trail effect
  const drawTrail = useCallback((currentPoints) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentPoints.length < 2) return;

    // Glowing trail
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

    // Sparkle particles at recent points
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

  // Fizzle animation when spell doesn't match
  const fizzle = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let frame = 0;
    const maxFrames = 20;
    const lastPoints = [...points];

    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const alpha = 1 - frame / maxFrames;
      if (lastPoints.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(lastPoints[0].x, lastPoints[0].y);
        for (let i = 1; i < lastPoints.length; i++) {
          ctx.lineTo(lastPoints[i].x, lastPoints[i].y);
        }
        ctx.strokeStyle = `rgba(150, 150, 150, ${alpha * 0.5})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Fizzle particles
      for (let i = 0; i < 5; i++) {
        const p = lastPoints[Math.floor(Math.random() * lastPoints.length)];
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
  }, [points]);

  const handlePointerDown = (e) => {
    if (state.activeCast) return; // don't allow while spell is playing
    setIsDrawing(true);
    setResult(null);
    const rect = canvasRef.current.getBoundingClientRect();
    const p = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setPoints([p]);
  };

  const handlePointerMove = (e) => {
    if (!isDrawing) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const p = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setPoints(prev => {
      const next = [...prev, p];
      drawTrail(next);
      return next;
    });
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    const match = recognizer.recognize(points);
    if (match) {
      const spell = SPELLS.find(s => s.gesture === match.name);
      if (spell) {
        setResult(spell);

        // Pick a random target monster
        const target = MONSTERS[Math.floor(Math.random() * MONSTERS.length)];

        // Check if this is a first-time unlock
        const isNewUnlock = !state.unlockedSpells.includes(spell.id);

        // Dispatch spell cast
        dispatch({ type: 'CAST_SPELL', payload: { spellId: spell.id, targetMonster: target } });

        // Unlock the spell
        if (isNewUnlock) {
          dispatch({ type: 'UNLOCK_SPELL', spellId: spell.id });
        }

        // Clear cast after effect duration
        setTimeout(() => {
          dispatch({ type: 'CLEAR_CAST' });
          setResult(null);
          const ctx = canvasRef.current.getContext('2d');
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }, 2500);

        // Clear trail with success flash
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        setTimeout(() => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }, 300);
      }
    } else {
      fizzle();
    }

    setPoints([]);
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
```

```css
/* src/components/CastingArea.css */

/* Pixel wand cursor — 32x32 inline SVG as data URI */
.casting-area {
  width: 100%;
  height: 100%;
  position: relative;
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Crect x='26' y='2' width='3' height='3' fill='%23f5c842'/%3E%3Crect x='24' y='4' width='3' height='3' fill='%23f5c842'/%3E%3Crect x='22' y='6' width='3' height='3' fill='%23f5c842'/%3E%3Crect x='20' y='8' width='3' height='3' fill='%23d4a030'/%3E%3Crect x='18' y='10' width='3' height='3' fill='%23d4a030'/%3E%3Crect x='16' y='12' width='3' height='3' fill='%238B4513'/%3E%3Crect x='14' y='14' width='3' height='3' fill='%238B4513'/%3E%3Crect x='12' y='16' width='3' height='3' fill='%238B4513'/%3E%3Crect x='10' y='18' width='3' height='3' fill='%236B3410'/%3E%3Crect x='8' y='20' width='3' height='3' fill='%236B3410'/%3E%3Crect x='6' y='22' width='3' height='3' fill='%236B3410'/%3E%3Crect x='4' y='24' width='3' height='3' fill='%234a2508'/%3E%3Crect x='28' y='0' width='2' height='2' fill='%23fff'/%3E%3Crect x='30' y='4' width='2' height='2' fill='%23fff'/%3E%3Crect x='24' y='0' width='2' height='2' fill='%23fff'/%3E%3C/svg%3E") 4 28, crosshair;
}

.casting-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.casting-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: var(--font-pixel);
  font-size: 14px;
  color: rgba(245, 200, 66, 0.15);
  pointer-events: none;
  z-index: 0;
}
```

- [ ] **Step 2: Create SpellResult popup component**

```jsx
// src/components/SpellResult.jsx
import './SpellResult.css';

export default function SpellResult({ spell }) {
  return (
    <div className="spell-result" style={{ '--spell-color': spell.color }}>
      <div className="spell-result-name">{spell.name}!</div>
    </div>
  );
}
```

```css
/* src/components/SpellResult.css */
.spell-result {
  position: absolute;
  top: 30%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 10;
  animation: spell-appear 0.5s ease-out forwards;
}

.spell-result-name {
  font-family: var(--font-pixel);
  font-size: 24px;
  color: var(--spell-color, var(--accent-gold));
  text-shadow:
    3px 3px 0 rgba(0,0,0,0.8),
    0 0 20px var(--spell-color, var(--accent-gold)),
    0 0 40px var(--spell-color, var(--accent-gold));
  white-space: nowrap;
}

@keyframes spell-appear {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5);
  }
  50% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.2);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}
```

- [ ] **Step 3: Verify casting area works**

```bash
npm run dev
```

Expected: Right panel has wand cursor. Draw a circle → "Bubblify!" appears. Draw random squiggles → trail fizzles out. Monsters react (hit target, others shocked).

- [ ] **Step 4: Commit**

```bash
git add src/components/CastingArea.jsx src/components/CastingArea.css src/components/SpellResult.jsx src/components/SpellResult.css
git commit -m "feat: add casting area with wand cursor, trail drawing, and gesture recognition"
```

---

## Chunk 4: Spell Effects + Unlock Notification

### Task 9: Visual spell effects on monsters

**Files:**
- Create: `src/components/effects/SpellEffects.jsx`
- Modify: `src/components/MonsterArena.jsx`

The spell effects are CSS-based overlays positioned relative to the targeted monster.

- [ ] **Step 1: Create SpellEffects component**

```jsx
// src/components/effects/SpellEffects.jsx
import { useSpell } from '../../context/SpellContext';
import './SpellEffects.css';

export default function SpellEffects() {
  const { state } = useSpell();
  const { activeCast } = state;

  if (!activeCast) return null;

  const { spellId, targetMonster } = activeCast;

  return (
    <div className={`spell-effect effect-${spellId}`} data-target={targetMonster}>
      <EffectVisual type={spellId} />
    </div>
  );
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
      return <div className="shrink-effect" />;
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
```

- [ ] **Step 2: Create SpellEffects CSS**

```css
/* src/components/effects/SpellEffects.css */
.spell-effect {
  position: absolute;
  pointer-events: none;
  z-index: 20;
  /* Positioned by JS based on target monster */
}

/* === Bubblify === */
.bubble-effect { position: relative; width: 100px; height: 120px; }
.bubble {
  width: 80px; height: 80px;
  border: 4px solid rgba(6, 214, 160, 0.6);
  border-radius: 50%;
  position: absolute;
  bottom: 0; left: 10px;
  animation: bubble-float 2s ease-in-out forwards;
  background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3), transparent);
}
.bubble.small { width: 30px; height: 30px; left: 60px; bottom: 20px; animation-delay: 0.2s; }
.bubble.tiny { width: 16px; height: 16px; left: 0; bottom: 40px; animation-delay: 0.4s; }

@keyframes bubble-float {
  0% { transform: translateY(0) scale(1); opacity: 1; }
  70% { transform: translateY(-80px) scale(1.1); opacity: 0.8; }
  85% { transform: translateY(-90px) scale(1.3); opacity: 0.4; }
  100% { transform: translateY(-100px) scale(1.5); opacity: 0; }
}

/* === Pyro === */
.fire-effect { position: relative; width: 100px; height: 80px; }
.flame-pixel {
  position: absolute;
  bottom: 0;
  width: 8px; height: 8px;
  background: #ef4444;
  animation: flame-rise 0.6s ease-out infinite;
  box-shadow: 0 0 6px #ef4444;
}
.flame-pixel:nth-child(odd) { background: #ff8c42; box-shadow: 0 0 6px #ff8c42; }
.flame-pixel:nth-child(3n) { background: #f5c842; width: 6px; height: 6px; }

@keyframes flame-rise {
  0% { transform: translateY(0) scale(1); opacity: 1; }
  100% { transform: translateY(-50px) scale(0.3); opacity: 0; }
}

/* === Zappify === */
.lightning-effect { position: relative; width: 60px; height: 120px; }
.bolt {
  position: absolute;
  top: 0; left: 50%;
  width: 4px; height: 100%;
  background: #f5c842;
  box-shadow: 0 0 15px #f5c842, 0 0 30px #f5c842;
  animation: bolt-strike 0.3s ease-in forwards;
  clip-path: polygon(40% 0%, 60% 0%, 55% 35%, 80% 35%, 30% 100%, 45% 55%, 20% 55%);
  width: 60px;
  left: 0;
}
.flash-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(245, 200, 66, 0.15);
  animation: flash 0.15s ease-out 2;
  pointer-events: none;
}

@keyframes bolt-strike {
  0% { opacity: 0; transform: scaleY(0); transform-origin: top; }
  30% { opacity: 1; transform: scaleY(1); }
  100% { opacity: 0; }
}

@keyframes flash {
  0%, 100% { opacity: 0; }
  50% { opacity: 1; }
}

/* === Shrinkify === */
.shrink-effect {
  animation: shrink-pulse 0.8s ease-in-out;
}

@keyframes shrink-pulse {
  0% { transform: scale(1); }
  40% { transform: scale(0.3); }
  70% { transform: scale(1.15); }
  100% { transform: scale(1); }
}

/* === Freezify === */
.freeze-effect { position: relative; width: 100px; height: 100px; }
.ice-block {
  position: absolute;
  inset: 0;
  border: 4px solid rgba(56, 189, 248, 0.7);
  background: rgba(56, 189, 248, 0.15);
  animation: ice-form 0.3s ease-out forwards, ice-crack 0.3s ease-in 1.8s forwards;
}
.ice-shard {
  position: absolute;
  width: 8px; height: 16px;
  background: rgba(56, 189, 248, 0.6);
  opacity: 0;
  animation: shard-fly 0.4s ease-out forwards;
}

@keyframes ice-form {
  0% { opacity: 0; transform: scale(0.8); }
  100% { opacity: 1; transform: scale(1); }
}

@keyframes ice-crack {
  0% { opacity: 1; }
  100% { opacity: 0; transform: scale(1.2); }
}

@keyframes shard-fly {
  0% { opacity: 1; transform: translate(0, 0) rotate(0deg); }
  100% { opacity: 0; transform: translate(var(--dx, 30px), var(--dy, -40px)) rotate(90deg); }
}
```

- [ ] **Step 3: Integrate effects into MonsterArena**

Update `MonsterArena.jsx` to render the SpellEffects overlay and apply spell-specific CSS classes to the targeted monster container:

```jsx
// src/components/MonsterArena.jsx
import { useSpell } from '../context/SpellContext';
import Slimey from './monsters/Slimey';
import Batty from './monsters/Batty';
import Puffin from './monsters/Puffin';
import SpellEffects from './effects/SpellEffects';
import './MonsterArena.css';

const MONSTERS = ['slimey', 'batty', 'puffin'];
const COMPONENTS = { slimey: Slimey, batty: Batty, puffin: Puffin };

// Approximate positions of each monster for effect overlay placement
const MONSTER_POSITIONS = {
  slimey: { left: 'calc(50% - 30px)', bottom: '60px' },
  batty: { left: 'calc(50% - 35px)', bottom: '120px' },
  puffin: { left: 'calc(50% - 30px)', bottom: '180px' },
};

export default function MonsterArena() {
  const { state } = useSpell();
  const { activeCast } = state;

  function getMonsterState(monsterId) {
    if (!activeCast) return 'idle';
    if (activeCast.targetMonster === monsterId) return 'hit';
    return 'shocked';
  }

  // Determine if the target monster should have a spell-specific class
  // (e.g., shrinkify applies scale animation directly to the monster)
  function getSpellClass(monsterId) {
    if (!activeCast || activeCast.targetMonster !== monsterId) return '';
    return `spell-target-${activeCast.spellId}`;
  }

  return (
    <div className="monster-arena">
      <div className="arena-ground" />
      {MONSTERS.map(id => {
        const Component = COMPONENTS[id];
        return (
          <div key={id} className={`monster-wrapper ${getSpellClass(id)}`}>
            <Component state={getMonsterState(id)} />
          </div>
        );
      })}
      {/* Spell effect overlay positioned at the target monster */}
      {activeCast && (
        <div
          className="effect-anchor"
          style={{
            position: 'absolute',
            ...MONSTER_POSITIONS[activeCast.targetMonster],
          }}
        >
          <SpellEffects />
        </div>
      )}
    </div>
  );
}
```

Add to `MonsterArena.css`:

```css
/* Spell-specific animations applied to the monster container */
.monster-wrapper {
  position: relative;
}

.spell-target-shrinkify {
  animation: shrink-monster 1.5s ease-in-out;
}

.spell-target-bubblify {
  animation: bubble-lift 2s ease-in-out;
}

@keyframes shrink-monster {
  0% { transform: scale(1); }
  30% { transform: scale(0.3); }
  70% { transform: scale(0.3); }
  100% { transform: scale(1); }
}

@keyframes bubble-lift {
  0% { transform: translateY(0); }
  30% { transform: translateY(-40px); }
  70% { transform: translateY(-40px); }
  85% { transform: translateY(5px); }
  100% { transform: translateY(0); }
}

.effect-anchor {
  pointer-events: none;
  z-index: 20;
}
```

- [ ] **Step 4: Verify spell effects visually**

```bash
npm run dev
```

Test each gesture: circle (bubbles), triangle (flames), zigzag (lightning), star (shrink), horizontal line (freeze). Verify target monster gets the hit effect, others do the bristle animation.

- [ ] **Step 5: Commit**

```bash
git add src/components/effects/
git commit -m "feat: add visual spell effects (bubble, fire, lightning, shrink, freeze)"
```

---

### Task 10: Unlock notification popup

**Files:**
- Modify: `src/components/UnlockNotification.jsx`
- Create: `src/components/UnlockNotification.css`

- [ ] **Step 1: Implement unlock notification**

```jsx
// src/components/UnlockNotification.jsx
import { useEffect, useState } from 'react';
import { useSpell } from '../context/SpellContext';
import { SPELLS } from '../data/spells';
import './UnlockNotification.css';

export default function UnlockNotification() {
  const { state, dispatch } = useSpell();
  const [visible, setVisible] = useState(false);
  const [spell, setSpell] = useState(null);

  useEffect(() => {
    if (state.lastUnlocked) {
      const found = SPELLS.find(s => s.id === state.lastUnlocked);
      setSpell(found);
      setVisible(true);

      const timer = setTimeout(() => {
        setVisible(false);
        dispatch({ type: 'CLEAR_LAST_UNLOCK' });
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [state.lastUnlocked, dispatch]);

  if (!visible || !spell) return null;

  return (
    <div className="unlock-overlay">
      <div className="unlock-popup" style={{ '--spell-color': spell.color }}>
        <div className="unlock-stars">✦ ✦ ✦</div>
        <div className="unlock-title">New Spell Unlocked!</div>
        <div className="unlock-spell-name">{spell.name}</div>
        <div className="unlock-desc">{spell.description}</div>
        <div className="unlock-hint">Check the Spellbook below ↓</div>
      </div>
    </div>
  );
}
```

```css
/* src/components/UnlockNotification.css */
.unlock-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  background: rgba(0, 0, 0, 0.5);
  animation: overlay-in 0.3s ease-out;
  pointer-events: none;
}

.unlock-popup {
  background: var(--bg-darker);
  border: 4px solid var(--spell-color, var(--accent-gold));
  padding: 32px 48px;
  text-align: center;
  box-shadow:
    0 0 30px rgba(245, 200, 66, 0.3),
    inset 0 0 30px rgba(0, 0, 0, 0.5);
  animation: popup-bounce 0.5s ease-out;
  image-rendering: pixelated;
}

.unlock-stars {
  font-size: 12px;
  color: var(--accent-gold);
  margin-bottom: 12px;
  animation: sparkle 0.5s ease-in-out infinite alternate;
}

.unlock-title {
  font-family: var(--font-pixel);
  font-size: 10px;
  color: var(--text-primary);
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.unlock-spell-name {
  font-family: var(--font-pixel);
  font-size: 24px;
  color: var(--spell-color, var(--accent-gold));
  text-shadow: 0 0 20px var(--spell-color, var(--accent-gold));
  margin-bottom: 12px;
}

.unlock-desc {
  font-family: var(--font-pixel);
  font-size: 8px;
  color: var(--text-primary);
  opacity: 0.7;
  margin-bottom: 16px;
  line-height: 1.6;
}

.unlock-hint {
  font-family: var(--font-pixel);
  font-size: 8px;
  color: var(--accent-gold);
  opacity: 0.5;
}

@keyframes overlay-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes popup-bounce {
  0% { transform: scale(0.3); opacity: 0; }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes sparkle {
  from { opacity: 0.5; }
  to { opacity: 1; }
}
```

- [ ] **Step 2: Verify unlock notification**

Cast a new spell for the first time → popup appears center screen, auto-dismisses after 3 seconds. Cast same spell again → no popup.

- [ ] **Step 3: Commit**

```bash
git add src/components/UnlockNotification.jsx src/components/UnlockNotification.css
git commit -m "feat: add unlock notification popup for first-time spell casts"
```

---

## Chunk 5: Spellbook with Page Flip

### Task 11: Spellbook component with CSS 3D page-turning

**Files:**
- Modify: `src/components/Spellbook.jsx`
- Create: `src/components/Spellbook.css`, `src/components/SpellPage.jsx`, `src/components/SpellPage.css`

- [ ] **Step 1: Create SpellPage component**

```jsx
// src/components/SpellPage.jsx
import { SPELLS } from '../data/spells';
import { useSpell } from '../context/SpellContext';
import './SpellPage.css';

// Simple gesture diagram SVGs for each spell
const GESTURE_DIAGRAMS = {
  circle: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <circle cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="40" cy="10" r="4" fill="currentColor" /> {/* start point */}
    </svg>
  ),
  triangle: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <polygon points="40,10 70,65 10,65" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="40" cy="10" r="4" fill="currentColor" />
    </svg>
  ),
  zigzag: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <polyline points="10,15 70,15 10,65 70,65" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="10" cy="15" r="4" fill="currentColor" />
    </svg>
  ),
  star: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <polygon points="40,5 49,30 75,30 54,47 62,73 40,57 18,73 26,47 5,30 31,30" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="40" cy="5" r="4" fill="currentColor" />
    </svg>
  ),
  line: (
    <svg viewBox="0 0 80 80" className="gesture-svg">
      <line x1="10" y1="40" x2="70" y2="40" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="10" cy="40" r="4" fill="currentColor" />
    </svg>
  ),
};

export default function SpellPage({ spellIndex }) {
  const { state } = useSpell();
  const spell = SPELLS[spellIndex];

  if (!spell) {
    return (
      <div className="spell-page empty-page">
        <div className="page-content">
          <p className="empty-text">~ fin ~</p>
        </div>
      </div>
    );
  }

  const isUnlocked = state.unlockedSpells.includes(spell.id);

  return (
    <div className="spell-page" style={{ '--spell-color': spell.color }}>
      <div className="page-content">
        <div className="page-number">— {spellIndex + 1} —</div>
        {isUnlocked ? (
          <>
            <h3 className="spell-name">{spell.name}</h3>
            <div className="gesture-diagram" style={{ color: spell.color }}>
              {GESTURE_DIAGRAMS[spell.gesture]}
            </div>
            <p className="spell-description">{spell.description}</p>
            <div className="spell-badge">✓ Mastered</div>
          </>
        ) : (
          <>
            <h3 className="spell-name locked">???</h3>
            <div className="gesture-diagram locked">
              <div className="locked-icon">?</div>
            </div>
            <p className="spell-description locked">Draw the correct gesture to unlock this spell...</p>
          </>
        )}
      </div>
    </div>
  );
}
```

```css
/* src/components/SpellPage.css */
.spell-page {
  width: 100%;
  height: 100%;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #f4e8c1;
  font-family: var(--font-pixel);
  color: #3a2a1a;
}

.page-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.page-number {
  font-size: 8px;
  opacity: 0.4;
}

.spell-name {
  font-size: 14px;
  color: var(--spell-color, #3a2a1a);
  text-shadow: 1px 1px 0 rgba(0,0,0,0.1);
}

.spell-name.locked {
  color: #999;
  font-size: 20px;
}

.gesture-diagram {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gesture-svg {
  width: 100%;
  height: 100%;
}

.gesture-diagram.locked {
  background: repeating-conic-gradient(#ddd 0% 25%, #ccc 0% 50%) 50% / 8px 8px;
  border: 2px dashed #aaa;
}

.locked-icon {
  font-size: 24px;
  color: #aaa;
}

.spell-description {
  font-size: 8px;
  text-align: center;
  line-height: 1.8;
  max-width: 200px;
  color: #5a4a3a;
}

.spell-description.locked {
  color: #999;
  font-style: italic;
}

.spell-badge {
  font-size: 8px;
  color: #2d8a4e;
  border: 2px solid #2d8a4e;
  padding: 4px 12px;
  margin-top: 8px;
}
```

- [ ] **Step 2: Create Spellbook with 3D page flip**

```jsx
// src/components/Spellbook.jsx
import { useState, useEffect } from 'react';
import { useSpell } from '../context/SpellContext';
import { SPELLS } from '../data/spells';
import SpellPage from './SpellPage';
import './Spellbook.css';

export default function Spellbook() {
  const { state } = useSpell();
  const [currentPage, setCurrentPage] = useState(0);
  const [flipping, setFlipping] = useState(null); // 'next' | 'prev' | null
  const totalPages = SPELLS.length;

  // Auto-flip to newly unlocked spell page
  useEffect(() => {
    if (state.lastUnlocked) {
      const idx = SPELLS.findIndex(s => s.id === state.lastUnlocked);
      if (idx !== -1) {
        // Delay so user can see the unlock notification first
        setTimeout(() => setCurrentPage(idx), 3500);
      }
    }
  }, [state.lastUnlocked]);

  const flipNext = () => {
    if (currentPage >= totalPages - 1 || flipping) return;
    setFlipping('next');
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setFlipping(null);
    }, 600);
  };

  const flipPrev = () => {
    if (currentPage <= 0 || flipping) return;
    setFlipping('prev');
    setTimeout(() => {
      setCurrentPage(prev => prev - 1);
      setFlipping(null);
    }, 600);
  };

  return (
    <section className="spellbook-section">
      <h2 className="spellbook-title">✦ Spellbook ✦</h2>
      <p className="spellbook-subtitle">
        {state.unlockedSpells.length} / {SPELLS.length} spells mastered
      </p>

      <div className="book">
        <div className="book-spine" />
        <div className="book-pages">
          {/* Left page (current) */}
          <div className="page page-left">
            <SpellPage spellIndex={currentPage} />
          </div>

          {/* Right page (next) */}
          <div className="page page-right">
            <SpellPage spellIndex={currentPage + 1} />
          </div>

          {/* Flipping page overlay */}
          {flipping === 'next' && (
            <div className="page page-flip-next">
              <div className="page-flip-front">
                <SpellPage spellIndex={currentPage + 1} />
              </div>
              <div className="page-flip-back">
                <SpellPage spellIndex={currentPage + 1} />
              </div>
            </div>
          )}

          {flipping === 'prev' && (
            <div className="page page-flip-prev">
              <div className="page-flip-front">
                <SpellPage spellIndex={currentPage} />
              </div>
              <div className="page-flip-back">
                <SpellPage spellIndex={currentPage} />
              </div>
            </div>
          )}
        </div>

        {/* Navigation arrows */}
        <button
          className="page-nav prev"
          onClick={flipPrev}
          disabled={currentPage <= 0}
        >
          ◀
        </button>
        <button
          className="page-nav next"
          onClick={flipNext}
          disabled={currentPage >= totalPages - 1}
        >
          ▶
        </button>
      </div>
    </section>
  );
}
```

```css
/* src/components/Spellbook.css */
.spellbook-section {
  min-height: 80vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;
  background: linear-gradient(180deg, var(--bg-darker) 0%, #0a0a15 100%);
}

.spellbook-title {
  font-family: var(--font-pixel);
  font-size: 18px;
  color: var(--accent-gold);
  text-shadow: 2px 2px 0 rgba(0,0,0,0.5);
  margin-bottom: 8px;
}

.spellbook-subtitle {
  font-family: var(--font-pixel);
  font-size: 9px;
  color: var(--text-primary);
  opacity: 0.5;
  margin-bottom: 40px;
}

/* Book container */
.book {
  position: relative;
  width: 600px;
  max-width: 90vw;
  height: 400px;
  perspective: 1200px;
}

.book-spine {
  position: absolute;
  left: 50%;
  top: -10px;
  bottom: -10px;
  width: 12px;
  transform: translateX(-50%);
  background: linear-gradient(90deg, #5a3a1a, #8B5E34, #5a3a1a);
  z-index: 5;
  border-radius: 2px;
  box-shadow: 0 0 10px rgba(0,0,0,0.5);
}

.book-pages {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
}

.page {
  flex: 1;
  border: 3px solid #8B5E34;
  overflow: hidden;
}

.page-left {
  border-right: none;
  border-radius: 4px 0 0 4px;
  box-shadow: -4px 4px 10px rgba(0,0,0,0.3);
}

.page-right {
  border-left: none;
  border-radius: 0 4px 4px 0;
  box-shadow: 4px 4px 10px rgba(0,0,0,0.3);
}

/* Page flip animation */
.page-flip-next {
  position: absolute;
  right: 0;
  top: 0;
  width: 50%;
  height: 100%;
  transform-origin: left center;
  transform-style: preserve-3d;
  animation: flip-right 0.6s ease-in-out forwards;
  z-index: 10;
}

.page-flip-prev {
  position: absolute;
  left: 0;
  top: 0;
  width: 50%;
  height: 100%;
  transform-origin: right center;
  transform-style: preserve-3d;
  animation: flip-left 0.6s ease-in-out forwards;
  z-index: 10;
}

.page-flip-front,
.page-flip-back {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border: 3px solid #8B5E34;
  overflow: hidden;
}

.page-flip-back {
  transform: rotateY(180deg);
}

@keyframes flip-right {
  0% { transform: rotateY(0deg); }
  100% { transform: rotateY(-180deg); }
}

@keyframes flip-left {
  0% { transform: rotateY(0deg); }
  100% { transform: rotateY(180deg); }
}

/* Navigation arrows */
.page-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: var(--bg-darker);
  border: 3px solid var(--border-pixel);
  color: var(--accent-gold);
  font-family: var(--font-pixel);
  font-size: 14px;
  padding: 12px 14px;
  cursor: pointer;
  z-index: 15;
  transition: background 0.2s, transform 0.2s;
}

.page-nav:hover:not(:disabled) {
  background: var(--border-pixel);
  color: white;
  transform: translateY(-50%) scale(1.1);
}

.page-nav:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.page-nav.prev { left: -50px; }
.page-nav.next { right: -50px; }
```

- [ ] **Step 3: Verify spellbook renders with page flip**

```bash
npm run dev
```

Scroll below the spell stage. Book should show with parchment pages. Navigate with arrows — pages flip with 3D animation. Locked spells show "???", unlocked ones show gesture diagram and name.

- [ ] **Step 4: Commit**

```bash
git add src/components/Spellbook.jsx src/components/Spellbook.css src/components/SpellPage.jsx src/components/SpellPage.css
git commit -m "feat: add spellbook with CSS 3D page flip and unlock system"
```

---

### Task 12: Final polish and integration testing

**Files:**
- Possibly modify: any component that needs adjustment

- [ ] **Step 1: Full integration test**

```bash
npm run dev
```

Test the complete flow:
1. Page loads → 3 monsters idle with distinct animations
2. Mouse enters right panel → wand cursor
3. Draw circle → "Bubblify!" appears, random monster gets bubble effect, others bristle
4. First-time → unlock popup appears center screen, auto-dismisses
5. Scroll down → spellbook shows Bubblify unlocked
6. Test all 5 gestures: circle, triangle, Z-shape, star, horizontal line
7. Draw random squiggle → fizzle effect
8. Refresh page → unlocked spells persist (localStorage)

- [ ] **Step 2: Fix any visual issues found during testing**

Common fixes needed:
- Monster positioning overlap
- Spell effect positioning relative to target
- Canvas resize on window resize
- Cursor not changing back when leaving casting area
- Page flip animation edge cases

- [ ] **Step 3: Build test**

```bash
npm run build
```

Expected: Build succeeds, output in `dist/`.

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: polish and finalize Pixel Spellcraft"
```

---

## Summary of commits

1. `feat: scaffold Vite + React project`
2. `feat: add global pixel-art styles and Press Start 2P font`
3. `feat: add extensible spell data registry`
4. `feat: implement $1 Unistroke Recognizer with spell gesture templates`
5. `feat: add SpellContext with unlock state and localStorage persistence`
6. `feat: add app shell with Header, SpellStage layout, and placeholder components`
7. `feat: add pixel monster sprites (Slimey, Batty, Puffin) with idle animations`
8. `feat: add casting area with wand cursor, trail drawing, and gesture recognition`
9. `feat: add visual spell effects (bubble, fire, lightning, shrink, freeze)`
10. `feat: add unlock notification popup for first-time spell casts`
11. `feat: add spellbook with CSS 3D page flip and unlock system`
12. `feat: polish and finalize Pixel Spellcraft`
