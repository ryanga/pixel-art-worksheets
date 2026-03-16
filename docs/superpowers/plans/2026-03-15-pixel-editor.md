# Pixel Art Editor Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an in-app pixel art editor tab so users can create custom 20×20 images stored in localStorage and use them in worksheets.

**Architecture:** A `useCustomImages` hook owns all localStorage I/O and exposes a stable object API. `PixelEditor` is a pure controlled component (no internal storage) that paints via pointer events. `EditImagesTab` composes these into the editor UI and is mounted from `App.jsx` behind a tab bar.

**Tech Stack:** React 18, Vite, localStorage, Pointer Events API, CSS Grid

> **Note:** No test framework is configured in this project. Each task uses `npm run build` to verify no compile errors, and `npm run dev` + manual browser inspection to verify behaviour. Build must be clean after every commit.

---

## Chunk 1: `useCustomImages` hook

### Task 1: Create the `useCustomImages` hook

**Files:**
- Create: `src/hooks/useCustomImages.js`

- [ ] **Step 1: Create the hook file**

```js
// src/hooks/useCustomImages.js
import { useState, useCallback } from 'react';

const STORAGE_KEY = 'pixelart-custom-images';
const MAX_IMAGES = 50;

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    // Corrupted data — clear it and start fresh
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

function saveToStorage(images) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      alert('Could not save: browser storage is full. Try deleting some custom images.');
    }
  }
}

export default function useCustomImages() {
  const [customImages, setCustomImages] = useState(() => loadFromStorage());

  const addImage = useCallback(({ name, grid }) => {
    setCustomImages((prev) => {
      if (prev.length >= MAX_IMAGES) return prev;
      const next = [
        ...prev,
        { id: 'custom-' + crypto.randomUUID(), name, emoji: '', grid },
      ];
      saveToStorage(next);
      return next;
    });
  }, []);

  const deleteImage = useCallback((id) => {
    setCustomImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      saveToStorage(next);
      return next;
    });
  }, []);

  const resetImages = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setCustomImages([]);
  }, []);

  return { customImages, addImage, deleteImage, resetImages };
}
```

- [ ] **Step 2: Verify it builds cleanly**

```bash
npm run build
```
Expected: `✓ built in Xms` with no errors or warnings about the new file.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useCustomImages.js
git commit -m "feat: add useCustomImages hook for localStorage persistence"
```

---

## Chunk 2: `PixelEditor` component

### Task 2: Create the paintable grid component

**Files:**
- Create: `src/components/PixelEditor.jsx`

- [ ] **Step 1: Create the component**

```jsx
// src/components/PixelEditor.jsx
import { useEffect, useRef } from 'react';
import { COLORS } from '../data/colors';

// Exported helper — creates a fresh 20x20 all-white (index 10) grid
export function blankGrid() {
  return Array(20)
    .fill(null)
    .map(() => Array(20).fill(10));
}

