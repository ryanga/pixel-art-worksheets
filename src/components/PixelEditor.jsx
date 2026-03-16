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
