# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Lievitati is an Italian-language PWA calculator for leavened dough recipes (bread, pizza, pastries). It covers 24 products across savory (salato) and sweet (dolce) categories, with per-product: baker's percentage recipes, leavening schedules, water temperature calculation, baking curves, and forming instructions.

## Architecture

The app is a single React component tree with no routing, no state management library, and all styles inline. There are two representations of the code:

- **`lievitati-calculator.jsx`** — Standalone single-file React component (the primary source). Contains the entire app: calculation engine, product/technique data, and all UI components.
- **`lievitati-pwa.tar.gz`** — Packaged Vite PWA project. Extract to get the build toolchain (`src/App.jsx` mirrors the standalone file).

### Key data structures (all in the JSX file)

- **`P`** — Product definitions (24 items). Each has `rec` (baker's % recipe), `tec` (leavening techniques with phases), `forma` (shaping steps), `cot` (baking: either `fixed` scenarios or `curve` referencing `BK`).
- **`BK`** — Baking curves: temperature/time interpolation tables keyed by product type (panettone, pane, baguette, brioche, baba, casatiello, pandoro).
- **`TK`** — Technique definitions (lievito fresco/secco, lievito madre, biga, poolish).
- **Engine functions** — `cft` (compensated fermentation time), `ib` (interpolate baking curve), `ft`/`fr` (format time/range).

### Component structure

- `App` — Main component: category toggle, product scroller, quantity stepper, tab navigation.
- `LievP` — Leavening panel: technique selector, phase timeline with cold-retard option, fermentation time compensation.
- `TempP` — Water temperature calculator using TDI (Temperatura Desiderata Impasto) formula.
- `CottP` — Baking panel: either fixed scenarios or interpolated curve based on piece weight.
- `Stepper` — Reusable numeric input with +/- buttons.

## Build & Dev Commands

Extract the PWA project first, then:

```bash
cd lievitati/          # after extracting tar.gz
npm install
npm run dev            # Vite dev server on localhost:5173
npm run build          # production build to dist/
npm run preview        # preview production build
```

Stack: React 19 + Vite 6 + vite-plugin-pwa (Workbox service worker, offline support). No test framework or linter is configured.

## Key Design Decisions

- All product data is co-located in the single JSX file rather than separate JSON/data files.
- Baker's percentages are relative to flour (100%), and the engine scales all ingredients from total dough weight.
- Leavening techniques support pre-ferments (biga/poolish) with separate phase definitions and optional cold retard (`co` property).
- Baking uses weight-based interpolation (`ib` function) across defined curve tables, not simple lookup.
- The fermentation time compensation formula (`cft`) uses Q10=2 doubling rule for temperature adjustments.
- UI is mobile-first (max-width 520px), Italian-only, with PWA install prompt and full offline capability.