export default function PixelEditor({ grid, onChange, activeColor }) {
  const isPainting = useRef(false);

  // Clear isPainting if pointer is released anywhere on the document
  useEffect(() => {
    const stop = () => {
      isPainting.current = false;
    };
    document.addEventListener('pointerup', stop);
    return () => document.removeEventListener('pointerup', stop);
  }, []);

  function paintCell(row, col) {
    // No-op if this cell already has the active color
    if (grid[row][col] === activeColor) return;
    const next = grid.map((r, ri) =>
      ri === row ? r.map((c, ci) => (ci === col ? activeColor : c)) : r
    );
    onChange(next);
  }

  return (
    <div className="pixel-editor-grid" style={{ touchAction: 'none' }}>
      {grid.map((row, ri) =>
        row.map((colorIdx, ci) => (
          <div
            key={`${ri}-${ci}`}
            className="pixel-cell"
            style={{ background: COLORS[colorIdx]?.hex ?? '#F8F9FA' }}
            onPointerDown={(e) => {
              if (!e.isPrimary) return;
              isPainting.current = true;
              paintCell(ri, ci);
            }}
            onPointerEnter={(e) => {
              if (!e.isPrimary || !isPainting.current) return;
              paintCell(ri, ci);
            }}
          />
        ))
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify it builds cleanly**

```bash
npm run build
```
Expected: `✓ built in Xms`, no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/PixelEditor.jsx
git commit -m "feat: add PixelEditor paintable grid component"
```

---

## Chunk 3: `EditImagesTab` component

### Task 3: Create the editor tab component

**Files:**
- Create: `src/components/EditImagesTab.jsx`

- [ ] **Step 1: Create the component**

```jsx
// src/components/EditImagesTab.jsx
import { useState, useCallback, useRef } from 'react';
import PixelEditor, { blankGrid } from './PixelEditor';
import { COLORS } from '../data/colors';

const MAX_IMAGES = 50;

export default function EditImagesTab({ customImages, onAdd, onDelete, onReset }) {
  const [activeColor, setActiveColor] = useState(1);
  const [grid, setGrid] = useState(() => blankGrid());
  const [name, setName] = useState('');
  const nameRef = useRef(null);

  const atLimit = customImages.length >= MAX_IMAGES;

  const handleSave = () => {
    if (!name.trim() || atLimit) return;
    onAdd({ name: name.trim(), grid });
    setGrid(blankGrid());
    setName('');
    nameRef.current?.focus();
  };

  const handleDelete = (img) => {
    if (window.confirm(`Delete "${img.name}"? This cannot be undone.`)) {
      onDelete(img.id);
    }
  };

  const handleReset = () => {
    if (
      window.confirm('Remove all your custom images and go back to the defaults?')
    ) {
      onReset();
    }
  };

  const handleGridChange = useCallback((newGrid) => setGrid(newGrid), []);

  return (
    <div className="edit-images-tab">
      {/* Saved custom images list */}
      <section className="custom-image-list">
        <h2>My Custom Images</h2>
        {customImages.length === 0 ? (
          <p className="empty-state">No custom images yet — create one below!</p>
        ) : (
          <ul className="custom-list">
            {customImages.map((img) => (
              <li key={img.id} className="custom-list-item">
                <span className="custom-list-name">{img.name}</span>
                <button
                  className="btn-icon-delete"
                  onClick={() => handleDelete(img)}
                  aria-label={`Delete ${img.name}`}
                >
                  🗑
                </button>
              </li>
            ))}
          </ul>
        )}
        {customImages.length > 0 && (
          <button className="btn-reset-danger" onClick={handleReset}>
            Reset to defaults
          </button>
        )}
      </section>

      {/* New image form */}
      <section className="new-image-form">
        <h2>Create New Image</h2>

        {/* Toolbar: colors + eraser + name + save */}
        <div className="editor-toolbar">
          <div className="color-strip">
            {Object.entries(COLORS).map(([idx, color]) => (
              <button
                key={idx}
                className={`color-swatch${activeColor === Number(idx) ? ' active' : ''}`}
                style={{ background: color.hex }}
                title={color.name}
                aria-label={color.name}
                onClick={() => setActiveColor(Number(idx))}
              />
            ))}
            <button
              className={`eraser-btn${activeColor === 10 ? ' active' : ''}`}
              title="Eraser (White)"
              aria-label="Eraser"
              onClick={() => setActiveColor(10)}
            >
              🧹
            </button>
          </div>
          <div className="toolbar-divider" aria-hidden="true" />
          <div className="toolbar-name-row">
            <input
              ref={nameRef}
              type="text"
              className="name-input"
              maxLength={40}
              placeholder="Image name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
            />
            <button
              className="btn-save"
              onClick={handleSave}
              disabled={!name.trim() || atLimit}
            >
              💾 Save
            </button>
          </div>
        </div>

        {atLimit && (
          <p className="limit-message">
            Maximum of 50 custom images reached. Delete one to add more.
          </p>
        )}

        <PixelEditor
          grid={grid}
          onChange={handleGridChange}
          activeColor={activeColor}
        />
      </section>
    </div>
  );
}
```

- [ ] **Step 2: Verify it builds cleanly**

```bash
npm run build
```
Expected: `✓ built in Xms`, no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/EditImagesTab.jsx
git commit -m "feat: add EditImagesTab component (editor UI, image list, toolbar)"
```

---

## Chunk 4: Wiring — `App.jsx`, `ImageSelector.jsx`, `App.css`

### Task 4: Update `App.jsx` — tab bar, merged images, findImage helper

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: Replace `App.jsx` with the updated version**

Key changes from current `App.jsx`:
- Remove `getImageById` import (replaced by local `findImage`)
- Add `IMAGES` import directly from `images.js`
- Import `useCustomImages` and `EditImagesTab`
- Add `tab` state (`'worksheet' | 'editor'`)
- Compute `allImages = [...IMAGES, ...customImages]`
- Define `findImage(id)` — searches `allImages`, falls back to `IMAGES[0]`
- Replace all 4 `getImageById(selectedImage)` call sites with `findImage`
- Add `useEffect` to reset `selectedImage` if the current selection is removed
- Add tab bar JSX (hidden on print)
- Mount `EditImagesTab` when `tab === 'editor'`

```jsx
// src/App.jsx
import { useState, useCallback, useEffect } from 'react';
import ImageSelector from './components/ImageSelector';
import MathTypeSelector from './components/MathTypeSelector';
import WorksheetGrid from './components/WorksheetGrid';
import ColorKey from './components/ColorKey';
import EditImagesTab from './components/EditImagesTab';
import { IMAGES } from './data/images';
import { generateWorksheet } from './utils/mathGenerator';
import useCustomImages from './hooks/useCustomImages';
import './App.css';

export default function App() {
  const [tab, setTab] = useState('worksheet');
  const [step, setStep] = useState(1);
  const [selectedImage, setSelectedImage] = useState('lion');
  const [selectedMath, setSelectedMath] = useState('addition');
  const [worksheet, setWorksheet] = useState(null);
  const [showAnswers, setShowAnswers] = useState(false);

  const { customImages, addImage, deleteImage, resetImages } = useCustomImages();

  const allImages = [...IMAGES, ...customImages];

  // findImage searches allImages; falls back to IMAGES[0] if id not found.
  // Note: NOT wrapped in useCallback — allImages is a new array each render
  // (derived from customImages state), so useCallback would provide no benefit.
  const findImage = (id) => allImages.find((img) => img.id === id) ?? IMAGES[0];

  // If the selected image was a custom image that got deleted, reset to default
  useEffect(() => {
    if (!allImages.find((img) => img.id === selectedImage)) {
      setSelectedImage(IMAGES[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customImages]);

  const handleGenerate = useCallback(() => {
    const image = findImage(selectedImage);
    const ws = generateWorksheet(image.grid, selectedMath);
    setWorksheet(ws);
    setShowAnswers(false);
    setStep(3);
  }, [selectedImage, selectedMath, findImage]);

  const handleRegenerate = useCallback(() => {
    const image = findImage(selectedImage);
    const ws = generateWorksheet(image.grid, selectedMath);
    setWorksheet(ws);
    setShowAnswers(false);
  }, [selectedImage, selectedMath, findImage]);

  const handlePrint = () => window.print();

  const usedColors = (() => {
    const image = findImage(selectedImage);
    const set = new Set();
    image.grid.forEach((row) => row.forEach((c) => set.add(c)));
    return set;
  })();

  const imageData = findImage(selectedImage);

  return (
    <div className="app">
      <header className="app-header no-print">
        <h1>🎨 Pixel Art Math Worksheets</h1>
        <p>Create fun coloring worksheets for kids!</p>
      </header>

      {/* Tab bar — hidden on print */}
      <div className="tab-bar no-print">
        <button
          className={`tab-btn${tab === 'worksheet' ? ' active' : ''}`}
          onClick={() => setTab('worksheet')}
        >
          Make Worksheet
        </button>
        <button
          className={`tab-btn${tab === 'editor' ? ' active' : ''}`}
          onClick={() => setTab('editor')}
        >
          Edit Images
        </button>
      </div>

      {/* ── EDIT IMAGES TAB ── */}
      {tab === 'editor' && (
        <main className="no-print">
          <EditImagesTab
            customImages={customImages}
            onAdd={addImage}
            onDelete={deleteImage}
            onReset={resetImages}
          />
        </main>
      )}

      {/* ── MAKE WORKSHEET TAB ── */}
      {tab === 'worksheet' && (
        <>
          {step < 3 && (
            <div className="steps no-print">
              <div className={`step ${step >= 1 ? 'active' : ''}`}>
                <span className="step-num">1</span> Pick a Picture
              </div>
              <div className="step-arrow">→</div>
              <div className={`step ${step >= 2 ? 'active' : ''}`}>
                <span className="step-num">2</span> Choose Math
              </div>
              <div className="step-arrow">→</div>
              <div className={`step ${step >= 3 ? 'active' : ''}`}>
                <span className="step-num">3</span> Print!
              </div>
            </div>
          )}

          {step < 3 && (
            <main className="setup-screen no-print">
              <ImageSelector
                images={allImages}
                selected={selectedImage}
                onSelect={setSelectedImage}
              />
              <MathTypeSelector selected={selectedMath} onSelect={setSelectedMath} />
              <div className="generate-bar">
                <button className="btn-generate" onClick={handleGenerate}>
                  Generate Worksheet ✨
                </button>
              </div>
            </main>
          )}

          {step === 3 && worksheet && (
            <>
              <div className="print-controls no-print">
                <button className="btn-back" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button className="btn-secondary" onClick={handleRegenerate}>
                  🔄 Regenerate Problems
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => setShowAnswers((v) => !v)}
                >
                  {showAnswers ? '🙈 Hide' : '👁 Show'} Answer Key
                </button>
                <button className="btn-primary" onClick={handlePrint}>
                  🖨️ Print / Save as PDF
                </button>
              </div>

              <div className="worksheet print-area">
                <div className="worksheet-header">
                  <h2>
                    {imageData.emoji} {imageData.name} Pixel Art
                  </h2>
                  <div className="worksheet-meta">
                    <span>Name: ____________________________</span>
                    <span>Date: _______________</span>
                  </div>
                  <p className="worksheet-instructions">
                    Solve each math problem, then use the{' '}
                    <strong>Color Key</strong> below to color each box!
                  </p>
                </div>

                <WorksheetGrid worksheet={worksheet} showAnswers={showAnswers} />
                <ColorKey mathType={selectedMath} usedColors={usedColors} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify it builds cleanly**

```bash
npm run build
```
Expected: `✓ built in Xms`, no errors. (There will be a warning about the `ImageSelector` prop change — that's expected and fixed in the next task.)

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx
git commit -m "feat: add tab bar and wire editor tab into App"
```

---

### Task 5: Update `ImageSelector.jsx` — accept `images` prop + "My Images" separator

**Files:**
- Modify: `src/components/ImageSelector.jsx`

- [ ] **Step 1: Replace `ImageSelector.jsx` with the updated version**

Key changes:
- Accept `images` prop instead of importing `IMAGES` directly
- Render built-in images first, then a "My Images" divider + custom images (those whose id starts with `"custom-"`)
- Custom image cards show name only (no emoji prefix)

```jsx
// src/components/ImageSelector.jsx
import { COLORS } from '../data/colors';

function MiniPreview({ image }) {
  const size = 4;
  return (
    <div
      className="mini-preview"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(20, ${size}px)`,
        width: 20 * size,
        height: 20 * size,
        border: '1px solid #ccc',
      }}
    >
      {image.grid.flat().map((colorIdx, i) => (
        <div
          key={i}
          style={{ background: COLORS[colorIdx]?.hex || '#fff', width: size, height: size }}
        />
      ))}
    </div>
  );
}

