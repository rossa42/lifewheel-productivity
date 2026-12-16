# lifeWheel-productivity 


An offline-ready, self-contained **Wheel of Life** RPG habit and quest tracker built with React 18, TypeScript (strict mode), Vite, Zod, and Vitest.

## Features (MVP)

- **8-Area Interactive Wheel of Life (2D SVG):** Polar chart covering `Health`, `Finance`, `Career`, `Relationships`, `Personal Growth`, `Recreation`, `Environment`, and `Contribution` (`0–100` each), with a dashed Life Stage target polygon overlay. Click, tap, or use keyboard navigation on any sector to filter quests.
- **Life Stage Profile Switcher:** Switch between 5 life stages (`Student`, `Early Career`, `Family & Parenting`, `Career Transition`, `Consolidation`) to update target balance polygons and highlighted focus areas.
- **Quest & Habit Tracker (Flat XP Loop):** Create custom quests (title, dimension, Easy/Medium/Hard difficulty), filter by dimension and status, complete quests for flat XP (`+15` / `+30` / `+50` XP) and clamped dimension score boosts (`0–100`), level up every `100 XP`, and restore starter data via **Reset Demo Data**.
- **100% Offline & Lightweight:** Uses system UI fonts, inline SVG icons, standard CSS transitions, and `localStorage` persistence validated with Zod. Zero external CDNs, APIs, WebGL, or audio.

## Project Structure

```text
src/
├── domain/
│   ├── types.ts         # Strict TypeScript domain interfaces & constants
│   ├── engine.ts        # Pure functions for XP, leveling, quests, and demo seed
│   └── engine.test.ts   # Vitest unit tests for engine & persistence
├── storage/
│   └── persistence.ts   # localStorage load/save with Zod validation & fallback
├── components/
│   ├── WheelOfLifeSVG.tsx     # Custom trigonometric 2D SVG polar wheel
│   ├── LifeStageSelector.tsx  # Header HUD (Level/XP) & Life Stage switcher
│   └── QuestBoard.tsx         # Responsive quest creation, filtering & completion
├── App.tsx
├── main.tsx
└── styles.css
```

## Setup, Run, and Test

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build production bundle
npm run build

# Preview production build locally
npm run preview

# Run unit tests (Vitest)
npm test
```
