# Pixel Spellcraft - Design Spec

## Overview

An interactive pixel-art magic spell website. Users draw gesture trails with a wand cursor to cast spells on cute pixel monsters. Features a collectible spellbook with page-turning animations.

## Visual Style

- **Retro pixel art** — 8-bit aesthetic, pixel fonts, blocky shadows, classic RPG color palette
- Dark background with pixel grid subtle texture

## Layout

Full-screen spell casting area (100vh), spellbook below the fold.

```
┌─────────────────────────────────────────────────┐
│              "Pixel Spellcraft"          100vh   │
├──────────────────────┬──────────────────────────┤
│                      │                          │
│   3 monsters idle    │    Spell casting area     │
│   simultaneously     │    Wand cursor (auto)     │
│                      │    Draw trail → recognize │
│                      │                          │
├──────────────────────┴──────────────────────────┤
│                    ↓ scroll down                 │
├─────────────────────────────────────────────────┤
│                  Spellbook                       │
│        CSS 3D page-flip · unlock system          │
└─────────────────────────────────────────────────┘
```

## Monsters (3 characters, always visible, all idle simultaneously)

| Monster | Appearance | Idle Animation |
|---------|-----------|----------------|
| Slimey  | Green jelly slime | Bouncy squash & stretch + slide left/right |
| Batty   | Purple small bat | Wing flapping + fly left/right |
| Puffin  | Orange fire sprite | Float up/down + glow pulse |

### Animations
- **Idle**: Each monster has unique idle behavior (described above)
- **Hit**: Per-spell effect on the randomly chosen target monster
- **Shocked**: Universal "bristle/frazzle" animation for non-targeted monsters — simple shared animation, like fur/body standing on end briefly

## Spell System (data-driven, extensible)

```js
const SPELLS = [
  { id: "bubblify",  name: "Bubblify",  gesture: "circle",   effect: "bubble"    },
  { id: "pyro",      name: "Pyro",      gesture: "triangle", effect: "fire"      },
  { id: "zappify",   name: "Zappify",   gesture: "zigzag",   effect: "lightning"  },
  { id: "shrinkify", name: "Shrinkify", gesture: "star",     effect: "shrink"    },
  { id: "freezify",  name: "Freezify",  gesture: "line",     effect: "freeze"    },
]
```

Adding a new spell = adding one object to the array + defining its effect animation.

### Gesture Recognition
- Based on **$1 Unistroke Recognizer** algorithm
- Lightweight (~100 lines), zero dependencies
- Pre-registered templates for: circle, triangle, zigzag, star, horizontal line

### Spell Effects on Target Monster
| Spell | Effect |
|-------|--------|
| Bubblify | Wrapped in bubble, float up, pop, fall back down |
| Pyro | Pixel flames on body, monster runs around panicking |
| Zappify | Lightning strike, skeleton flash, recover |
| Shrinkify | Shrink to tiny size, bounce back to normal |
| Freezify | Ice block encases monster, cracks and shatters after a few seconds |

## Interaction Flow

1. Page loads → all 3 monsters idle on the left side
2. Mouse enters right casting area → cursor auto-changes to pixel wand
3. User holds mouse button and draws a trail → glowing pixel trail rendered
4. Mouse released → gesture recognition runs
5. If matched:
   - Spell name appears in pixel font with sparkle effect
   - One monster randomly selected as target → plays hit effect
   - Other monsters play shared "bristle/frazzle" shocked animation
   - If first time casting this spell → unlock notification pops up center screen: "✨ New Spell Unlocked: [name]! ✨" (auto-dismiss after ~3s)
6. If not matched: trail fizzles out with a "fizzle" particle effect

## Spellbook (below fold)

- **Visual**: Open book with two visible pages, pixel-art border decoration
- **Page flip**: CSS 3D transform flip animation, left/right arrow navigation
- **Content per page**: Gesture diagram + spell name + effect description
- **Unlock system**:
  - Locked spells: page shows pixelated blur + "???"
  - Unlocked spells: full detail revealed with gesture diagram
- **State**: Unlock state stored in localStorage for persistence

## Tech Stack

- **React 18 + Vite** — project scaffolding and component architecture
- **Canvas API** — gesture trail rendering + monster sprite animations
- **CSS 3D Transforms** — spellbook page flip
- **$1 Unistroke Recognizer** — gesture matching (implemented inline, no npm dep)
- **Pixel font** (e.g., "Press Start 2P" from Google Fonts)
- **No backend** — fully client-side, localStorage for persistence

## Component Architecture

```
App
├── Header (title + pixel decoration)
├── SpellStage (100vh, flex row)
│   ├── MonsterArena (left panel)
│   │   ├── Monster × 3 (canvas-rendered pixel sprites)
│   │   └── SpellEffect (overlay effects on monsters)
│   ├── Divider (decorative pixel border)
│   └── CastingArea (right panel)
│       ├── WandCanvas (trail drawing + recognition)
│       └── SpellResult (spell name popup on match)
├── UnlockNotification (fixed overlay, shows on first unlock)
└── Spellbook (below fold)
    ├── BookCover (decorative frame)
    ├── PageLeft / PageRight (3D flip pages)
    └── PageNav (arrows)
```

## State Management

- `React Context` or `useReducer` for spell unlock state
- localStorage sync for persistence across sessions
- Monster animation state managed per-component with refs
