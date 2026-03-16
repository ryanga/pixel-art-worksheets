# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server (Vite HMR)
npm run build     # Production build → dist/
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

No test framework is currently configured.

## Architecture

React + Vite app that generates printable pixel art math worksheets. Users pick a pixel art image and a math type; the app generates a 20×20 worksheet where each cell's math problem answer maps to a color — solving all problems reveals the pixel art.

### Data flow

1. `src/data/images.js` — 7 built-in 20×20 grids of color indices (1–10)
2. `src/data/colors.js` — 10 fixed colors mapped to indices; index 10 = White (background/empty)
3. `src/utils/mathGenerator.js` — `generateProblem(colorIndex, mathType)` → `{ display, answer }` for each cell
4. `App.jsx` orchestrates state (`step`, `selectedImage`, `selectedMath`, `worksheet`, `showAnswers`) and calls `generateWorksheet()` to map the image's color indices into problem objects
5. `WorksheetGrid` renders the 20×20 HTML table; `ColorKey` shows the answer→color mapping

### 3-step workflow

`ImageSelector` → `MathTypeSelector` → worksheet view (`WorksheetGrid` + `ColorKey` + print controls)

Printing uses browser print dialog with `.no-print` class to hide controls.

## Planned feature

An approved design spec exists at `docs/superpowers/specs/2026-03-15-pixel-editor-design.md` for an in-browser pixel editor. It adds:
- `src/hooks/useCustomImages.js` — localStorage persistence (50-image cap)
- `src/components/PixelEditor.jsx` — paintable 20×20 grid (pointer/touch events)
- `src/components/EditImagesTab.jsx` — editor UI with custom image list and toolbar
- Tab bar in `App.jsx` (Worksheet / Edit Images) merging built-in and custom image lists