export default function ImageSelector({ images, selected, onSelect }) {
  const builtIns = images.filter((img) => !img.id.startsWith('custom-'));
  const custom = images.filter((img) => img.id.startsWith('custom-'));

  function ImageCard({ img }) {
    return (
      <button
        key={img.id}
        className={`image-card ${selected === img.id ? 'selected' : ''}`}
        onClick={() => onSelect(img.id)}
      >
        <MiniPreview image={img} />
        <span className="image-name">
          {img.emoji ? `${img.emoji} ` : ''}{img.name}
        </span>
      </button>
    );
  }

  return (
    <div className="image-selector">
      <h2>Choose a Picture</h2>
      <div className="image-grid">
        {builtIns.map((img) => (
          <ImageCard key={img.id} img={img} />
        ))}
      </div>
      {custom.length > 0 && (
        <>
          <p className="my-images-label">My Images</p>
          <div className="image-grid">
            {custom.map((img) => (
              <ImageCard key={img.id} img={img} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify it builds cleanly**

```bash
npm run build
```
Expected: `✓ built in Xms`, no errors or warnings.

- [ ] **Step 3: Commit**

```bash
git add src/components/ImageSelector.jsx
git commit -m "feat: update ImageSelector to accept images prop and show My Images section"
```

---

### Task 6: Add editor and tab CSS to `App.css`

**Files:**
- Modify: `src/App.css`

- [ ] **Step 1: Append the new CSS rules to the bottom of `App.css`**

Add the following block at the very end of the existing `App.css` file (after the `@media print` block):

```css
/* ============================================
   TAB BAR
   ============================================ */
.tab-bar {
  display: flex;
  gap: 4px;
  padding: 0 0 16px;
  border-bottom: 2px solid #e5e7eb;
  margin-bottom: 20px;
}
.tab-btn {
  padding: 8px 20px;
  font-size: 0.95rem;
  font-weight: 600;
  background: #f3f4f6;
  color: #6b7280;
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.tab-btn:hover { background: #e5e7eb; color: #374151; }
.tab-btn.active {
  background: #4f46e5;
  color: #fff;
  border-color: #4f46e5;
}

/* ============================================
   EDIT IMAGES TAB
   ============================================ */
.edit-images-tab {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding-bottom: 40px;
}

/* Custom image list */
.custom-image-list h2,
.new-image-form h2 {
  margin: 0 0 12px;
  font-size: 1.1rem;
  color: #374151;
}
.empty-state {
  color: #9ca3af;
  font-style: italic;
  margin: 0 0 8px;
}
.custom-list {
  list-style: none;
  padding: 0;
  margin: 0 0 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.custom-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}
.custom-list-name {
  font-size: 0.9rem;
  color: #374151;
}
.btn-icon-delete {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 2px 6px;
  border-radius: 4px;
  color: #9ca3af;
  transition: color 0.15s, background 0.15s;
}
.btn-icon-delete:hover { color: #ef4444; background: #fef2f2; }

.btn-reset-danger {
  background: none;
  border: none;
  color: #ef4444;
  font-size: 0.85rem;
  cursor: pointer;
  padding: 4px 0;
  text-decoration: underline;
}
.btn-reset-danger:hover { color: #dc2626; }

/* Editor toolbar */
.editor-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 12px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  margin-bottom: 10px;
}
.color-strip {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  align-items: center;
}
.color-swatch {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border: 2px solid transparent;
  cursor: pointer;
  padding: 0;
  transition: transform 0.1s, border-color 0.1s;
  outline: none;
}
.color-swatch:hover { transform: scale(1.15); }
.color-swatch.active {
  border-color: #4f46e5;
  box-shadow: 0 0 0 2px #4f46e5;
  transform: scale(1.15);
}
.eraser-btn {
  background: #f3f4f6;
  border: 2px solid transparent;
  border-radius: 4px;
  width: 28px;
  height: 24px;
  cursor: pointer;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: border-color 0.1s;
}
.eraser-btn.active {
  border-color: #4f46e5;
  box-shadow: 0 0 0 2px #4f46e5;
}
.toolbar-divider {
  width: 1px;
  height: 24px;
  background: #d1d5db;
  margin: 0 4px;
}
.toolbar-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 200px;
}
.name-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
  font-family: inherit;
}
.name-input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.15);
}
.btn-save {
  padding: 7px 16px;
  background: #22c55e;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s;
}
.btn-save:hover:not(:disabled) { background: #16a34a; }
.btn-save:disabled { background: #d1d5db; color: #9ca3af; cursor: not-allowed; }

.limit-message {
  font-size: 0.8rem;
  color: #ef4444;
  margin: 0 0 8px;
}

/* Pixel editor grid */
.pixel-editor-grid {
  display: grid;
  grid-template-columns: repeat(20, 20px);
  grid-template-rows: repeat(20, 20px);
  width: 400px;
  height: 400px;
  border: 1px solid #d1d5db;
  cursor: crosshair;
  user-select: none;
}
.pixel-cell {
  width: 20px;
  height: 20px;
  border-right: 1px solid rgba(0, 0, 0, 0.08);
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}

/* ImageSelector "My Images" label */
.my-images-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #9ca3af;
  margin: 16px 0 8px;
}
```

- [ ] **Step 2: Verify it builds cleanly**

```bash
npm run build
```
Expected: `✓ built in Xms`, no errors.

- [ ] **Step 3: Start the dev server and manually verify the full feature**

```bash
npm run dev
```

Open `http://localhost:5173` and check:

**Tab bar:**
- [ ] "Make Worksheet" and "Edit Images" tabs are visible below the header
- [ ] Clicking "Edit Images" shows the editor tab
- [ ] Clicking "Make Worksheet" returns to the worksheet flow
- [ ] Tab bar is not visible in print preview (`Ctrl+P`)

**Editor tab — empty state:**
- [ ] "No custom images yet — create one below!" message is visible
- [ ] All 10 color swatches render in the toolbar
- [ ] Eraser button renders after the swatches
- [ ] Clicking a color swatch highlights it with an indigo ring
- [ ] The 20×20 grid renders as 400×400px white cells

**Painting:**
- [ ] Click a cell — it paints with the active color
- [ ] Click and drag across cells — they all paint
- [ ] Release the mouse outside the grid — painting stops when you re-enter
- [ ] Touch drag on a touch device (or dev tools touch emulation) paints correctly

**Eraser:**
- [ ] Click the eraser — it becomes active (indigo ring)
- [ ] Clicking a colored cell with eraser active returns it to white

**Save:**
- [ ] Save button is disabled when name is empty
- [ ] Typing a name enables Save
- [ ] Pressing Enter in the name field saves
- [ ] After Save: grid clears, name clears, focus returns to name input
- [ ] The saved image appears in the "My Custom Images" list

**Custom image in worksheet:**
- [ ] Switch to "Make Worksheet" tab — saved custom image appears under "My Images" in the selector
- [ ] Selecting it and generating a worksheet works correctly
- [ ] The worksheet header shows the custom image's name with no leading space or stray character (custom images have `emoji: ""` — the `<h2>` should render just the name cleanly)

**Delete:**
- [ ] Clicking 🗑 on a custom image shows a confirm dialog
- [ ] Confirming removes it from the list
- [ ] Cancelling leaves it intact
- [ ] Deleting the last custom image removes the "My Images" section from ImageSelector

**Reset:**
- [ ] Reset button appears only when custom images exist
- [ ] Confirm dialog appears on click
- [ ] After confirm: all custom images gone, button disappears

**Persistence:**
- [ ] Create a custom image, close the tab, reopen — image is still there (localStorage)
- [ ] Open DevTools → Application → LocalStorage → verify `pixelart-custom-images` key exists

- [ ] **Step 4: Commit**

```bash
git add src/App.css
git commit -m "feat: add tab bar, pixel editor, and custom image list styles"
```

---

### Task 7: Final build check and push

- [ ] **Step 1: Run a clean production build**

```bash
npm run build
```
Expected: `✓ built in Xms`, no errors, no warnings about missing props or undefined variables.

- [ ] **Step 2: Commit any remaining unstaged changes, then push**

```bash
git status
# If clean:
git push origin master
```
