# Pixel Art Editor — Design Spec

**Date:** 2026-03-15
**Project:** pixel-art-worksheets
**Status:** Approved

---

## Overview

Add an in-app pixel art editor so parents and educators can create custom 20×20 pixel art images without editing source code. Custom images are stored in browser `localStorage` (per-user, not shared) and appear alongside the built-in images when generating worksheets.

---

## Goals

- Let non-technical users create new pixel art images in the browser
- Persist custom images across sessions using `localStorage`
- Never modify the hardcoded images in `images.js`
- Provide a clear reset path back to the default image set

---

## Out of Scope

- Editing existing built-in images
- Sharing custom images between users or devices
- Importing/exporting image data
- Custom color palettes (the 10 fixed colors remain fixed)
- Emoji on custom images (name only)

---

## Data Model

Custom images are stored in `localStorage` under the key `pixelart-custom-images` as a JSON array. Each entry matches the existing image shape used in `images.js`:

```json
[
  {
    "id": "custom-1710000000000",
    "name": "My Rocket",
    "emoji": "",
    "grid": [[10, 10, ...], ...]
  }
]
```

- `id`: `"custom-" + Date.now()` — unique, stable across sessions
- `name`: user-provided string, required to save
- `emoji`: empty string (not used in UI, included for shape compatibility)
- `grid`: 20×20 array of color indices (1–10), defaulting to `10` (White/background)

At runtime, the app merges built-in images + custom images. Custom images appear after built-ins.

---

## Architecture

### New Hook: `src/hooks/useCustomImages.js`

Manages all `localStorage` interaction. Returns:

```js
const [customImages, addImage, deleteImage, resetImages] = useCustomImages();
```

- `customImages` — array of custom image objects (same shape as built-ins)
- `addImage(imageObj)` — appends a new image and persists
- `deleteImage(id)` — removes by id and persists
- `resetImages()` — clears all custom images from state and `localStorage`

### New Component: `src/components/PixelEditor.jsx`

A paintable 20×20 grid. Props:

- `grid` — 20×20 array of color indices (controlled)
- `onChange(newGrid)` — called with full updated grid on each paint action

Painting interaction:
- Uses pointer events (`onPointerDown`, `onPointerEnter`, `onPointerUp`) for unified mouse + touch support
- `onPointerDown` on a cell: sets `isPainting = true`, paints cell with active color
- `onPointerEnter` while `isPainting`: paints cell
- `onPointerUp` / `onPointerLeave` on grid container: sets `isPainting = false`
- `touch-action: none` on the grid to prevent scroll interference

### New Component: `src/components/EditImagesTab.jsx`

The full Edit Images screen. Contains:

1. **Custom image list** — shows saved custom images with a delete (🗑) button each. Empty state: *"No custom images yet — create one below!"*
2. **Reset button** — subtle, danger-colored. Text: "Reset to defaults". Clears all custom images. Shown only when custom images exist. Requires a confirmation (`window.confirm`).
3. **New image form** — always visible below the list:
   - Color palette strip (10 color swatches) + eraser, laid out horizontally
   - Name input field + Save button on the same row as the palette
   - 20×20 `PixelEditor` grid below
   - Save is disabled until the name field is non-empty
   - Saving calls `addImage`, clears the editor back to blank, clears the name field

### Modified: `src/App.jsx`

- Add tab state: `'worksheet' | 'editor'`
- Tab bar in header: **"Make Worksheet"** | **"Edit Images"**
- Merge `IMAGES` (built-ins) + `customImages` into a single list passed to `ImageSelector` and `getImageById`

### Modified: `src/components/ImageSelector.jsx`

- If any custom images exist, render a visual separator ("My Images") before them in the grid
- Custom images have no emoji — display name only in the label

---

## UI Details

**Tab bar** — sits below the app header, always visible (not hidden on print). Two pill-style tabs.

**Editor toolbar (top row):**
```
[Red][Orange][Yellow][Green][Blue][Purple][Pink][Brown][Black][White][Eraser]   [Name: ________] [Save]
```
Active color has a border/ring indicator. Eraser paints with index `10` (White/background).

**Grid** — CSS grid, 20×20, cells are square divs. `cursor: crosshair`. Each cell background is the color for its index. Border: `1px solid #d1d5db`, no gap between cells for a clean pixel feel.

**Reset button** — shown below the custom image list, only when images exist. Red text, no background. Triggers `window.confirm("Remove all your custom images and go back to the defaults?")`.

---

## Files Changed

| File | Change |
|------|--------|
| `src/hooks/useCustomImages.js` | New — localStorage hook |
| `src/components/PixelEditor.jsx` | New — paintable grid |
| `src/components/EditImagesTab.jsx` | New — full editor tab |
| `src/App.jsx` | Add tab bar + merge image lists |
| `src/components/ImageSelector.jsx` | Add "My Images" separator |
| `src/App.css` | Tab bar + editor styles |

No changes to: `images.js`, `colors.js`, `WorksheetGrid.jsx`, `ColorKey.jsx`, `mathGenerator.js`.
